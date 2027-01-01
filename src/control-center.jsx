'use client';
import React,{useEffect,useState} from 'react';
import {releaseIsNewer,officialApkUrl} from './release-version.js';
import {readRemoteFlags} from './remote-flags.js';
import {useApkUpdater,ApkUpdatePanel} from './apk-updater.jsx';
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
 useEffect(()=>{let active=true,c;const sync=()=>{c?.abort();c=new AbortController();const own=c;readProduct(product,own.signal).then(v=>{if(active&&!own.signal.aborted)setConfig(v)}).catch(()=>{})};const onVisible=()=>{if(!document.hidden)sync()};sync();window.addEventListener('online',sync);document.addEventListener('visibilitychange',onVisible);const id=setInterval(sync,300000);return()=>{active=false;c?.abort();clearInterval(id);window.removeEventListener('online',sync);document.removeEventListener('visibilitychange',onVisible)}},[product]);return config;
}
export default function ControlAnnouncement(){
 const data=useProduct('rep-app'),release=useProduct('rep-web');const updater=useApkUpdater(release);const [dismissed,setDismissed]=useState(''),[flags,setFlags]=useState(null);
 useEffect(()=>{let active=true,c;const sync=()=>{c?.abort();c=new AbortController();readRemoteFlags(c.signal).then(v=>{if(active&&v)setFlags(v)}).catch(()=>{})};sync();window.addEventListener('online',sync);const id=setInterval(sync,300000);return()=>{active=false;c?.abort();clearInterval(id);window.removeEventListener('online',sync)}},[]);
 const current=import.meta.env.VITE_BUILD_ID||'5.1.0';const directApk=officialApkUrl(release?.release_url);const update=!!directApk&&releaseIsNewer(release,current);const notice=data?.announcement_enabled?String(data.announcement||'').trim():'';
 const installed=Number(current.match(/^\d+\.\d+\.\d+-(\d+)/)?.[1]);
 const advertised=Number(notice.match(/^(?:REP CULTURE\s+)?Build\s+#?(\d+)\s+is available\b/i)?.[1]);
 const announcement=advertised<=installed?'':notice;
 const showUpdateLink=!!update|| /^(?:REP CULTURE\s+)?Build\s+#?\d+\s+is available\b/i.test(announcement);
 const message=announcement|| (flags?.maintenance?'Online services may be under maintenance. Offline workout logging remains available.': '') || (update?'REP CULTURE '+release.release_version+' is available.':'');
 const stamp=[data?.updated_at,release?.updated_at,flags?.maintenance,message].join(':');let seen=false;
 try{const saved=JSON.parse(localStorage.getItem('rep.notice.snoozed')||'null');seen=saved?.stamp===stamp&&Date.now()-saved.at<86400000}catch{}
 const panel=<ApkUpdatePanel model={updater}/>;
 if(!message||dismissed===stamp||seen)return panel;
 return <>{panel}<aside className="rep-control-announcement" role="status" style={{position:'fixed',zIndex:40,bottom:'calc(94px + env(safe-area-inset-bottom, 0px))',left:'50%',transform:'translateX(-50%)',width:'min(92vw, 540px)',padding:'12px 16px',border:'1px solid #a8adb466',borderRadius:14,background:'#101218',color:'#f5f5f5',boxShadow:'0 8px 35px #0008',display:'flex',alignItems:'center',gap:12,fontFamily:'system-ui',maxHeight:'30dvh',overflowY:'auto',fontSize:14}}><span style={{color:'#d6dbe1',fontSize:10,letterSpacing:1}}>{update?'UPDATE':'INFO'}</span><span style={{flex:1,overflowWrap:'anywhere'}}>{message}{update?<button type="button" onClick={updater.show} style={{display:'block',color:'#d6dbe1',marginTop:6,textDecoration:'underline'}}>Review update</button>:showUpdateLink&&<a href="https://rep-culture-website.pages.dev/#download" target="_blank" rel="noopener noreferrer" style={{display:'block',color:'#d6dbe1',marginTop:6}}>Open official website</a>}</span><button type="button" aria-label="Dismiss announcement" onClick={()=>{setDismissed(stamp);try{localStorage.setItem('rep.notice.snoozed',JSON.stringify({stamp,at:Date.now()}))}catch{}}} style={{background:'transparent',border:0,color:'#fff',fontSize:22,minWidth:44,minHeight:44,cursor:'pointer'}}>×</button></aside></>;
}
