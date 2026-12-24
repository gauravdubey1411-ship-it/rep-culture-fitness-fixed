import React from 'react';
import {Home,Dumbbell,Footprints,Utensils,TrendingUp} from 'lucide-react';
import {GlassTabBar} from '@/components/liquid-glass/glass-tab-bar';
import {prismOptics} from './prism-optics';
const items=[{value:'home',label:'Home',icon:<Home strokeWidth={1.8}/>},{value:'workout',label:'Train',icon:<Dumbbell strokeWidth={1.8}/>},{value:'run',label:'Run',icon:<Footprints strokeWidth={1.8}/>},{value:'fuel',label:'Fuel',icon:<Utensils strokeWidth={1.8}/>},{value:'progress',label:'Progress',icon:<TrendingUp strokeWidth={1.8}/>}];
export default function BottomNav({tab,setTab,setShowRun,feedback,haptics}){
 const select=id=>{if(tab===id)return;feedback('selection',haptics);if(id==='run')setShowRun(true);setTab(id)};
 return <><div className="rep-dock-underlay" aria-hidden="true"/><nav className="fixed reference-floating-nav rep-prism-dock" aria-label="Main navigation" onClickCapture={e=>{const target=e.target.closest?.('[role=tab][aria-selected=true]');if(target&&items.find(i=>i.label===target.textContent.trim())?.value===tab)window.scrollTo({top:0,behavior:'auto'})}}><GlassTabBar items={items} value={items.some(i=>i.value===tab)?tab:undefined} onValueChange={select} aria-label="REP CULTURE navigation" surface="liquid" lens="liquid" tint={.20} blur={0} live={false} optics={prismOptics} className="rep-expanding-nav" style={{width:'100%'}}/></nav></>;
}
