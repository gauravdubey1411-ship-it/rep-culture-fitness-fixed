import React,{useEffect,useRef,useState} from 'react';
import {Sparkles,ArrowUpRight,Dumbbell,Utensils,Clock,TrendingUp,HeartPulse,Shuffle} from 'lucide-react';
import {dailyTip} from './local-coach.js';
import {LimeParticleField} from './lime-particles.jsx';

function CanvasParticleField(){
 const canvas=useRef(null),pointer=useRef({x:0,y:0,active:false});
 useEffect(()=>{const el=canvas.current;if(!el)return;const ctx=el.getContext('2d');if(!ctx)return;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)'),root=document.documentElement;
 let frame=0,visible=true,w=0,h=0,ratio=1,previous=0;
 const points=Array.from({length:720},(_,i)=>{const z=1-2*(i+.5)/720,angle=i*2.399963,rad=Math.sqrt(1-z*z);return {x:rad*Math.cos(angle),y:z,z:rad*Math.sin(angle),seed:i/720}});
 const draw=t=>{if(!w||!h)return;ctx.setTransform(ratio,0,0,ratio,0,0);ctx.clearRect(0,0,w,h);const rad=Math.min(w,h)*.39,rotation=t*.00038,co=Math.cos(rotation),si=Math.sin(rotation);
 for(const p of points){const x=p.x*co-p.z*si,z=p.x*si+p.z*co,pers=1/(1.25-z*.22),px=w/2+x*rad*pers,py=h/2+p.y*rad*pers,dx=px-pointer.current.x,dy=py-pointer.current.y,d=Math.hypot(dx,dy);const repel=pointer.current.active?Math.max(0,1-d/65)*18:0;const q=(p.y+1)/2;ctx.fillStyle='rgba('+Math.round(156+42*q)+','+Math.round(190+65*q)+','+Math.round(14+32*q)+','+(.23+(z+1)*.29)+')';ctx.beginPath();ctx.arc(px+dx/Math.max(d,1)*repel,py+dy/Math.max(d,1)*repel,.65+pers*.85,0,Math.PI*2);ctx.fill();}
 };
 const animate=t=>{frame=requestAnimationFrame(animate);if(!visible||document.hidden||reduced.matches||root.dataset.prismMotion!=='full'||root.dataset.prismPerformance==='lite')return;if(t-previous>=32){previous=t;draw(t)}};
 const resize=()=>{let rect=el.getBoundingClientRect();w=rect.width;h=rect.height;ratio=Math.min(devicePixelRatio||1,1.5);el.width=Math.max(1,Math.round(w*ratio));el.height=Math.max(1,Math.round(h*ratio));draw(0)};
 const ro=typeof ResizeObserver!=='undefined'?new ResizeObserver(resize):null;ro?.observe(el);const io=typeof IntersectionObserver!=='undefined'?new IntersectionObserver(([e])=>{visible=e.isIntersecting}):null;io?.observe(el);resize();frame=requestAnimationFrame(animate);return()=>{cancelAnimationFrame(frame);ro?.disconnect();io?.disconnect()};
 },[]);
 return <canvas aria-hidden="true" className="rep-intelligence-particles" ref={canvas} onPointerMove={e=>{const r=e.currentTarget.getBoundingClientRect();pointer.current={x:e.clientX-r.left,y:e.clientY-r.top,active:true}}} onPointerLeave={()=>{pointer.current.active=false}}/>;
}
const topics=[
 ['01','Training','Audit your planned muscle volume',Dumbbell,'Check my weekly volume'],
 ['02','Nutrition','Food and protein suggestions',Utensils,'How is my protein today?'],
 ['03','Progress','Advice from your previous sets',TrendingUp,'When should I add weight?'],
 ['04','Recovery','Sleep and recent sessions',HeartPulse,'How is my recovery?'],
 ['05','Alternatives','Find equipment-compatible swaps',Shuffle,'Gym is packed swaps'],
 ['06','Time Crunch','A shorter training session',Clock,'30 min crunch plan']
];
export function IntelligenceHero({state,db}){const tip=dailyTip(state,db);return <section className="rep-intelligence-hero"><div className="rep-intelligence-eyebrow"><span className="rep-signal"/> REP INTELLIGENCE <span> / 001</span></div><div className="rep-particle-stage"><LimeParticleField performance={state.prism?.performance||'balanced'} motion={state.prism?.motion||'full'} fallback={<CanvasParticleField/>}/><div className="rep-particle-fallback" aria-hidden="true"/></div><div className="rep-hero-copy"><h2>REP <em>Intelligence.</em></h2><p>Your goals. Your data. Your next move.</p><small>Private on-device fitness guidance</small></div><div className="rep-daily-tip"><div className="rep-intelligence-eyebrow">TODAY / YOUR NEXT MOVE</div><h3>{tip.title}</h3><p>{tip.body}</p></div></section>}
export function IntelligenceTopics({onPrompt}){return <section className="rep-topics"><div className="rep-intelligence-eyebrow">02 / COACHING</div><h3>What do you want to improve?</h3><div className="rep-topic-grid">{topics.map(([n,title,desc,Icon,prompt])=><button type="button" key={n} className="rep-topic" onClick={()=>onPrompt(prompt)}><div className="rep-topic-top"><small>{n}</small><ArrowUpRight size={16}/></div><Icon size={22}/><strong>{title}</strong><span>{desc}</span></button>)}</div></section>}
