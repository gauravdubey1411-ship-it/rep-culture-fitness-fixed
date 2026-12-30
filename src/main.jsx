import '@fontsource/barlow-condensed/latin-700.css';
import '@fontsource-variable/manrope';
const ControlAnnouncement = React.lazy(()=>import('./control-center.jsx'));
function DeferredAnnouncement(){
 const [ready,setReady]=React.useState(false);
 React.useEffect(()=>{let raf=0,idle=0,timer=0;const start=()=>setReady(true);raf=requestAnimationFrame(()=>{raf=requestAnimationFrame(()=>{if(window.requestIdleCallback)idle=window.requestIdleCallback(start,{timeout:1500});else timer=setTimeout(start,180)})});return()=>{cancelAnimationFrame(raf);if(idle)window.cancelIdleCallback?.(idle);clearTimeout(timer)}},[]);
 return ready?<React.Suspense fallback={null}><ControlAnnouncement/></React.Suspense>:null;
}


import React from 'react';
import ReactDOM from 'react-dom/client';

import App from '../App.jsx';
import {GlassSurfaceProvider} from '@/components/liquid-glass/glass-surface';
import {PrismRuntime} from './prism-runtime.jsx';

import '../index.css';
import './rep-culture-premium.css';
import './obsidian-prism.css';
import './precision.css';
import './cinematic.css';
import './reference-glass.css';
import './flagship.css';
import './prism-production.css';
import './editorial.css';
const light=e=>{if(document.documentElement.dataset.prismFlashlight==='true'){document.documentElement.style.setProperty('--light-x',e.clientX+'px');document.documentElement.style.setProperty('--light-y',e.clientY+'px')}};window.addEventListener('pointermove',light,{passive:true});window.addEventListener('pointerdown',light,{passive:true});

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <GlassSurfaceProvider surface="liquid"><PrismRuntime/><App /></GlassSurfaceProvider>
    <DeferredAnnouncement />
  </React.StrictMode>
);

