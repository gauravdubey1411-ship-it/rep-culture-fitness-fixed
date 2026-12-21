import React,{useEffect,useRef,useState} from 'react';
import {Geolocation} from '@capacitor/geolocation';
import {Capacitor} from '@capacitor/core';
import {assessFix,splitRoute,GAP_MS} from './gps-recovery.js';
import {SceneImage} from './rep-visuals.jsx';
import {runLive} from './rep-live.jsx';
import {feedback,announceBeta,stopAudio} from './rep-feedback.js';
export {distanceMetres} from './gps-recovery.js';
const clock=s=>{s=Math.max(0,Math.floor(s));return [Math.floor(s/3600),Math.floor(s/60)%60,s%60].map(n=>String(n).padStart(2,'0')).join(':')};
export default function RunPanel({runs=[],onSave,onClose,onShare,haptics=true,audio=false,initialMode='Outdoor run',notifications=false}){
 const [mode,setMode]=useState(initialMode),[status,setStatus]=useState('idle'),[error,setError]=useState(''),[metres,setMetres]=useState(0),[seconds,setSeconds]=useState(0),[points,setPoints]=useState([]),[signal,setSignal]=useState('Waiting'),[summary,setSummary]=useState(null);
 const runtime=useRef({status:'idle',id:null,epoch:0,started:0,elapsed:0,metres:0,points:[],last:null,lastSignal:0,gaps:0,lastKm:0,mode:'Outdoor run'});
 const r=runtime.current;
 const stopWatch=()=>{r.epoch++;const id=r.id;r.id=null;if(id!==null)Geolocation.clearWatch({id}).catch(()=>{})};
 const elapsed=()=>r.elapsed+(r.status==='running'?(Date.now()-r.started)/1000:0);
 useEffect(()=>{const t=setInterval(()=>{setSeconds(elapsed());if(r.status==='running'&&r.mode!=='Treadmill'&&r.lastSignal&&Date.now()-r.lastSignal>GAP_MS){if(r.last){r.last=null;r.gaps++;}setSignal('GPS lost — waiting for recovery');}},500);return()=>{clearInterval(t);stopWatch()}},[]);
 const start=async()=>{
  if(r.status==='running'||r.status==='starting')return;
  r.status='starting';setStatus('starting');setError('');
  const token=++r.epoch;
  try{
   if(mode!=='Treadmill'&&Capacitor.isNativePlatform()){
    const p=await Geolocation.requestPermissions();if(p.location!=='granted'&&p.coarseLocation!=='granted')throw Error('Location permission denied.');
   }
   if(token!==r.epoch)return;
   r.status='running';r.started=Date.now();r.last=null;r.lastSignal=0;r.mode=mode;setStatus('running');setSignal(mode==='Treadmill'?'Indoor':'Acquiring GPS');feedback('tap',haptics);announceBeta('Activity started',audio);
   if(mode==='Treadmill')return;
   const id=await Geolocation.watchPosition({enableHighAccuracy:true,timeout:15000,maximumAge:0},(p,e)=>{
    if(token!==r.epoch||r.status!=='running')return;
    if(e||!p){if(r.last){r.last=null;r.gaps++}setSignal('GPS lost — waiting for recovery');return}
    const {latitude:lat,longitude:lon,accuracy}=p.coords;
    const fix={lat,lon,accuracy,t:p.timestamp};
    const result=assessFix(r.last,fix,Date.now(),r.lastSignal);
    if(result.kind==='weak'||result.kind==='reject'){setSignal('Weak GPS — filtering inaccurate fixes');return}
    r.lastSignal=fix.t;setSignal('GPS active');setError('');
    if(result.kind==='still')return;
    r.last=result.point;r.metres+=result.distance;r.points.push(result.point);
    setMetres(r.metres);setPoints([...r.points]);
    const km=Math.floor(r.metres/1000);if(km>r.lastKm){r.lastKm=km;feedback('milestone',haptics);announceBeta(km+' kilometre'+(km===1?'':'s')+' completed',audio)}

   });
   if(token!==r.epoch)await Geolocation.clearWatch({id});else r.id=id;
  }catch(e){if(token!==r.epoch)return;stopWatch();if(r.status==='running')r.elapsed=elapsed();r.status='paused';setStatus('paused');setError(String(e?.message||'Could not start GPS'))}
 };
 const pause=()=>{if(r.status!=='running'&&r.status!=='starting')return;r.elapsed=elapsed();r.status='paused';stopWatch();setSeconds(r.elapsed);setStatus('paused');feedback('tap',haptics);stopAudio()};
 const finish=()=>{if(r.status!=='paused'&&r.status!=='running')return;pause();if(r.elapsed<5){setError('Record at least 5 seconds before saving.');return}if(mode!=='Treadmill'&&r.metres===0){setError('No usable GPS distance recorded. Resume outdoors or discard.');return}if(r.status==='saved')return;const entry={id:globalThis.crypto?.randomUUID?.()||String(Date.now()),date:new Date().toISOString(),mode,seconds:Math.round(r.elapsed),metres:Math.round(r.metres),points:[...r.points],gpsGaps:r.gaps};r.status='saved';setStatus('saved');onSave(entry);setSummary(entry);feedback('success',haptics);announceBeta('Activity saved',audio)};
 const close=()=>{if(r.status!=='idle'&&r.status!=='saved'&&!window.confirm('Discard this unsaved activity?'))return;stopWatch();onClose()};
 useEffect(()=>{const visibility=()=>{if(document.hidden&&r.status==='running')pause()};document.addEventListener('visibilitychange',visibility);return()=>document.removeEventListener('visibilitychange',visibility)},[]);
 useEffect(()=>{if(!notifications||!['running','paused'].includes(status)){void runLive(false,'','');return}void runLive(true,'REP RUN · '+mode,(status==='paused'?'Paused · ':'')+(metres/1000).toFixed(2)+' km · '+clock(seconds))},[notifications,status,mode,Math.floor(seconds/15)]);
 useEffect(()=>()=>{void runLive(false,'','')},[]);
 const pace=metres>0?(()=>{const s=Math.max(0,Math.round(seconds/(metres/1000)));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')})():'—';
 const bounds=points.reduce((b,p)=>({minLat:Math.min(b.minLat,p.lat),maxLat:Math.max(b.maxLat,p.lat),minLon:Math.min(b.minLon,p.lon),maxLon:Math.max(b.maxLon,p.lon)}),{minLat:Infinity,maxLat:-Infinity,minLon:Infinity,maxLon:-Infinity});
 const routes=splitRoute(points).map(segment=>segment.map(p=>[10+280*(p.lon-bounds.minLon)/Math.max(.00001,bounds.maxLon-bounds.minLon),140-130*(p.lat-bounds.minLat)/Math.max(.00001,bounds.maxLat-bounds.minLat)].join(',')).join(' '));
 if(summary)return <section className="glass-panel rounded-3xl p-4 space-y-4 rep-success-enter"><p className="prism-kicker">REP LIVE SUMMARY</p><h2 className="text-2xl font-bold">Activity saved.</h2><p>{summary.mode} · {clock(summary.seconds)}{summary.mode==='Treadmill'?'':' · '+(summary.metres/1000).toFixed(2)+' km'}</p>{summary.gpsGaps>0&&<p className="text-xs">GPS signal gaps: {summary.gpsGaps}. Untracked distance was not included.</p>}<p className="text-sm text-white/60">Optional: turn this activity into a personal photo card.</p><button className="glass-soft w-full rounded-xl p-3" onClick={()=>onShare?.(summary)}>Create social card</button><button className="btn-accent w-full rounded-xl p-3" onClick={onClose}>Done</button></section>;
 return <section className="glass-panel rounded-3xl p-4 space-y-4"><div className="flex justify-between items-center"><div><p className="prism-kicker">REP RUN</p><h2 className="text-2xl font-bold">Go further.</h2></div><button className="glass-soft p-2 rounded-xl" onClick={close}>Close</button></div>{status==='idle'&&<SceneImage scene={mode==='Sprint'?'sprint':mode==='Walking'?'identity':'run'} className="rep-run-art"/>}<p className="text-xs text-white/60">Foreground tracking. Keep this screen open; locking the phone pauses recording. Routes remain private on this device.</p><label className="block text-sm">Activity<select className="input w-full rounded-xl p-2" disabled={status!=='idle'} value={mode} onChange={e=>setMode(e.target.value)}>{['Outdoor run','Walking','Sprint','Marathon','Treadmill'].map(x=><option key={x}>{x}</option>)}</select></label><svg viewBox="0 0 300 150" className="w-full rounded-xl bg-black/30" aria-label="Recorded route trace">{points.length>1?routes.map((route,i)=><polyline key={i} points={route} fill="none" stroke="#c6ff2e" strokeWidth="3" strokeLinejoin="round"/>):<text x="150" y="75" textAnchor="middle" fill="white" fontSize="12">{mode==='Treadmill'?'Indoor timer':'Waiting for GPS route'}</text>}</svg>{mode!=='Treadmill'&&<p role="status" className="text-xs text-white/60">{signal}{r.gaps>0?' · '+r.gaps+' signal gap(s)':''}</p>}<div className="grid grid-cols-3 gap-2 text-center rep-live-metrics"><div><strong className="text-xl">{mode==='Treadmill'?'—':(metres/1000).toFixed(2)}</strong><p className="text-xs">km</p></div><div><strong>{clock(seconds)}</strong><p className="text-xs">Elapsed</p></div><div><strong>{pace}</strong><p className="text-xs">Pace/km</p></div></div>{error&&<p role="alert" className="text-sm text-red-300">{error}</p>}<div className="flex gap-2"><button className="btn-accent flex-1 rounded-xl p-3" disabled={status==='starting'} onClick={status==='running'?pause:start}>{status==='running'?'Pause':status==='paused'?'Resume':status==='starting'?'Locating…':'Start'}</button>{status!=='idle'&&<button className="glass-soft flex-1 rounded-xl p-3" onClick={finish}>Finish & save</button>}</div><h3 className="font-bold">Activity history</h3>{runs.length===0?<p className="text-sm text-white/50">No activities yet.</p>:runs.slice(0,20).map(x=><div className="glass-soft rounded-xl p-3" key={x.id}><strong>{x.mode}</strong><p className="text-xs">{new Date(x.date).toLocaleDateString()} · {x.mode==='Treadmill'?'Indoor':(x.metres/1000).toFixed(2)+' km'} · {clock(x.seconds)}</p></div>)}</section>;
}
