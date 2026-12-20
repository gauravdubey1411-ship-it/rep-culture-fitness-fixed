import React,{useState,useEffect} from 'react';
import {Capacitor,registerPlugin} from '@capacitor/core';
const updater=registerPlugin('RepUpdater');
export function UpdateNotice(){
 const [update,setUpdate]=useState(null);
 const [dismissed,dismiss]=useState(0);
 const [phase,setPhase]=useState('ready');
 useEffect(()=>{
  if(Capacitor.getPlatform()!=='android')return;
  let active=true,pending=false;
  async function check(){
   if(pending||document.hidden||!navigator.onLine)return;
   pending=true;
   try{
    const info=await updater.check();
    if(active)setUpdate(info.available?info:null);
   }catch{}finally{pending=false}
  }
  check();
  const timer=setInterval(check,300000);
  window.addEventListener('online',check);
  document.addEventListener('visibilitychange',check);
  return ()=>{active=false;clearInterval(timer);window.removeEventListener('online',check);document.removeEventListener('visibilitychange',check)};
 },[]);
 if(!update||dismissed===update.code)return null;
 const busy=phase==='downloading';
 async function install(){
  if(busy)return;
  setPhase('downloading');
  try{await updater.install({code:update.code});setPhase('opened')}
  catch{setPhase('retry')}
 }
 return <aside className="rep-update" aria-label="App update">
  <button type="button" disabled={busy} onClick={install}>
   <strong>REP CULTURE {update.version} · Build {update.code-10000}</strong>
   <span aria-live="polite">{busy?'Downloading and verifying…':phase==='retry'?'Update interrupted. Tap to retry.':phase==='opened'?'Installer opened. Tap to try again.':'Tap to download and update ↓'}</span>
  </button>
  <button disabled={busy} aria-label="Dismiss update" onClick={()=>dismiss(update.code)}>×</button>
 </aside>
}
