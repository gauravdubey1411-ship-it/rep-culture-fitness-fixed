import React,{useEffect,useRef,useState} from 'react';
import {Geolocation} from '@capacitor/geolocation';
import {Capacitor} from '@capacitor/core';
export function distanceMetres(a,b){
 const rad=x=>x*Math.PI/180, dLat=rad(b.lat-a.lat),dLon=rad(b.lon-a.lon);
 const h=Math.sin(dLat/2)**2+Math.cos(rad(a.lat))*Math.cos(rad(b.lat))*Math.sin(dLon/2)**2;
 return 6371000*2*Math.asin(Math.sqrt(Math.min(1,Math.max(0,h))));
}
const clock=s=>{s=Math.max(0,Math.floor(s));return [Math.floor(s/3600),Math.floor(s/60)%60,s%60].map(n=>String(n).padStart(2,'0')).join(':')};
export default function RunPanel({runs=[],onSave,onClose}){
 const [mode,setMode]=useState('Outdoor run'),[status,setStatus]=useState('idle'),[error,setError]=useState(''),[metres,setMetres]=useState(0),[seconds,setSeconds]=useState(0),[points,setPoints]=useState([]);
 const runtime=useRef({status:'idle',id:null,epoch:0,started:0,elapsed:0,metres:0,points:[],last:null});
 const r=runtime.current;
 const stopWatch=()=>{r.epoch++;const id=r.id;r.id=null;if(id!==null)Geolocation.clearWatch({id}).catch(()=>{})};
 const elapsed=()=>r.elapsed+(r.status==='running'?(Date.now()-r.started)/1000:0);
 useEffect(()=>{const t=setInterval(()=>setSeconds(elapsed()),500);return()=>{clearInterval(t);stopWatch()}},[]);
 const start=async()=>{
  if(r.status==='running'||r.status==='starting')return;
  r.status='starting';setStatus('starting');setError('');
  const token=++r.epoch;
  try{
   if(mode!=='Treadmill'&&Capacitor.isNativePlatform()){
    const p=await Geolocation.requestPermissions();if(p.location!=='granted'&&p.coarseLocation!=='granted')throw Error('Location permission denied.');
   }
   if(token!==r.epoch)return;
   r.status='running';r.started=Date.now();r.last=null;setStatus('running');
   if(mode==='Treadmill')return;
   const id=await Geolocation.watchPosition({enableHighAccuracy:true,timeout:15000,maximumAge:0},(p,e)=>{
    if(token!==r.epoch||r.status!=='running')return;
    if(e||!p){setError('GPS signal unavailable. Move to an open area.');return}
    const {latitude:lat,longitude:lon,accuracy}=p.coords;
    if(!Number.isFinite(lat)||!Number.isFinite(lon)||!Number.isFinite(accuracy)||accuracy>35)return;
    const pt={lat,lon,t:p.timestamp};
    if(r.last){const dt=(pt.t-r.last.t)/1000,d=distanceMetres(r.last,pt);if(dt<=0||d/dt>12)return;if(d<Math.max(4,accuracy*.35))return;r.metres+=d}
    r.last=pt;r.points.push(pt);setMetres(r.metres);setPoints([...r.points]);setError('');
   });
   if(token!==r.epoch)await Geolocation.clearWatch({id});else r.id=id;
  }catch(e){if(token!==r.epoch)return;stopWatch();if(r.status==='running')r.elapsed=elapsed();r.status='paused';setStatus('paused');setError(String(e?.message||'Could not start GPS'))}
 };
 const pause=()=>{if(r.status!=='running'&&r.status!=='starting')return;r.elapsed=elapsed();r.status='paused';stopWatch();setSeconds(r.elapsed);setStatus('paused')};
 const finish=()=>{if(r.status!=='paused'&&r.status!=='running')return;pause();if(r.elapsed<5){setError('Record at least 5 seconds before saving.');return}if(mode!=='Treadmill'&&r.metres===0){setError('No usable GPS distance recorded. Resume outdoors or discard.');return}onSave({id:globalThis.crypto?.randomUUID?.()||String(Date.now()),date:new Date().toISOString(),mode,seconds:Math.round(r.elapsed),metres:Math.round(r.metres),points:[...r.points]});onClose()};
 const close=()=>{if(r.status!=='idle'&&!window.confirm('Discard this unsaved activity?'))return;stopWatch();onClose()};
 useEffect(()=>{const visibility=()=>{if(document.hidden&&r.status==='running')pause()};document.addEventListener('visibilitychange',visibility);return()=>document.removeEventListener('visibilitychange',visibility)},[]);
 const pace=metres>0?clock(seconds/(metres/1000)).slice(3):'—';
 const bounds=points.reduce((b,p)=>({minLat:Math.min(b.minLat,p.lat),maxLat:Math.max(b.maxLat,p.lat),minLon:Math.min(b.minLon,p.lon),maxLon:Math.max(b.maxLon,p.lon)}),{minLat:Infinity,maxLat:-Infinity,minLon:Infinity,maxLon:-Infinity});
 const route=points.map(p=>[10+280*(p.lon-bounds.minLon)/Math.max(.00001,bounds.maxLon-bounds.minLon),140-130*(p.lat-bounds.minLat)/Math.max(.00001,bounds.maxLat-bounds.minLat)].join(',')).join(' ');
 return <section className="glass-panel rounded-3xl p-4 space-y-4"><div className="flex justify-between items-center"><div><p className="prism-kicker">REP RUN</p><h2 className="text-2xl font-bold">Go further.</h2></div><button className="glass-soft p-2 rounded-xl" onClick={close}>Close</button></div><p className="text-xs text-white/60">Foreground tracking. Keep this screen open; locking the phone pauses recording. Routes remain private on this device.</p><label className="block text-sm">Activity<select className="input w-full rounded-xl p-2" disabled={status!=='idle'} value={mode} onChange={e=>setMode(e.target.value)}>{['Outdoor run','Walking','Treadmill'].map(x=><option key={x}>{x}</option>)}</select></label><svg viewBox="0 0 300 150" className="w-full rounded-xl bg-black/30" aria-label="Recorded route trace">{points.length>1?<polyline points={route} fill="none" stroke="#c6ff2e" strokeWidth="3" strokeLinejoin="round"/>:<text x="150" y="75" textAnchor="middle" fill="white" fontSize="12">{mode==='Treadmill'?'Indoor timer':'Waiting for GPS route'}</text>}</svg><div className="grid grid-cols-3 gap-2 text-center"><div><strong className="text-xl">{mode==='Treadmill'?'—':(metres/1000).toFixed(2)}</strong><p className="text-xs">km</p></div><div><strong>{clock(seconds)}</strong><p className="text-xs">Elapsed</p></div><div><strong>{pace}</strong><p className="text-xs">Pace/km</p></div></div>{error&&<p role="alert" className="text-sm text-red-300">{error}</p>}<div className="flex gap-2"><button className="btn-accent flex-1 rounded-xl p-3" disabled={status==='starting'} onClick={status==='running'?pause:start}>{status==='running'?'Pause':status==='paused'?'Resume':status==='starting'?'Locating…':'Start'}</button>{status!=='idle'&&<button className="glass-soft flex-1 rounded-xl p-3" onClick={finish}>Finish & save</button>}</div><h3 className="font-bold">Activity history</h3>{runs.length===0?<p className="text-sm text-white/50">No activities yet.</p>:runs.slice(0,20).map(x=><div className="glass-soft rounded-xl p-3" key={x.id}><strong>{x.mode}</strong><p className="text-xs">{new Date(x.date).toLocaleDateString()} · {x.mode==='Treadmill'?'Indoor':(x.metres/1000).toFixed(2)+' km'} · {clock(x.seconds)}</p></div>)}</section>;
}
