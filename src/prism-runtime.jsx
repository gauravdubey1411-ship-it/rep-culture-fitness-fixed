import {useEffect} from 'react';
import {getGlassEngine} from '@/components/liquid-glass/engine';
export function PrismRuntime(){
 useEffect(()=>{
  const html=document.documentElement;
  let finish=html.dataset.finish==='oled'?'oled':'pearl';
  const sync=()=>{const next=html.dataset.finish==='oled'?'oled':'pearl';if(next===finish)return;finish=next;html.classList.toggle('dark',finish==='oled');getGlassEngine()?.wake()};
  html.classList.toggle('dark',finish==='oled');const observer=new MutationObserver(sync);observer.observe(html,{attributes:true,attributeFilter:['data-finish']});
  let last=0;
  const move=e=>{if(e.pointerType==='mouse'||document.hidden||matchMedia('(prefers-reduced-motion: reduce)').matches||html.dataset.prismMotion==='off'||performance.now()-last<32)return;last=performance.now();window.dispatchEvent(new PointerEvent('pointermove',{pointerType:'mouse',clientX:e.clientX,clientY:e.clientY}))};
  window.addEventListener('pointerdown',move,{passive:true});
  return()=>{observer.disconnect();window.removeEventListener('pointerdown',move)}
 },[]);
 return null
}
