import React,{useEffect,useRef,useState} from 'react';
import {scrollRepPage} from './rep-scroll.js';
import {Home,Dumbbell,Footprints,Utensils,TrendingUp} from 'lucide-react';
import {GlassTabBar} from '@/components/liquid-glass/glass-tab-bar';
import {prismOptics} from './prism-optics';
const items=[{value:'home',label:'Home',icon:<Home strokeWidth={1.8}/>},{value:'workout',label:'Train',icon:<Dumbbell strokeWidth={1.8}/>},{value:'run',label:'Run',icon:<Footprints strokeWidth={1.8}/>},{value:'fuel',label:'Fuel',icon:<Utensils strokeWidth={1.8}/>},{value:'progress',label:'Progress',icon:<TrendingUp strokeWidth={1.8}/>}];
const center=r=>r.left+r.width/2;
const clamp=(x,lo,hi)=>Math.max(lo,Math.min(hi,x));
const nearest=(points,x)=>points.reduce((best,p)=>Math.abs(p.x-x)<Math.abs(best.x-x)?p:best,points[0]);
export default function BottomNav({tab,setTab,setShowRun,feedback,haptics}){
 const dock=useRef(null),gesture=useRef(null),suppressClick=useRef(0);
 const [preview,setPreview]=useState(null);
 useEffect(()=>{
  const el=dock.current;if(!el)return;
  const keyboard=e=>{if(['Tab','ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End','Enter',' '].includes(e.key))el.dataset.inputMode='keyboard'};
  const pointer=()=>{el.dataset.inputMode='pointer'};
  document.addEventListener('keydown',keyboard,true);
  document.addEventListener('pointerdown',pointer,true);
  return()=>{document.removeEventListener('keydown',keyboard,true);document.removeEventListener('pointerdown',pointer,true)};
 },[]);
 const select=id=>{if(tab===id)return;feedback('selection',haptics);if(id==='run')setShowRun(true);setTab(id)};
 const restore=g=>{
  if(!g?.lens)return;
  for(const [key,val,priority] of g.saved){if(val)g.lens.style.setProperty(key,val,priority);else g.lens.style.removeProperty(key)}
 };
 const finish=(e,commit)=>{
  const g=gesture.current;if(!g||g.id!==e.pointerId)return;
  gesture.current=null;
  if(g.dragging){
   suppressClick.current=performance.now()+500;
   e.stopPropagation();if(e.cancelable)e.preventDefault();
   const target=nearest(g.points,clamp(e.clientX-g.offset,g.min,g.max));
   restore(g);setPreview(null);
   if(commit&&target)select(target.value);
  }
  if(g.button.hasPointerCapture?.(g.id))g.button.releasePointerCapture(g.id);
 };
 const down=e=>{
  if(!e.isPrimary||e.button!==0||gesture.current)return;
  suppressClick.current=0;
  const button=e.target.closest?.('[role=tab][aria-selected=true]');
  if(!button||!dock.current?.contains(button))return;
  const buttons=Array.from(dock.current.querySelectorAll('[role=tab]'));
  if(buttons.length!==items.length)return;
  const points=buttons.map((b,i)=>({value:items[i].value,x:center(b.getBoundingClientRect())}));
  if(points.some(p=>!Number.isFinite(p.x))||points[0].x===points.at(-1).x)return;
  const active=points[buttons.indexOf(button)];
  // Reuse the actual upstream glass highlight, rather than adding a second opaque pill.
  const lenses=Array.from(dock.current.querySelectorAll('[data-glass-highlight]')).filter(el=>{
   const r=el.getBoundingClientRect();return r.width>0&&r.height>0&&getComputedStyle(el).visibility!=='hidden';
  });
  const lens=lenses.sort((a,b)=>Math.abs(center(a.getBoundingClientRect())-active.x)-Math.abs(center(b.getBoundingClientRect())-active.x))[0]||null;
  const saved=lens?['translate','scale','transition','will-change'].map(k=>[k,lens.style.getPropertyValue(k),lens.style.getPropertyPriority(k)]):[];
  gesture.current={id:e.pointerId,button,points,lens,saved,startX:e.clientX,startY:e.clientY,offset:e.clientX-active.x,origin:lens?center(lens.getBoundingClientRect()):active.x,min:Math.min(...points.map(p=>p.x)),max:Math.max(...points.map(p=>p.x)),dragging:false,preview:tab,reduced:window.matchMedia('(prefers-reduced-motion: reduce)').matches};
  try{button.setPointerCapture(e.pointerId)}catch{}
 };
 const move=e=>{
  const g=gesture.current;if(!g||g.id!==e.pointerId)return;
  const dx=e.clientX-g.startX,dy=e.clientY-g.startY;
  if(!g.dragging){
   if(Math.abs(dx)<6||Math.abs(dx)<Math.abs(dy))return;
   g.dragging=true;
  }
  e.stopPropagation();if(e.cancelable)e.preventDefault();
  const x=clamp(e.clientX-g.offset,g.min,g.max);
  if(g.lens?.isConnected){
   g.lens.style.setProperty('transition','none','important');
   g.lens.style.setProperty('will-change','translate, scale');
   g.lens.style.setProperty('translate',(x-g.origin)+'px 0','important');
   const stretch=g.reduced?0:Math.min(0.12,Math.abs(dx)/600);
   g.lens.style.setProperty('scale',(1+stretch)+' '+(1-stretch*.35),'important');
  }else{
   // Compatible fallback if an upstream version does not expose a movable lens.
   const target=nearest(g.points,x);
   if(g.preview!==target.value){g.preview=target.value;setPreview(target.value)}
  }
 };
 const click=e=>{
  if(e.detail!==0&&performance.now()<suppressClick.current){suppressClick.current=0;e.preventDefault();e.stopPropagation();return}
  const target=e.target.closest?.('[role=tab][aria-selected=true]');
  if(target&&items.find(i=>i.label===target.textContent.trim())?.value===tab)scrollRepPage({top:0,behavior:'auto'});
 };
 return <><style>{'html[data-finish] #root#root#root .reference-shell .rep-prism-dock .rep-expanding-nav [role=tab][aria-selected=true],.rep-prism-dock .rep-expanding-nav [role=tab][aria-selected=true]{touch-action:none!important}'}</style><nav ref={dock} data-input-mode="startup" className="fixed reference-floating-nav rep-prism-dock" aria-label="Main navigation" onPointerDownCapture={down} onPointerMoveCapture={move} onPointerUpCapture={e=>finish(e,true)} onPointerCancelCapture={e=>finish(e,false)} onLostPointerCapture={e=>finish(e,false)} onClickCapture={click}><GlassTabBar items={items} value={preview??tab} onValueChange={id=>{if(!gesture.current?.dragging)select(id)}} aria-label="REP CULTURE navigation" surface="liquid" lens="liquid" tint={.08} blur={0} live={false} optics={prismOptics} className="rep-expanding-nav" style={{width:'100%'}}/></nav></>;
}
