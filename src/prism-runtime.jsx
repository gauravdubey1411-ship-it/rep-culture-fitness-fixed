import {useEffect} from 'react';
import {getGlassEngine} from '@/components/liquid-glass/engine';
export function PrismRuntime(){
 useEffect(()=>{
  const html=document.documentElement;
  const sync=()=>{html.classList.toggle('dark',html.dataset.finish==='oled');getGlassEngine()?.wake()};
  sync();const observer=new MutationObserver(sync);observer.observe(html,{attributes:true,attributeFilter:['data-finish']});
  let last=0;
  const move=e=>{if(e.pointerType==='mouse'||document.hidden||matchMedia('(prefers-reduced-motion: reduce)').matches||html.dataset.prismMotion==='off'||performance.now()-last<32)return;last=performance.now();window.dispatchEvent(new PointerEvent('pointermove',{pointerType:'mouse',clientX:e.clientX,clientY:e.clientY}))};
  window.addEventListener('pointerdown',move,{passive:true});window.addEventListener('pointermove',move,{passive:true});
  return()=>{observer.disconnect();window.removeEventListener('pointerdown',move);window.removeEventListener('pointermove',move)}
 },[]);
 return null
}
