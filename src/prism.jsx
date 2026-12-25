import {muscleActivity,muscleColor} from './muscle-activity.js';
import React,{useState,useId} from 'react';
import {LightStream} from './precision.jsx';
import {GlassButton} from '@/components/liquid-glass/glass-button';
import {prismOptics} from './prism-optics';
import {X,ChevronRight,CalendarDays,Droplets,Plus,Minus,Scan,User,Home,Dumbbell,Sparkles,TrendingUp,Sliders,Timer,Utensils,Calculator,Share2,Palette,Footprints,Route,Zap} from 'lucide-react';
export const DEFAULT_PRISM={language:'glass',accent:'#d5d2d1',density:'balanced',motion:'full',flashlight:false,performance:'balanced'};
export function applyPrism(p){const e=document.documentElement;const motion=['full','reduced','off'].includes(p?.motion)?p.motion:'full',performance=['full','balanced','lite'].includes(p?.performance)?p.performance:'balanced';for(const [k,v] of Object.entries({...DEFAULT_PRISM,motion,performance}))e.dataset['prism'+k[0].toUpperCase()+k.slice(1)]=String(v);e.style.setProperty('--prism-accent','#d5d2d1');e.style.setProperty('--prism-ink','#050506')}
export function ChromeMark(){const id=useId().replace(/:/g,'');return <svg viewBox="0 0 64 64" aria-hidden="true" className="chrome-mark"><defs><linearGradient id={id} x1="0" y1="0" x2=".7" y2="1"><stop stopColor="#f9ffff"/><stop offset=".19" stopColor="#9aa7b1"/><stop offset=".38" stopColor="#f8ffff"/><stop offset=".52" stopColor="#323b45"/><stop offset=".68" stopColor="#b5c3c9"/><stop offset=".83" stopColor="#65717a"/><stop offset="1" stopColor="#f3f1ef"/></linearGradient></defs><path d="M15 9H49Q59 9 55 19L50 29Q47 36 35 36L48 53H32L19 37L7 53H0L22 25H40Q43 25 45 20L46 19H9Z" fill={'url(#'+id+')'} stroke="#dce7e9" strokeWidth=".65" strokeLinejoin="round"/><path d="M15 10H49Q55 10 54 15M22 25H40Q43 25 45 20M19 37L7 53" fill="none" stroke="#fff" strokeOpacity=".85" strokeWidth=".8"/></svg>}
export function PrismSplash({onSkip}){return <div className="precision-splash"><LightStream variant="intro"/><div className="precision-intro-ring"><ChromeMark/></div><h1>REP CULTURE<span>.</span></h1><p>More than a workout.</p><button onClick={onSkip} className="precision-skip">Continue</button></div>}
const routes=[['home','Home',Home],['workout','Train',Dumbbell],['run','Run',Route],['athletics','Athletics',Zap],['split','Split Studio',Sliders],['calendar','Calendar',CalendarDays],['crunch','Time Crunch',Timer],['ai','REP AI',Sparkles],['body','Body Lab',Scan],['progress','Progress',TrendingUp],['fuel','Fuel',Utensils],['plates','Plate calculator',Calculator],['creator','REP Creator',Share2],['profile','Profile & Settings',User]];
export function MotionGate({open,children}){
 const prior=React.useRef(null),[retained,keep]=useState(false);
 React.useLayoutEffect(()=>{
   if(open){prior.current=children;keep(true);return}
   if(!retained)return;
   const timer=setTimeout(()=>{prior.current=null;keep(false)},180);
   return ()=>clearTimeout(timer);
 },[open,open?children:null,retained]);
 const animate=document.documentElement.dataset.prismMotion==='full'&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
 if(!open&&(!retained||!animate))return null;
 return <div style={{display:'contents'}} aria-hidden={!open||undefined} {...(!open?{inert:''}:{})} className={open?'rc-enter':'rc-exit'}>{open?children:prior.current}</div>
}
export function SideMenu(props){return <MotionGate open={props.open}><MenuPanel {...props}/></MotionGate>}
function MenuPanel({open,onClose,onNavigate,tab}){
 const panel=React.useRef(null),previous=React.useRef(null);
 React.useEffect(()=>{
  if(!open)return;
  previous.current=document.activeElement;
  const body=document.body,old=body.style.overflow;
  body.style.overflow='hidden';
  panel.current?.querySelector('button')?.focus({preventScroll:true});
  const key=e=>{if(e.key==='Escape'){e.preventDefault();onClose();return}if(e.key!=='Tab')return;const nodes=[...panel.current?.querySelectorAll('button:not([disabled])')||[]];if(!nodes.length)return;const first=nodes[0],last=nodes.at(-1);if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}};
  document.addEventListener('keydown',key);
  return()=>{body.style.overflow=old;document.removeEventListener('keydown',key);previous.current?.focus?.({preventScroll:true})};
 },[open]);
 if(!open)return null;
 const groups={CORE:['home','workout','run','fuel','progress','ai'],TOOLS:['split','calendar','crunch','plates','athletics','creator'],PROFILE:['body','profile']};
 return <div className="prism-menu-overlay rep-drawer-overlay" onClick={onClose}>
  <aside ref={panel} className="rep-stable-drawer" data-prism-static="" role="dialog" aria-modal="true" aria-label="Navigation" onClick={e=>e.stopPropagation()}>
   <div className="rep-drawer-heading"><ChromeMark/><strong>REP CULTURE</strong><GlassButton surface="liquid" material="clear" tint={.20} blur={0} optics={prismOptics} size="md" className="rep-drawer-close" aria-label="Close menu" onClick={onClose}><X/></GlassButton></div>
   <div className="rep-drawer-list">
    {Object.entries(groups).map(([section,ids])=><section className="rep-drawer-section" key={section}><p className="rep-drawer-kicker">{section}</p>{ids.map(key=>routes.find(r=>r[0]===key)).map(([id,label,Icon])=><button type="button" key={id} aria-current={tab===id?'page':undefined} onClick={()=>onNavigate(id)} className="rep-drawer-row"><Icon size={20}/><span>{label}</span><ChevronRight size={15}/></button>)}</section>)}
   </div>
  </aside>
 </div>
}
export function Hydration({value,onChange}){return <section className="glass-panel rounded-[24px] p-4 prism-water"><div className="prism-water-ring" style={{'--pct':Math.min(100,value/2000*100)+'%'}}><Droplets size={25}/></div><div className="grow"><p className="prism-kicker">HYDRATION</p><h3>{value} ml</h3><small>Logged today · 2 L reference</small></div><button className="prism-icon glass-soft" aria-label="Remove 250 ml" onClick={()=>onChange(Math.max(0,value-250))}><Minus/></button><button className="prism-icon glass-soft" aria-label="Add 250 ml" onClick={()=>onChange(value+250)}><Plus/></button></section>}
function key(d){return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')}
export function TrainingCalendar({history,split,activeIndex,plan,onPlan,onSelectDay,onTick}){
 const now=key(new Date()),[month,M]=useState(()=>new Date(new Date().getFullYear(),new Date().getMonth(),1)),[selected,S]=useState(now),[moveDate,MD]=useState('');
 const count=new Date(month.getFullYear(),month.getMonth()+1,0).getDate(),offset=(month.getDay()+6)%7;
 const logged=history.filter(h=>!String(h.id).startsWith('seed_')),completed=d=>logged.filter(h=>key(new Date(h.date))===d);
 const stateOf=d=>completed(d).length?'logged':plan[d]?.kind==='rest'?'rest':plan[d]?.kind==='workout'?d<now?'missed':'upcoming':'';
 const entry=plan[selected],findDay=id=>split.days.find(d=>d.id===id),selectedLogs=completed(selected);
 const monthPrefix=key(month).slice(0,7),monthCount=logged.filter(h=>key(new Date(h.date)).startsWith(monthPrefix)).length;
 const jump=delta=>{M(new Date(month.getFullYear(),month.getMonth()+delta,1));onTick?.()};
 const select=d=>{S(d);MD('');onTick?.()};
 const statusLabels={logged:'Completed',upcoming:'Planned',rest:'Rest',missed:'Missed'};
 return <div className="reference-calendar">
 <div className="reference-calendar-summary"><div><small>THIS MONTH</small><strong>{monthCount}</strong><span> workouts completed</span></div><button onClick={()=>{M(new Date(new Date().getFullYear(),new Date().getMonth(),1));select(now)}}>Today</button></div>
 <div className="reference-calendar-card">
 <div className="reference-calendar-month"><button onClick={()=>jump(-1)} aria-label="Previous month">‹</button><strong>{month.toLocaleDateString('en-IN',{month:'long',year:'numeric'})}</strong><button onClick={()=>jump(1)} aria-label="Next month">›</button></div>
 <div className="reference-calendar-grid">{['M','T','W','T','F','S','S'].map((d,i)=><small key={'day'+i}>{d}</small>)}{Array.from({length:offset},(_,i)=><span key={'b'+i}/>)}{Array.from({length:count},(_,i)=>{const d=key(new Date(month.getFullYear(),month.getMonth(),i+1)),status=stateOf(d);return <button key={d} aria-label={d+(status?' '+statusLabels[status]:'')} aria-pressed={selected===d} aria-current={d===now?'date':undefined} className={'reference-calendar-date '+status} onClick={()=>select(d)}><span>{i+1}</span>{status&&<i aria-hidden="true"/>}</button>})}</div>
 <div className="reference-calendar-legend">{Object.entries(statusLabels).map(([id,label])=><span key={id}><i className={id}/>{label}</span>)}</div>
 </div>
 <div className="reference-calendar-detail"><div className="reference-calendar-detail-head"><div><small>SELECTED DAY</small><h3>{new Date(selected+'T12:00:00').toLocaleDateString('en-IN',{weekday:'short',day:'numeric',month:'short'})}</h3></div><span className="reference-calendar-status">{statusLabels[stateOf(selected)]||'Not scheduled'}</span></div>
 {selectedLogs.map(h=><div className="reference-calendar-workout" key={h.id}><strong>{h.dayName}</strong><small>{h.totalSets} sets · {h.durationMin} min</small></div>)}
 {!selectedLogs.length&&<p>No recorded workout.</p>}
 <label className="reference-calendar-field">Schedule for this date<select value={entry?.kind==='rest'?'rest':entry?.dayId||''} onChange={e=>{const v=e.target.value;onTick?.();onPlan(selected,v==='rest'?{kind:'rest'}:v?{kind:'workout',dayId:v,name:findDay(v)?.name||'Training'}:null)}}><option value="">Not scheduled</option><option value="rest">Rest day</option>{entry?.kind==='workout'&&!findDay(entry.dayId)&&<option value={entry.dayId}>{entry.name} (old split)</option>}{split.days.map(d=><option value={d.id} key={d.id}>{d.name}</option>)}</select></label>
 {entry?.kind==='workout'&&<><button className="reference-primary" disabled={!findDay(entry.dayId)} onClick={()=>onSelectDay(entry.dayId)}>Open scheduled workout</button><label className="reference-calendar-field">Move to another date<input type="date" value={moveDate} onChange={e=>MD(e.target.value)}/></label><button className="reference-calendar-secondary" disabled={!moveDate||moveDate===selected} onClick={()=>{if(plan[moveDate]&&!confirm('Replace the plan on '+moveDate+'?'))return;onPlan(moveDate,entry);onPlan(selected,null);select(moveDate);M(new Date(moveDate+'T12:00:00'))}}>Reschedule workout</button></>}
 </div><div className="reference-calendar-next"><small>NEXT ROTATION</small><strong>{split.days[activeIndex]?.name||'Training'}</strong><p>Schedule your workouts or rest days. Logged workouts automatically mark the date complete.</p></div>
 </div>
}
const muscles=['Chest','Back','Shoulders','Biceps','Triceps','Quads','Hamstrings','Glutes','Calves','Abs'];
export function BodyLab({initialMode="load",profile,logs,onSave,history=[],db={},onTick}){const [draft,D]=useState({weight:'',waist:'',chest:'',arm:''}),[view,V]=useState('front'),[muscle,M]=useState('Chest'),[mode,Mode]=useState(initialMode);const [editing,edit]=useState(null);const now=Date.now(),activity=muscleActivity(history,db,now),selected=activity[muscle],ranked=Object.entries(activity).filter(([,v])=>v.sets>0).sort((a,b)=>b[1].sets-a[1].sets);const select=n=>{M(n);onTick?.()};return <div className="prism-body reference-body"><p className="prism-kicker">BODY / PERFORMANCE</p><h2>Your <em>body.</em></h2><div className="reference-body-tabs">{[['load','Load'],['recovery','Recovery'],['measurements','Measurements']].map(([id,label])=><button key={id} aria-pressed={mode===id} onClick={()=>{Mode(id);onTick?.()}}>{label}</button>)}</div>{mode!=='measurements'&&<section className="glass-panel p-4 rounded-[28px]"><MuscleFigure view={view} selectView={v=>{V(v);onTick?.()}} activity={activity} mode={mode} now={now} muscle={muscle} select={select}><div className="prism-body-map"><svg viewBox="0 0 200 290" role="img" aria-label="Illustrative muscle diagram, not a scan"><g stroke="#aeb5c0" strokeWidth="1.5"><ellipse cx="100" cy="29" rx="23" ry="25" fill="#363b44"/><path d="M80 54L57 72 43 132 36 171 49 175 72 112 70 157 57 218 54 274 79 274 100 199 121 274 146 274 143 218 130 157 128 112 151 175 164 171 157 132 143 72 120 54Z" fill="#272b33"/>{(view!=='back'?[['Chest','M72 77Q100 66 128 77L125 105H75Z'],['Abs','M83 108H117L116 151H84Z'],['Quads','M75 161L98 191 82 233H64Z M125 161L102 191 118 233H136Z'],['Biceps','M54 89L68 92 54 135 44 132Z M146 89L132 92 146 135 156 132Z']]:[['Back','M72 78L100 70 128 78 120 137H80Z'],['Triceps','M54 89L68 92 54 135 44 132Z M146 89L132 92 146 135 156 132Z'],['Glutes','M72 144H128L124 178H76Z'],['Hamstrings','M76 181L97 192 83 233H64Z M124 181L103 192 117 233H136Z']]).concat([['Shoulders','M57 72L73 68 78 88 58 91Z M143 72L127 68 122 88 142 91Z'],['Calves','M63 236H81L76 268H58Z M137 236H119L124 268H142Z']]).map(([n,d])=><path key={n} d={d} fill={muscleColor(activity[n],mode,now)} stroke={muscle===n?'#fff':'#aeb5c0'} strokeWidth={muscle===n?2.8:1.2} onClick={()=>select(n)}/>)}</g></svg></div></MuscleFigure><p className="prism-kicker mt-3">SELECTED: {muscle}</p><div className="prism-muscles">{muscles.map(m=><button className={m===muscle?'btn-accent':'glass-soft'} key={m} aria-pressed={m===muscle} onClick={()=>{select(m);V(["Back","Hamstrings","Glutes","Triceps","Calves"].includes(m)?"back":"front")}}>{m}</button>)}</div><div className="reference-muscle-details"><h3>{muscle}</h3><p>{(selected?.sets||0).toFixed(1)} weighted sets in the last 7 days</p><p>{muscleActivity(history,db,now-604800000)[muscle]?.sets||0} in the previous 7 days</p><p>{(selected?.volume||0).toLocaleString(undefined,{maximumFractionDigits:1})} kg attributed volume · 7 days</p><p>{selected?.last==null?'No recorded training for this muscle':Math.floor((now-selected.last)/3600000)+' hours since last recorded session'}</p></div><small>{mode==='recovery'?'Time since training only: red under 24 h, amber 24–48 h, green 48+ h. This is not a measured recovery or readiness score.':'Weighted completed sets: gray none, green under 6, amber 6–11.5, coral 12+. Secondary muscles count as half a set.'}</small>{mode==='load'&&<div className="reference-muscle-list"><h3>Most worked · last 7 days</h3>{ranked.length?ranked.map(([m,v])=><button key={m} onClick={()=>select(m)}><span>{m}</span><strong>{v.sets.toFixed(1)} sets</strong></button>):<p>No completed workouts in this period.</p>}</div>}</section>}{mode==='measurements'&&<section className="glass-panel p-4 rounded-[24px] mt-3"><h3>Measurement log</h3><p className="text-xs">Profile baseline: {profile.heightCm} cm · {profile.bodyWeightKg} kg</p><form className="rep-measurement-form" onSubmit={e=>{e.preventDefault();let values=Object.fromEntries(Object.entries(draft).filter(([k,v])=>v!==''&&Number(v)>0&&Number.isFinite(Number(v))).map(([k,v])=>[k,Number(v)]));if(!Object.keys(values).length)return;onSave({id:editing?.id??Date.now().toString(),date:editing?.date??key(new Date()),...values});edit(null);D({weight:'',waist:'',chest:'',arm:''})}}>{[['weight','Weight (kg)'],['waist','Waist (cm)'],['chest','Chest (cm)'],['arm','Arm (cm)']].map(([k,l])=><label className="prism-field" key={k}>{l}<input type="number" min=".1" step=".1" value={draft[k]} onChange={e=>D(p=>({...p,[k]:e.target.value}))}/></label>)}<button className="btn-accent prism-wide">{editing?"Update "+editing.date:"Save measurements"}</button>{editing&&<button type="button" className="prism-wide glass-soft" onClick={()=>{edit(null);D({weight:"",waist:"",chest:"",arm:""})}}>Cancel edit</button>}</form>{logs.map(l=><div className="glass-soft p-3 rounded-xl mt-2" key={l.id}><strong>{l.date}</strong><button type="button" className="glass-soft ml-3 px-4 py-3" onClick={e=>{edit(l);D({weight:l.weight??"",waist:l.waist??"",chest:l.chest??"",arm:l.arm??""});e.currentTarget.closest("section")?.querySelector("form input")?.focus()}}>Edit</button><p className="text-xs">{Object.entries(l).filter(([k])=>!['date','id'].includes(k)).map(([k,v])=>k+': '+v+(k==='weight'?' kg':' cm')).join(' · ')}</p></div>)}</section>}</div>}
export function SplitEditor({split,exercises,onSave}){const [draft,D]=useState(()=>JSON.parse(JSON.stringify(split))),[error,E]=useState('');const update=(i,fn)=>D(p=>({...p,days:p.days.map((d,j)=>i===j?fn(d):d)}));const move=(arr,i,n)=>{let a=[...arr];if(i+n>=0&&i+n<a.length)[a[i],a[i+n]]=[a[i+n],a[i]];return a};const id=()=>globalThis.crypto.randomUUID?.()||Math.random().toString(36).slice(2);return <div className="prism-studio"><label>Split name<input className="glass-soft p-3 rounded-xl" value={draft.name} onChange={e=>D(p=>({...p,name:e.target.value}))}/></label>{draft.days.map((day,i)=><details className="glass-soft p-3 rounded-xl" key={day.id}><summary>{i+1}. {day.name} · {day.items.length} exercises</summary><label>Day name<input className="glass-soft p-2" value={day.name} onChange={e=>update(i,d=>({...d,name:e.target.value}))}/></label><div className="prism-line"><button onClick={()=>D(p=>({...p,days:move(p.days,i,-1)}))}>↑</button><button onClick={()=>D(p=>({...p,days:move(p.days,i,1)}))}>↓</button><button disabled={draft.days.length===1} onClick={()=>D(p=>({...p,days:p.days.filter((_,j)=>i!==j)}))}>Remove day</button></div>{day.items.map((item,j)=><div className="glass-panel rounded-xl p-3 mt-2" key={item.id}><strong>{exercises.find(e=>e.id===item.exerciseId)?.name}</strong>{[['sets','Sets'],['repRange','Reps'],['restSec','Rest (sec)']].map(([k,l])=><label key={k}>{l}<input className="glass-soft p-2" type={k==='repRange'?'text':'number'} min="1" value={item[k]} onChange={e=>update(i,d=>({...d,items:d.items.map((x,t)=>t===j?{...x,[k]:k==='repRange'?e.target.value:Number(e.target.value)}:x)}))}/></label>)}<div className="prism-line"><button onClick={()=>update(i,d=>({...d,items:move(d.items,j,-1)}))}>↑</button><button onClick={()=>update(i,d=>({...d,items:move(d.items,j,1)}))}>↓</button><button onClick={()=>update(i,d=>({...d,items:d.items.filter((_,t)=>t!==j)}))}>Remove</button></div></div>)}<label>Add exercise<select value="" onChange={e=>{let ex=exercises.find(x=>x.id===e.target.value);if(ex)update(i,d=>({...d,items:[...d.items,{id:id(),exerciseId:ex.id,sets:ex.defaultSets,repRange:ex.repRange,restSec:ex.restSec}]}))}}><option value="">Choose exercise</option>{exercises.map(e=><option key={e.id} value={e.id}>{e.name}</option>)}</select></label></details>)}<button className="glass-soft prism-wide" disabled={draft.days.length>=7} onClick={()=>D(p=>({...p,days:[...p.days,{id:id(),name:'New day',focus:'Custom',items:[]}]}))}>+ Add training day</button>{error&&<p role="alert">{error}</p>}<button className="btn-accent prism-wide" onClick={()=>{if(!draft.name.trim()||draft.days.some(d=>!d.name.trim()||!d.items.length||d.items.some(x=>!Number.isInteger(x.sets)||x.sets<1||x.sets>20||!x.repRange.trim()||x.restSec<1||x.restSec>1800))){E('Each day needs a name, exercises and valid sets, reps and rest.');return}onSave({...draft,id:'custom',days:draft.days.map(d=>({...d,focus:[...new Set(d.items.map(x=>exercises.find(e=>e.id===x.exerciseId)?.primary).filter(Boolean))].join(' · ')}))})}}>Save custom split</button></div>}

// Original stylized muscle groups, in centimetres above the floor.
function buildFigure(T,group){
 const shape=new T.SphereGeometry(1,40,28);
 function part(name,x,y,z,w,h,d,tilt=0){
  const mesh=new T.Mesh(shape,new T.MeshPhysicalMaterial({roughness:.30,metalness:.04,clearcoat:1,clearcoatRoughness:.18}));
  mesh.name=name; mesh.position.set(x,y,z); mesh.scale.set(w,h,d); mesh.rotation.z=tilt;
  group.add(mesh);
 }
 part('',0,166,0,8,11,9); part('',0,161,3,6.8,6,7);
 part('',0,153,0,5.6,9,6); part('',0,133,0,19,21,10);
 part('',0,114,0,14,19,9); part('',0,96,0,16,12,10);
 for(const s of [-1,1]){
  const add=(name,x,y,z,w,h,d,a=0)=>part(name,x*s,y,z,w,h,d,a*s);
  add('Back',8,148,-4,12,4,5,-.37);
  add('Back',9,131,-6,9,18,5,-.23);add('Back',4,120,-7,4,15,3,-.06);
  add('Chest',9,144,6.8,9.4,3,4.5,.08);add('Back',12,140,-6.4,7.3,8.3,4.4,-.18);
  add('Shoulders',20.3,143,-4,5.5,6.8,5.7,.36);add('Abs',11,119,5,3.8,10,3.1,-.24);
  add('Quads',14.2,73,4.6,4.5,19,5.7,-.07);add('Quads',6.8,62,5.3,4.1,9,4.2,.23);
  add('Hamstrings',13.2,72,-6,4.3,18,4,.04);add('Calves',8.7,32,-4.5,3.6,12,5,.1);
  add('Chest',9,139,7,9,7,5,.1);
  add('Shoulders',21,143,0,7,8,8,.3);
  add('',24,130,0,4.8,15,5,.28);add('',28.5,117,0,4.6,5,5);add('',32.5,96,0,3,5,3);add('',11,12,0,4,6,4);add('Biceps',25,129,3,4.6,11,4,.28);
  add('Triceps',25,129,-3,5,12,4,.28);
  add('',30,109,0,4.5,14,5,.21); add('',33,91,1,3.6,7,4,.13);
  for(let i=0;i<4;i++)add('Abs',4.1,128-i*6.3,8.5,3.9,3.1,2.6);
  add('Glutes',8,94,-6,9,10,7);
  add('',10,73,0,7.5,24,7,.05);add('Quads',10,72,3,8,24,8,.05);
  add('Hamstrings',10,71,-4,7.4,22,6,.05);
  add('',11,49,0,6,7,7); add('',11,28,1,4.2,22,5);
  add('Calves',11,34,-4,5.8,15,5);
  add('',11,6,5,5,5,11);
 }
}
function MuscleFigure({view,activity,mode,now,muscle,select,selectView,children}){
 const host=React.useRef(null),api=React.useRef(null),latest=React.useRef();
 latest.current={activity,mode,now,muscle,select,view};
 const [status,setStatus]=useState('loading');
 React.useEffect(()=>{
  let disposed=false,cleanup=()=>{};
  const fail=()=>{if(!disposed){cleanup();cleanup=()=>{};setStatus("fallback")}};
  import('three').then(T=>{
   if(disposed)return;
   const el=host.current,renderer=new T.WebGLRenderer({alpha:true,antialias:true});
   const canvas=renderer.domElement,scene=new T.Scene(),group=new T.Group();
   const camera=new T.OrthographicCamera(-55,55,94,-94,1,600);
   camera.position.set(0,89,300);
   scene.add(group,new T.HemisphereLight(0xffffff,0xb0bfd4,1.55));
   const key=new T.DirectionalLight(0xfff8ed,2);key.position.set(3,6,5);scene.add(key);
   const rim=new T.DirectionalLight(0xb0dcff,2);rim.position.set(-3,3,-3);scene.add(rim);
   let observer;
   cleanup=()=>{
    observer?.disconnect();api.current=null;
    canvas.removeEventListener('webglcontextlost',fail);
    group.children[0]?.geometry.dispose();
    group.children.forEach(m=>m.material.dispose());
    renderer.dispose();renderer.forceContextLoss();canvas.remove();
   };
   buildFigure(T,group);
   canvas.style.cssText='display:block;width:100%;height:100%;touch-action:pan-y';
   canvas.addEventListener('webglcontextlost',fail);
   el.appendChild(canvas);
   renderer.setPixelRatio(Math.min(2,window.devicePixelRatio||1));
   const draw=()=>renderer.render(scene,camera);
   function paint(){
    const p=latest.current;
    for(const m of group.children){
     m.material.color.set(m.name?muscleColor(p.activity[m.name],p.mode,p.now):'#323945');
     m.material.emissive.set(m.name===p.muscle?'#396a73':'#000000');
    }
    draw();
   }
   function orient(v){group.rotation.y=({front:0,side:Math.PI/2,back:Math.PI})[v];draw()}
   observer=new ResizeObserver(()=>{
    const w=el.clientWidth,h=el.clientHeight;if(!w||!h)return;
    const half=Math.max(94,42*h/w);
    camera.top=half;camera.bottom=-half;camera.right=half*w/h;camera.left=-camera.right;
    camera.updateProjectionMatrix();renderer.setSize(w,h,false);draw();
   });
   observer.observe(el);
   let start;
   canvas.onpointerdown=e=>{
    if(!e.isPrimary)return;
    canvas.setPointerCapture(e.pointerId);
    start={x:e.clientX,y:e.clientY,angle:group.rotation.y};
   };
   canvas.onpointermove=e=>{
    if(!start||!e.isPrimary)return;
    group.rotation.y=start.angle+(e.clientX-start.x)*Math.PI*2/canvas.clientWidth;draw();
   };
   canvas.onpointercancel=()=>{start=null};
   canvas.onpointerup=e=>{
    if(!start||!e.isPrimary)return;
    const tap=Math.hypot(e.clientX-start.x,e.clientY-start.y)<7;start=null;
    if(!tap)return;
    const r=canvas.getBoundingClientRect(),ray=new T.Raycaster();
    ray.setFromCamera({x:2*(e.clientX-r.left)/r.width-1,y:1-2*(e.clientY-r.top)/r.height},camera);
    const name=ray.intersectObjects(group.children,false)[0]?.object.name;
    if(name)latest.current.select(name);
   };
   api.current={paint,orient,zoom:(z,y)=>{camera.zoom=z;camera.position.y=y;camera.updateProjectionMatrix();draw()}};orient(latest.current.view);paint();setStatus('ready');
  }).catch(fail);
  return ()=>{disposed=true;cleanup()};
 },[]);
 React.useEffect(()=>{api.current?.paint()},[activity,mode,muscle]);
 React.useEffect(()=>{api.current?.orient(view)},[view]);
 return <>
  {status==='ready'&&<div className="pro-tabs">{[['Full body',1,89],['Upper body',1.85,126],['Lower body',1.6,51]].map(([n,z,y])=><button key={n} onClick={()=>api.current?.zoom(z,y)}>{n}</button>)}</div>}
  <div ref={host} hidden={status!=='ready'} style={{height:'clamp(330px,49vh,490px)',width:'100%'}} role="img" aria-label="Interactive 3D muscle groups"/>
  {status!=='ready'&&children}
  <small className="block text-center mb-3">{status==='ready'?'Drag to rotate · Tap a muscle · Illustrative 3D model':status==='loading'?'Loading 3D…':'2D view · 3D unavailable on this device'}</small>
  <div className="prism-line">{(status==='ready'?['front','side','back']:['front','back']).map(v=><button type="button" key={v} className="glass-soft" style={{minHeight:44}} onClick={()=>{api.current?.orient(v);selectView(v)}}>{v}</button>)}</div>
 </>;
}
