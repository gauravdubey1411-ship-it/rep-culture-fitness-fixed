import React,{useEffect,useRef,useState} from 'react';
import {Capacitor,registerPlugin} from '@capacitor/core';
import {Download,RefreshCw,X} from 'lucide-react';
import {officialApkUrl,releaseIsNewer} from './release-version.js';
const Native=registerPlugin('RepInstaller');
const android=Capacitor.getPlatform()==='android';
const key=import.meta.env.VITE_CONTROL_SUPABASE_ANON_KEY||'';
const current=import.meta.env.VITE_BUILD_ID||'';
const readAuto=()=>{try{return localStorage.getItem('rep.update.auto.v1')==='yes'}catch{return false}};
export function useApkUpdater(release){
 const [open,setOpen]=useState(false),[auto,setAuto]=useState(readAuto),[ready,setReady]=useState(false),[info,setInfo]=useState({status:'idle',bytes:0,build:0}),[message,setMessage]=useState(''),[busy,setBusy]=useState(false);
 const latest=officialApkUrl(release?.release_url),available=!!latest&&releaseIsNewer(release,current),build=available?Number(latest.match(/-(\d+)\.apk$/)?.[1]):0;
 const tried=useRef(''),running=useRef(false);
 useEffect(()=>{const handler=()=>setOpen(true);window.addEventListener('rep:update-open',handler);const t=setTimeout(()=>setReady(true),6000);return()=>{clearTimeout(t);window.removeEventListener('rep:update-open',handler)}},[]);
 const refresh=async()=>{if(android){try{setInfo(await Native.status())}catch{}}};
 useEffect(()=>{if(!android||!ready)return;let live=true;Native.configure({auto,key}).then(()=>{if(live)void refresh()}).catch(()=>{if(live)setMessage('Automatic update scheduling unavailable.')});return()=>{live=false}},[auto,ready]);
 useEffect(()=>{if(!android||!ready||!open&&!available)return;void refresh();const t=setInterval(refresh,2500);return()=>clearInterval(t)},[ready,open,available]);
 const prepare=async automatic=>{if(!android||running.current)return;running.current=true;if(!automatic){setBusy(true);setMessage('Preparing verified update…')}try{await Native.configure({auto,key});const result=await Native.prepare({automatic});setInfo(result);if(!automatic)setMessage(result.status==='ready'?'Verified. Finish your workout before installing.':'No newer approved update is available.')}catch{setMessage('Download failed or could not be verified. Your installed app is unchanged.')}finally{running.current=false;setBusy(false)}};
 useEffect(()=>{if(!android||!ready||!auto||!available||tried.current===latest)return;tried.current=latest;void prepare(true)},[ready,auto,available,latest]);
 const changeAuto=v=>{setAuto(v);tried.current='';try{localStorage.setItem('rep.update.auto.v1',v?'yes':'no')}catch{}};
 const install=async()=>{if(!android||running.current)return;running.current=true;setBusy(true);try{const r=await Native.install();setMessage(r.permission?'Allow installs from REP CULTURE in Android settings, return here and tap Install update again.':'Confirm the update in the Android installer.')}catch{setMessage('Update unavailable or no longer approved. Check again.')}finally{running.current=false;setBusy(false)}};
 return {open,show:()=>setOpen(true),close:()=>setOpen(false),auto,changeAuto,available,build,latest,info,message,busy,prepare:()=>prepare(false),install,refresh};
}
export function ApkUpdatePanel({model:m}){
 if(!m.open)return null;
 const verified=m.available&&m.info.build===m.build&&m.info.status==='ready';
 return <div role="dialog" aria-modal="true" aria-label="App updates" style={{position:'fixed',inset:0,zIndex:90,background:'#0008',display:'flex',alignItems:'flex-end',justifyContent:'center'}}><section className="glass-panel rounded-t-3xl space-y-4 p-5" style={{width:'min(100%,460px)',maxHeight:'85dvh',overflowY:'auto',background:'var(--surface,#f7f7f8)',color:'var(--text-primary,#151515)',paddingBottom:'max(24px,env(safe-area-inset-bottom))'}}>
 <div className="flex justify-between items-center"><div><p className="prism-kicker">REP CULTURE</p><h2 className="text-xl font-semibold">App updates.</h2></div><button className="glass-soft p-3 rounded-full" onClick={m.close} aria-label="Close updates"><X size={20}/></button></div>
 <p className="text-sm">Installed: {current||'Local build'}</p>
 <p className="text-sm">{m.available?'Admin-approved Build '+m.build+' is available.':'No newer approved release detected. Online checks run periodically.'}</p>
 {android?<><label className="rep-setting-row"><span>Automatic downloads<small>Use unmetered networks only. Android installation requires your confirmation.</small></span><input type="checkbox" checked={m.auto} onChange={e=>m.changeAuto(e.target.checked)}/></label>
 {m.info.status==='downloading'&&<p role="status">Downloading · {(m.info.bytes/1048576).toFixed(1)} MB</p>}
 {m.available&&<button className="btn-accent rounded-full w-full p-4 flex items-center justify-center gap-2" disabled={m.busy||m.info.status==='downloading'} onClick={verified?m.install:m.prepare}><Download size={18}/>{verified?'Install verified update':'Download and verify update'}</button>}
 <button className="glass-soft rounded-full w-full p-3 flex items-center justify-center gap-2" onClick={m.refresh}><RefreshCw size={16}/>Refresh download status</button>
 <p className="text-xs">Updates preserve the existing app ID and signing identity. Do not uninstall. Finish active sessions and back up important records before installation.</p></>:m.available?<a href={m.latest} target="_blank" rel="noopener noreferrer">Download official APK</a>:null}
 {m.message&&<p role="status" className="text-sm">{m.message}</p>}</section></div>;
}
