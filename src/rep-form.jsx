import React,{useEffect,useRef,useState} from 'react';
import {Capacitor,registerPlugin} from '@capacitor/core';
const speech=registerPlugin('RepSpeech');
import {MOVES,emptyCounter,countFrame,estimateAngle} from './rep-form-engine.js';
export default function RepForm(){
 const video=useRef(null),stream=useRef(null),model=useRef(null),frame=useRef(null),generation=useRef(0),counter=useRef(emptyCounter()),lastTime=useRef(-1);
 const [move,M]=useState('curl'),[status,S]=useState('idle'),[count,C]=useState(0),[angle,A]=useState(null),[message,E]=useState('');
 const stop=()=>{generation.current++;cancelAnimationFrame(frame.current);frame.current=null;stream.current?.getTracks().forEach(t=>t.stop());stream.current=null;model.current?.close();model.current=null;if(video.current)video.current.srcObject=null;};
 useEffect(()=>()=>stop(),[]);
 const start=async()=>{stop();const id=generation.current;S('loading');E('');counter.current=emptyCounter();C(0);A(null);lastTime.current=-1;
 try{
  if(Capacitor.isNativePlatform())await speech.cameraPermission();if(generation.current!==id)return;
  if(!navigator.mediaDevices?.getUserMedia)throw Error('Live camera is unavailable on this device.');
  const {FilesetResolver,PoseLandmarker}=await import('@mediapipe/tasks-vision');
  const root=new URL(import.meta.env.BASE_URL,location.origin);
  const files=await FilesetResolver.forVisionTasks(new URL('rep-pose/wasm',root).href);
  const detector=await PoseLandmarker.createFromOptions(files,{baseOptions:{modelAssetPath:new URL('rep-pose/pose.task',root).href,delegate:'CPU'},runningMode:'VIDEO',numPoses:1,minPoseDetectionConfidence:.6,minPosePresenceConfidence:.6,minTrackingConfidence:.6});
  if(generation.current!==id){detector.close();return}model.current=detector;
  const feed=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user',width:{ideal:640},height:{ideal:480}},audio:false});
  if(generation.current!==id){feed.getTracks().forEach(t=>t.stop());return}stream.current=feed;video.current.srcObject=feed;await video.current.play();if(generation.current!==id)return;
  S('running');let last=0;
  const loop=now=>{if(generation.current!==id)return;try{if(video.current?.readyState>=2&&video.current.currentTime!==lastTime.current&&now-last>=100){last=now;lastTime.current=video.current.currentTime;const result=detector.detectForVideo(video.current,now);const value=estimateAngle(result.worldLandmarks?.[0],move);counter.current=countFrame(counter.current,value,move,now);C(counter.current.count);A(value===null?null:Math.round(value));}frame.current=requestAnimationFrame(loop)}catch{stop();S('idle');E('Pose tracking stopped. Restart the camera or log manually.')}};
  frame.current=requestAnimationFrame(loop);
 }catch(e){if(generation.current===id){stop();S('idle');E(e.message||'Could not initialize camera pose analysis.')}}};
 return <section id="rep-form-camera" className="glass-panel rounded-[24px] p-4 space-y-3"><h3 className="font-semibold">REP Form · live rep counter (beta)</h3><p className="text-xs">Uses on-device pose estimation. Position the camera side-on with your whole working limb visible, away from other people. Camera frames are not saved or sent by REP CULTURE. MediaPipe may send usage metrics; see Google’s privacy notice.</p><label className="prism-field">Movement<select disabled={status!=='idle'} value={move} onChange={e=>M(e.target.value)}>{Object.entries(MOVES).map(([k,v])=><option value={k} key={k}>{v.label}</option>)}</select></label><video ref={video} muted playsInline className={'w-full rounded-2xl bg-black '+(status==='idle'?'hidden':'')} /><div className="grid grid-cols-2 gap-2"><div className="glass-soft rounded-xl p-3"><small>Counted reps</small><p className="text-2xl font-bold tabular-nums">{count}</p></div><div className="glass-soft rounded-xl p-3"><small>Joint angle</small><p className="text-2xl font-bold">{angle===null?'—':angle+'°'}</p></div></div>{status==='running'&&angle===null&&<p className="text-xs">Move into view; tracking confidence is too low.</p>}{message&&<p role="alert" className="text-xs">{message}</p>}<button className="btn-accent prism-wide" onClick={status==='idle'?start:()=>{stop();S('idle');A(null)}}>{status==='idle'?'Start camera tracking':status==='loading'?'Cancel loading':'Stop camera'}</button><p className="text-xs">Counts are estimates and are not saved automatically. A detected joint angle cannot establish safe technique or injury risk. Review repetitions and log them yourself.</p></section>
}
