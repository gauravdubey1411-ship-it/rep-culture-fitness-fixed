import '@fontsource-variable/manrope';
import ControlAnnouncement from './control-center.jsx';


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
const light=e=>{if(document.documentElement.dataset.prismFlashlight==='true'){document.documentElement.style.setProperty('--light-x',e.clientX+'px');document.documentElement.style.setProperty('--light-y',e.clientY+'px')}};window.addEventListener('pointermove',light,{passive:true});window.addEventListener('pointerdown',light,{passive:true});

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <GlassSurfaceProvider surface="liquid"><PrismRuntime/><App /></GlassSurfaceProvider>
    <ControlAnnouncement />
  </React.StrictMode>
);

