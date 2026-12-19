import {mkdir,cp,writeFile,stat} from 'node:fs/promises';
const dir='public/rep-pose';
await mkdir(dir,{recursive:true});await cp('node_modules/@mediapipe/tasks-vision/wasm',dir+'/wasm',{recursive:true});
const path=dir+'/pose.task';let ready=false;try{ready=(await stat(path)).size>1000000}catch{}
if(!ready){const url='https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task';const r=await fetch(url,{signal:AbortSignal.timeout(60000)});if(!r.ok)throw Error('Pose model download failed: '+r.status);const bytes=new Uint8Array(await r.arrayBuffer());if(bytes.length<1000000||bytes.length>20000000)throw Error('Unexpected pose model size');await writeFile(path,bytes);}
