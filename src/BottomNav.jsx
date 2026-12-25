import React,{useEffect,useRef} from 'react';
import {Home,Dumbbell,Footprints,Utensils,TrendingUp} from 'lucide-react';
import {GlassTabBar} from '@/components/liquid-glass/glass-tab-bar';
import {prismOptics} from './prism-optics';
const items=[{value:'home',label:'Home',icon:<Home strokeWidth={1.8}/>},{value:'workout',label:'Train',icon:<Dumbbell strokeWidth={1.8}/>},{value:'run',label:'Run',icon:<Footprints strokeWidth={1.8}/>},{value:'fuel',label:'Fuel',icon:<Utensils strokeWidth={1.8}/>},{value:'progress',label:'Progress',icon:<TrendingUp strokeWidth={1.8}/>}];
export default function BottomNav({tab,setTab,setShowRun,feedback,haptics}){
 const dock=useRef(null);
 useEffect(()=>{
  const el=dock.current;if(!el)return;
  const keyboard=e=>{if(['Tab','ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End','Enter',' '].includes(e.key))el.dataset.inputMode='keyboard'};
  const pointer=()=>{el.dataset.inputMode='pointer'};
  document.addEventListener('keydown',keyboard,true);
  document.addEventListener('pointerdown',pointer,true);
  return()=>{document.removeEventListener('keydown',keyboard,true);document.removeEventListener('pointerdown',pointer,true)};
 },[]);
 const select=id=>{if(tab===id)return;feedback('selection',haptics);if(id==='run')setShowRun(true);setTab(id)};
 return <><div className="rep-dock-underlay" aria-hidden="true"/><nav ref={dock} data-input-mode="startup" className="fixed reference-floating-nav rep-prism-dock" aria-label="Main navigation" onClickCapture={e=>{const target=e.target.closest?.('[role=tab][aria-selected=true]');if(target&&items.find(i=>i.label===target.textContent.trim())?.value===tab)window.scrollTo({top:0,behavior:'auto'})}}><GlassTabBar items={items} value={tab} onValueChange={select} aria-label="REP CULTURE navigation" surface="liquid" lens="liquid" tint={.08} blur={0} live={false} optics={prismOptics} className="rep-expanding-nav" style={{width:'100%'}}/></nav></>;
}
