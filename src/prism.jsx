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

// Bundled sculpted human mesh, loaded only on BodyLab.
function MuscleFigure({view,activity,mode,now,muscle,select,selectView,children}){
 const host=React.useRef(null),api=React.useRef(null),latest=React.useRef();
 const [status,setStatus]=useState('loading'),[regionLabel,setRegionLabel]=useState('');
 latest.current={activity,mode,now,muscle,select,view};
 React.useEffect(()=>{
  let disposed=false,cleanup=()=>{};
  const fail=()=>{if(!disposed){cleanup();cleanup=()=>{};setStatus('fallback')}};
  Promise.all([import('three'),import('./rep-human-mesh.js')]).then(async ([T,{buildHuman}])=>{
   if(disposed)return;
   const group=new T.Group(),human=await buildHuman(T,group);
   if(disposed){human.dispose();return}
   cleanup=()=>human.dispose();
   const el=host.current,renderer=new T.WebGLRenderer({alpha:true,antialias:true});
   const canvas=renderer.domElement,scene=new T.Scene(),camera=new T.OrthographicCamera(-65,65,94,-94,1,600);
   camera.position.set(0,89,300);
   scene.background=new T.Color(0x171a20);
   renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;
   scene.add(group,new T.HemisphereLight(0xfff5eb,0x777c87,1.15));
   const key=new T.DirectionalLight(0xfff8ef,2.1);key.position.set(3,6,5);scene.add(key);
   const fill=new T.DirectionalLight(0xdde4f1,1.05);fill.position.set(-4,2,4);scene.add(fill);
   const rim=new T.DirectionalLight(0xe5e9f2,2.1);rim.position.set(-3,3,-3);scene.add(rim);
   let observer,selectedRegion=null;
   cleanup=()=>{
    observer?.disconnect();api.current=null;
    canvas.removeEventListener('webglcontextlost',fail);
    canvas.onpointerdown=canvas.onpointermove=canvas.onpointerup=canvas.onpointercancel=null;
    human.dispose();renderer.dispose();renderer.forceContextLoss();canvas.remove();
   };
   canvas.style.cssText='display:block;width:100%;height:100%;touch-action:none';
   canvas.addEventListener('webglcontextlost',fail);
   el.appendChild(canvas);
   renderer.setPixelRatio(Math.min(2,window.devicePixelRatio||1));
   const draw=()=>renderer.render(scene,camera);
   function paint(){
    const p=latest.current;
    if(selectedRegion&&selectedRegion.group!==p.muscle){selectedRegion=null;setRegionLabel('')}
    for(const m of human.regions){
     const r=m.userData.region,v=p.activity[r.group];
     const hasData=p.mode==='recovery'?v?.last!=null:(v?.sets||0)>0;
     const active=r.group===p.muscle&&(!selectedRegion||r.id===selectedRegion.id);
     m.material.color.set(hasData?muscleColor(v,p.mode,p.now):'#b6c3d3');
     m.material.opacity=active?.34:hasData?.22:0;
     m.material.emissive.set(active?'#99b5d3':'#000000');
     m.material.emissiveIntensity=active?.045:0;
    }
    draw();
   }
   function orient(v){group.rotation.y=({front:0,side:Math.PI/2,back:Math.PI})[v]??0;draw()}
   function zoom(z,y=camera.position.y){camera.zoom=Math.max(.8,Math.min(3,z));camera.position.y=y;camera.updateProjectionMatrix();draw()}
   observer=new ResizeObserver(()=>{
    const w=el.clientWidth,h=el.clientHeight;if(!w||!h)return;
    const half=Math.max(94,68*h/w);camera.top=half;camera.bottom=-half;camera.right=half*w/h;camera.left=-camera.right;
    camera.updateProjectionMatrix();renderer.setSize(w,h,false);draw();
   });
   observer.observe(el);
   const points=new Map();let start=null,pinch=null;
   const distance=()=>{const [a,b]=[...points.values()];return Math.hypot(a.x-b.x,a.y-b.y)};
   canvas.onpointerdown=e=>{
    canvas.setPointerCapture(e.pointerId);points.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(points.size===1)start={x:e.clientX,y:e.clientY,angle:group.rotation.y};
    if(points.size===2){start=null;pinch={distance:Math.max(1,distance()),zoom:camera.zoom}}
   };
   canvas.onpointermove=e=>{
    if(!points.has(e.pointerId))return;points.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(pinch&&points.size===2){zoom(pinch.zoom*distance()/pinch.distance);return}
    if(start&&points.size===1){group.rotation.y=start.angle+(e.clientX-start.x)*Math.PI*2/Math.max(1,canvas.clientWidth);draw()}
   };
   canvas.onpointercancel=e=>{points.delete(e.pointerId);start=null;pinch=null};
   canvas.onpointerup=e=>{
    if(!points.has(e.pointerId))return;
    const tap=start&&points.size===1&&Math.hypot(e.clientX-start.x,e.clientY-start.y)<7;
    points.delete(e.pointerId);start=null;pinch=null;if(!tap)return;
    const rect=canvas.getBoundingClientRect(),ray=new T.Raycaster();
    if(!rect.width||!rect.height)return;
    scene.updateMatrixWorld(true);camera.updateMatrixWorld(true);
    ray.setFromCamera({x:2*(e.clientX-rect.left)/rect.width-1,y:1-2*(e.clientY-rect.top)/rect.height},camera);
    const surface=ray.intersectObjects(human.occluders,false)[0],hit=ray.intersectObjects(human.regions,false)[0];
    if(!hit||surface&&hit.distance>surface.distance+1.6)return;
    selectedRegion=hit.object.userData.region;setRegionLabel(selectedRegion.label);
    latest.current.select(selectedRegion.group);
    if(selectedRegion.group===latest.current.muscle)paint();
   };
   api.current={paint,orient,zoom};orient(latest.current.view);paint();setStatus('ready');
  }).catch(fail);
  return ()=>{disposed=true;cleanup()};
 },[]);
 React.useEffect(()=>{api.current?.paint()},[activity,mode,muscle]);
 React.useEffect(()=>{api.current?.orient(view)},[view]);
 return <>
  {status==='ready'&&<div className="pro-tabs" style={{display:'flex',gap:8,justifyContent:'space-between'}}>{[['Full body',1,89],['Upper body',1.65,126],['Lower body',1.6,51]].map(([n,z,y])=><button type="button" key={n} onClick={()=>api.current?.zoom(z,y)}>{n}</button>)}</div>}
  <div ref={host} hidden={status!=='ready'} style={{height:'clamp(330px,49vh,490px)',width:'100%',borderRadius:24,overflow:'hidden'}} role="img" aria-label="Interactive sculpted human muscle model"/>
  {status!=='ready'&&children}
  <small className="block text-center mb-3">{status==='ready'?'Drag to rotate · Pinch to zoom · Tap a muscle':status==='loading'?'Loading 3D…':'2D view · Human 3D unavailable'}</small>
  {status==='ready'&&regionLabel&&<small className="block text-center">Selected region: {regionLabel} · Training data grouped by muscle</small>}
  <div className="prism-line">{(status==='ready'?['front','side','back']:['front','back']).map(v=><button type="button" key={v} className="glass-soft" style={{minHeight:44}} onClick={()=>{api.current?.orient(v);selectView(v)}}>{v}</button>)}</div>
 </>;
}
