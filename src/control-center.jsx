'use client';
import React,{useEffect,useState} from 'react';
import {readRemoteFlags} from './remote-flags.js';
const URL_VALUE=import.meta.env.VITE_CONTROL_SUPABASE_URL;
const PUBLIC_KEY=import.meta.env.VITE_CONTROL_SUPABASE_ANON_KEY;
// Operational check-ins: one per JavaScript session, no device or user identifiers.
let checkinSent=false;
function reportCheckin(product){if(checkinSent||!PUBLIC_KEY?.startsWith('eyJ'))return;checkinSent=true;void fetch(new URL('/functions/v1/product-checkin',URL_VALUE),{method:'POST',headers:{apikey:PUBLIC_KEY,Authorization:'Bearer '+PUBLIC_KEY,'Content-Type':'application/json'},body:JSON.stringify({product}),keepalive:true}).catch(()=>{});}
export async function readProduct(product,signal){
 if(!URL_VALUE||!PUBLIC_KEY)return null;
 const u=new URL('/rest/v1/product_config',URL_VALUE);
 if(u.protocol!=='https:')return null;
 u.searchParams.set('product','eq.'+product);
 u.searchParams.set('select','announcement,announcement_enabled,release_url,release_version,updated_at');
 const r=await fetch(u,{headers:{apikey:PUBLIC_KEY},cache:'no-store',signal});
 if(!r.ok)throw Error('Configuration unavailable');
 const rows=await r.json();const result=Array.isArray(rows)?rows[0]||null:null;if(result&&product==='rep-app'&&!signal?.aborted)reportCheckin(product);return result;
}
export function useProduct(product){
 const [config,setConfig]=useState(null);
 useEffect(()=>{let active=true,c;const sync=()=>{c?.abort();c=new AbortController();const own=c;readProduct(product,own.signal).then(v=>{if(active&&!own.signal.aborted)setConfig(v)}).catch(e=>{if(active&&e.name!=='AbortError')reportFailure('configuration')})};sync();window.addEventListener('online',sync);const id=setInterval(sync,300000);return()=>{active=false;c?.abort();clearInterval(id);window.removeEventListener('online',sync)}},[product]);return config;
}
function isNewerVersion(remote,current){const valid=/^\d+\.\d+\.\d+$/;if(!valid.test(remote)||!valid.test(current))return false;const a=remote.split('.').map(Number),b=current.split('.').map(Number);for(let i=0;i<3;i++){if(a[i]!==b[i])return a[i]>b[i]}return false}
const reported = new Set();
function reportFailure(kind) {
  if (!navigator.onLine || !PUBLIC_KEY?.startsWith('eyJ') || !URL_VALUE || reported.has(kind)) return;
  reported.add(kind);
  fetch(URL_VALUE.replace(/\/$/,'')+'/functions/v1/os-errors',{
    method:'POST',keepalive:true,
    headers:{apikey:PUBLIC_KEY,Authorization:'Bearer '+PUBLIC_KEY,'Content-Type':'application/json'},
    body:JSON.stringify({product:'rep-app',kind})
  }).catch(()=>{});
}
export default function ControlAnnouncement(){
 useEffect(()=>{
   const error=e=>reportFailure(e.target===window?'script':'resource');
   const rejection=()=>reportFailure('promise');
   window.addEventListener('error',error,true);
   window.addEventListener('unhandledrejection',rejection);
   return ()=>{window.removeEventListener('error',error,true);window.removeEventListener('unhandledrejection',rejection)};
 },[]);
 const data=useProduct('rep-app'),release=useProduct('rep-web');const [dismissed,setDismissed]=useState(''),[flags,setFlags]=useState(null);
 useEffect(()=>{let active=true,c;const sync=()=>{c?.abort();c=new AbortController();readRemoteFlags(c.signal).then(v=>{if(active&&v)setFlags(v);else if(active&&!v)reportFailure('flags')}).catch(e=>{if(active&&e.name!=='AbortError')reportFailure('flags')})};sync();window.addEventListener('online',sync);const id=setInterval(sync,300000);return()=>{active=false;c?.abort();clearInterval(id);window.removeEventListener('online',sync)}},[]);
 const current=(import.meta.env.VITE_BUILD_ID||'5.1.1').split('-')[0];const update=release?.release_url&&isNewerVersion(release.release_version,current);const announcement=data?.announcement_enabled&&!data.announcement?.startsWith('Using Build 96? Build 97')&&data.announcement;
 const message=announcement|| (flags?.maintenance?'Online services may be under maintenance. Offline workout logging remains available.': '') || (update?'REP CULTURE '+release.release_version+' is available.':'');
 const stamp=[data?.updated_at,release?.updated_at,flags?.maintenance,message].join(':');if(!message||dismissed===stamp)return null;
 return <aside role="status" style={{position:'fixed',zIndex:10000,bottom:'calc(94px + env(safe-area-inset-bottom, 0px))',left:'50%',transform:'translateX(-50%)',width:'min(92vw, 540px)',padding:'12px 16px',border:'1px solid #c6ff2e66',borderRadius:14,background:'#101218',color:'#f5f5f5',boxShadow:'0 8px 35px #0008',display:'flex',alignItems:'center',gap:12,fontFamily:'system-ui',fontSize:14}}><span style={{color:'#c6ff2e',fontSize:10,letterSpacing:1}}>UPDATE</span><span style={{flex:1,overflowWrap:'anywhere'}}>{message}{update&&<a href="https://rep-culture-website.pages.dev/#download" target="_blank" rel="noopener noreferrer" style={{display:'block',color:'#c6ff2e',marginTop:6}}>Visit official download page ↗</a>}</span><button type="button" aria-label="Dismiss announcement" onClick={()=>setDismissed(stamp)} style={{background:'transparent',border:0,color:'#fff',fontSize:22,padding:'2px 6px',cursor:'pointer'}}>×</button></aside>;
}
