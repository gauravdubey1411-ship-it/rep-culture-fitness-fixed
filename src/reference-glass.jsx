import {Capacitor} from '@capacitor/core';
import {GlassTabs} from '@/components/liquid-glass/glass-tabs';
import {GlassLayer} from '@/components/liquid-glass/glass-layer';
import {prismOptics} from './prism-optics';
import {LocalNotifications} from '@capacitor/local-notifications';
import React,{useId,useState,useRef} from 'react';
import {SceneImage} from './rep-visuals.jsx';
import {readinessScore,readinessHistory} from './readiness.js';
import {Check,Plus,Minus,Droplets,Footprints,Clock,Play,ChevronsRight} from 'lucide-react';

export function GlassDial({value=0,max=1,label,display,sub}){
 const id=useId().replace(/:/g,'');const fraction=Math.min(1,Math.max(0,Number(value)/Math.max(1,Number(max))||0));const circumference=2*Math.PI*71;
 return <div className="reference-dial" data-prism-static="" role="img" aria-label={label+' '+display+(sub?' '+sub:'')}>
 <svg viewBox="0 0 180 180" aria-hidden="true"><defs><linearGradient id={id} x1="0%" y1="0%" x2="100%" y2="100%"><stop stopColor="#aeaeae"/><stop offset=".46" stopColor="#aeaeae"/><stop offset="1" stopColor="#b5b7bd"/></linearGradient></defs><circle cx="90" cy="90" r="79" fill="none" stroke="currentColor" opacity=".08"/><circle cx="90" cy="90" r="71" fill="none" stroke="currentColor" opacity=".10" strokeWidth="8"/><circle className="reference-dial-progress" cx="90" cy="90" r="71" fill="none" stroke={'url(#'+id+')'} strokeLinecap="round" strokeWidth="8" strokeDasharray={circumference} strokeDashoffset={circumference*(1-fraction)} transform="rotate(-90 90 90)"/></svg>
 <div><small>{label}</small><strong>{display}</strong>{sub&&<span>{sub}</span>}</div></div>
}
export function FocusedSet({history=[],convertWeight,adjustRest,row,exercise,unit,elapsed,onChange,onComplete,onTick,restRemaining,restTotal,onSkipRest}){
 const set=row?.sets?.find(s=>!s.done);if(!set||!exercise)return null;
 const completed=row.sets.filter(s=>s.done).length;
 const previous=history.find(w=>!String(w.id).startsWith("seed_")&&w.exercises?.some(e=>e.exerciseId===row.exerciseId&&e.sets?.some(t=>t.done)))?.exercises?.find(e=>e.exerciseId===row.exerciseId)?.sets?.filter(t=>t.done);
 const prior=previous?.[row.sets.indexOf(set)]||previous?.at(-1);
 const lastWeight=prior&&Number.isFinite(prior.weightKg)?convertWeight(prior.weightKg,unit):null;
 const copyLast=()=>{onChange(row.rowId,set.id,'weightDisplay',String(lastWeight));onChange(row.rowId,set.id,'reps',String(prior.reps));onTick?.()};
 const adjust=(field,delta)=>{const v=Number(set[field])||0;const next=field==='reps'?Math.min(500,Math.max(1,Math.round(v)+delta)):Math.max(0,Math.round((v+delta)*10)/10);onChange(row.rowId,set.id,field,String(next));onTick?.()};
 const clock=n=>Math.floor(n/60)+':'+String(n%60).padStart(2,'0');
 return <section className="reference-focus" aria-label="Current exercise">
 <div className="reference-focus-top"><span>Current exercise</span><span><Clock size={14}/>{elapsed}</span></div>
 {restRemaining>0?<><GlassDial value={restRemaining} max={restTotal} label="REST" display={clock(restRemaining)} sub={'of '+clock(restTotal)}/><div className="hd-rest">{[-15,15].map(n=><button key={n} onClick={()=>{adjustRest(n);onTick?.()}}>{n>0?'+':''}{n}s</button>)}</div><button className="reference-primary" onClick={onSkipRest}>Skip rest</button></>:<>
 <GlassDial value={completed} max={row.sets.length} label="NEXT SET · REPS" display={set.reps||'—'} sub={completed+' of '+row.sets.length+' sets logged'}/>
 <h3>{exercise.name}</h3><p>{row.repRange} reps · {row.restSec}s rest</p>
 <div className="reference-set-steps">{row.sets.map((s,i)=><span key={s.id} className={s.done?'done':s.id===set.id?'current':''}>{s.done?<Check size={13}/>:i+1}</span>)}</div>
 {lastWeight!=null&&prior.reps>0&&<button className="hd-copy" onClick={copyLast}>Use last session · {lastWeight} {unit} × {prior.reps}</button>}
 {exercise.cue&&<details className="hd-cue"><summary>Technique cue</summary>{exercise.cue}</details>}
 <div className="reference-steppers">{[['reps','Reps',1],['weightDisplay',unit,2.5]].map(([field,label,step])=><div key={field} className="reference-stepper"><button aria-label={'Decrease '+label} onClick={()=>adjust(field,-step)}><Minus size={17}/></button><label><input aria-label={label} type="number" inputMode={field==='reps'?'numeric':'decimal'} min={field==='reps'?1:0} max={field==='reps'?500:undefined} step={field==='reps'?1:.5} value={set[field]} onChange={e=>onChange(row.rowId,set.id,field,e.target.value)}/><small>{label}</small></label><button aria-label={'Increase '+label} onClick={()=>adjust(field,step)}><Plus size={17}/></button></div>)}</div>
 <button className="reference-primary" onClick={()=>onComplete(row.rowId,set.id)}><Check size={18}/> Complete set</button></>}
 </section>
}
export function WaterSurface({value,onChange,onTick,goal=2000}){
 const ml=Math.max(0,Number(value)||0),pct=Math.min(100,ml/goal*100);
 const add=n=>{onChange(Math.max(0,ml+n),n);onTick?.()};
 return <section className="reference-water" aria-label="Hydration"><div className="reference-water-hero"><div className="reference-water-fill" style={{height:pct+'%'}}><svg viewBox="0 0 400 42" preserveAspectRatio="none" aria-hidden="true"><path fill="#f1eeee" fillOpacity=".7" d="M0 21 Q50 0 100 21 T200 21 T300 21 T400 21 V42 H0Z"/><path fill="#a6a9b2" fillOpacity=".65" d="M0 28 Q50 44 100 28 T200 28 T300 28 T400 28 V42 H0Z"/></svg></div><div className="reference-water-copy"><span><Droplets size={17}/> Today's hydration</span><strong>{ml.toLocaleString()} <small>ml</small></strong><p>{Math.round(ml/goal*100)}% of {goal.toLocaleString()} ml goal</p></div></div><div className="reference-water-actions"><button aria-label="Remove 250 ml" disabled={ml===0} onClick={()=>add(-250)}><Minus size={16}/></button><button onClick={()=>add(250)}><Plus size={16}/> Glass · 250 ml</button><button onClick={()=>add(500)}><Plus size={16}/> Bottle · 500 ml</button></div></section>
}
export function WeeklyRunArc({runs=[]}){
 const key=d=>[d.getFullYear(),d.getMonth()+1,d.getDate()].join('-');
 const now=new Date();const days=Array.from({length:7},(_,i)=>{const d=new Date(now);d.setDate(now.getDate()-6+i);let metres=0;for(const r of runs){const t=new Date(r.date);if(Number.isFinite(t.getTime())&&key(t)===key(d))metres+=Math.max(0,Number(r.metres)||0)}return {label:d.toLocaleDateString('en-IN',{weekday:'short'}),metres}});
 return <div className="reference-run-week"><div className="reference-run-arc">{days.map((d,i)=><div key={i} style={{transform:'translateY('+((3-i)*(3-i)*3)+'px)'}}><small>{d.label}</small><strong>{(d.metres/1000).toFixed(1)}</strong><small>km</small></div>)}</div><div className="reference-run-total"><Footprints size={17}/><span>Last 7 days</span><strong>{(days.reduce((n,d)=>n+d.metres,0)/1000).toFixed(1)} km</strong></div></div>
}

export function FuelDashboard({goal,onGoal,totals,profile,meals,hydration,waterEntries={},onWater,onTick,onLog,onQuick,quick=[],date}){
 const [selectedDate,pickDate]=useState('');
 const day=selectedDate||date;
 const target=Number(profile.calorieTarget)||0,protein=Number(profile.proteinTarget)||0;
 const fmt=n=>Math.round(Number(n)||0).toLocaleString();
 const days=Object.entries(hydration||{}).filter(([d,v])=>/^\d{4}-\d{2}-\d{2}$/.test(d)&&d<=date&&Number.isFinite(Number(v))).sort(([a],[b])=>b.localeCompare(a)).slice(0,7);
 const max=Math.max(2000,...days.map(([,v])=>Number(v)));
 return <main className="reference-fuel animate-enter">
 <header className="reference-page-title hd-fuel"><small>DAILY NUTRITION</small><h2>Today's fuel</h2><p>{new Date(date+'T12:00:00').toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'long'})}</p></header>
 <section className="reference-pearl reference-fuel-summary"><GlassDial value={totals.calories} max={target} label="KCAL LOGGED" display={fmt(totals.calories)} sub={target?'of '+fmt(target)+' kcal':'No calorie target set'}/>
 <p>{target?fmt(Math.abs(target-totals.calories))+' kcal '+(totals.calories>target?'above target':'remaining'):'Log meals to track your intake.'}</p>
 <div className="reference-macros">{[['Protein',totals.protein,'#a6a6a6',protein],['Carbs',totals.carbs,'#e9b94c',0],['Fat',totals.fat,'#57b7dc',0]].map(([name,val,color,goal])=><div key={name}><span><i style={{background:color}}/>{name}</span><strong>{fmt(val)} g</strong>{goal>0&&<small>of {fmt(goal)} g</small>}</div>)}</div>
 <button className="reference-primary" onClick={onLog}><Plus size={18}/> Log meal / photo</button></section>
 <section className="reference-pearl"><h3>Meals today</h3>{meals.length?meals.map(m=><div className="reference-meal-row" key={m.id}><span><strong>{m.name}</strong><small>{m.time||'Time not recorded'} · {fmt(m.protein)} g protein</small></span><strong>{fmt(m.calories)} <small>kcal</small></strong></div>):<p>No meals logged yet.</p>}</section>
 <section className="reference-pearl"><h3>Quick meals</h3><div className="reference-meal-quick">{quick.map(m=><button key={m.id} onClick={()=>onQuick(m)}><strong>{m.name}</strong><small>{fmt(m.calories)} kcal · {fmt(m.protein)} g protein</small><Plus size={16}/></button>)}</div></section>
 <WaterSurface goal={goal} value={hydration?.[date]||0} onChange={onWater} onTick={onTick}/>
 <section className="reference-pearl">
 <div className="reference-water-log"><h3>Water log</h3><input aria-label="Water log date" type="date" max={date} value={day} onChange={e=>pickDate(e.target.value<=date?e.target.value:'')}/></div>
 <p>{fmt(hydration[day])} ml recorded{selectedDate&&<button type="button" className="ml-3 underline" onClick={()=>pickDate('')}>Today</button>}</p>
 {waterEntries[day]?.length?waterEntries[day].map((entry,i)=><div className="reference-meal-row" key={entry.at+i}><span>{entry.ml<0?'Correction':'Water'}<small>{new Date(entry.at).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})}</small></span><strong>{entry.ml>0?'+':''}{entry.ml} ml</strong></div>):<p>{hydration[day]?'Only a daily total was recorded.':'No entries for this date.'}</p>}
 </section>
 <WaterSettings goal={goal} onGoal={onGoal} onTick={onTick}/><section className="reference-pearl"><h3>Hydration · recent logged days</h3>{days.length?<div className="reference-hydration-history">{days.map(([d,v])=><div key={d}><small>{new Date(d+'T12:00:00').toLocaleDateString('en-IN',{day:'numeric',month:'short'})}</small><span><i style={{width:Math.max(0,Math.min(100,Number(v)/max*100))+'%'}}/></span><strong>{fmt(v)} ml</strong></div>)}</div>:<p>No hydration recorded yet.</p>}<small>Select a date in Water log to see individual entries.</small></section>
 </main>
}

export function DailyHero({name,entry,weekCount,weekGoal,streak,onCheck,onProgress}){
 const score=readinessScore(entry),h=new Date().getHours(),greeting=h<12?'Good morning':h<17?'Good afternoon':'Good evening';
 return <section className="reference-daily-hero"><div className="reference-daily-image hd-sprint" aria-hidden="true"/><div className="reference-daily-overlay"/><div className="reference-daily-content"><small>{new Date().toLocaleDateString('en-IN',{weekday:'long',month:'short',day:'numeric'})}</small><div className="reference-daily-heading"><div><p>{greeting},</p><h2>{String(name||'Athlete').trim().split(/\s+/)[0]}</h2><button className="reference-check-pill" onClick={onCheck}>{score===null?'Check in today':'Update check-in'} <span>›</span></button></div><button data-prism-static="" className="reference-hero-dial" onClick={onCheck} aria-label="Open readiness check-in"><GlassDial value={score??0} max={100} label="READINESS" display={score??'—'} sub={score===null?'Check in':'Self-report'}/></button></div><div className="reference-daily-pills"><button onClick={onCheck}><small>Sleep quality</small><strong>{entry?.sleep?entry.sleep+'/5':'—'}</strong></button><button onClick={onProgress}><small>This week</small><strong>{weekCount}/{weekGoal}</strong></button><button onClick={onProgress}><small>Streak</small><strong>{streak} d</strong></button></div></div></section>
}
export function ReadinessCheck({entry,onSave,onTick}){
 const [draft,setDraft]=useState(()=>entry&&readinessScore(entry)!==null?{...entry}:{sleep:null,energy:null,soreness:null});
 const score=readinessScore(draft);
 return <div className="reference-checkin"><p>Rate how you feel today. The score reflects your own answers, not a medical or sensor measurement.</p>{[['sleep','Sleep quality','Poor','Great'],['energy','Energy','Low','High'],['soreness','Muscle soreness','None','Very sore']].map(([key,label,lo,hi])=><div key={key} className="reference-check-item"><h4>{label}</h4><div className="reference-rating">{[1,2,3,4,5].map(n=><button type="button" key={n} aria-label={label+' '+n+' of 5'} aria-pressed={draft[key]===n} onClick={()=>{setDraft(p=>({...p,[key]:n}));onTick?.()}}>{n}</button>)}</div><div className="reference-rating-ends"><small>{lo}</small><small>{hi}</small></div></div>)}<div className="reference-check-score"><small>Self-reported readiness</small><strong>{score===null?'—':score+'/100'}</strong></div><button className="reference-primary" disabled={score===null} onClick={()=>onSave(draft)}><Check size={18}/> Save check-in</button></div>
}
export function ReadinessTrend({entries,onCheck}){
 const days=readinessHistory(entries),logged=days.filter(d=>d.score!==null),avg=logged.length?Math.round(logged.reduce((s,d)=>s+d.score,0)/logged.length):null;
 return <section className="reference-pearl reference-readiness-trend"><div className="reference-trend-head"><div><small>Average readiness · 7 days</small><h3>{avg??'—'}</h3></div><button onClick={onCheck}>Check in</button></div><div className="reference-trend-bars">{days.map(d=><div key={d.key}><small>{d.score??'—'}</small><div className="reference-trend-track"><i style={{height:d.score===null?'0%':d.score+'%'}}/></div><small>{d.label}</small></div>)}</div><p>{logged.length} of 7 days reported. Based only on sleep quality, energy and soreness check-ins.</p></section>
}

export function SlideStart({onStart,disabled=false,label='Slide to start'}){
 const [offset,setOffset]=useState(0),[drag,setDrag]=useState(false);const pointer=useRef(null);
 const reset=()=>{pointer.current=null;setOffset(0);setDrag(false)};
 return <div className="reference-slide-wrap"><button type="button" className="reference-slide-start" disabled={disabled} data-dragging={drag} aria-label={label+' (or press Enter)'} onClick={e=>{if(e.detail===0&&!disabled)onStart()}} onPointerDown={e=>{if(disabled||!e.isPrimary||e.button!==0)return;const rect=e.currentTarget.getBoundingClientRect();if(e.clientX-rect.left>76)return;pointer.current={id:e.pointerId,x:e.clientX,max:Math.max(1,rect.width-66)};e.currentTarget.setPointerCapture(e.pointerId);setDrag(true)}} onPointerMove={e=>{const p=pointer.current;if(p?.id===e.pointerId)setOffset(Math.max(0,Math.min(p.max,e.clientX-p.x)))}} onPointerUp={e=>{const p=pointer.current;if(p?.id!==e.pointerId)return;const complete=e.clientX-p.x>=p.max*.85;reset();if(complete&&!disabled)onStart()}} onPointerCancel={reset} onLostPointerCapture={reset}><span className="reference-slide-track"><span className="reference-slide-knob" data-glass-host="" data-rep-prism="control" style={{transform:'translateX('+offset+'px)'}}><GlassLayer surface="liquid" material="clear" backdrop=".reference-slide-start" tint={.22} blur={0} swell={false} pull={false} live={false} optics={prismOptics}/><Play size={19} fill="currentColor"/></span></span><span className="reference-slide-label" style={{opacity:drag?.35:1}}>{label}</span><ChevronsRight size={17} style={{marginRight:12}}/></button><button type="button" className="reference-start-alternative" disabled={disabled} onClick={onStart}>Start without sliding</button></div>
}

function WaterSettings({goal,onGoal,onTick}){
 const [draft,setDraft]=useState(String(goal)),[clock,setClock]=useState('10:00');
 const [busy,setBusy]=useState(false),[message,say]=useState(''),[scheduled,setScheduled]=useState('');
 const id=847301;
 const native=Capacitor.isNativePlatform()&&Capacitor.isPluginAvailable('LocalNotifications');
 const pending=async()=>{
  const {notifications}=await LocalNotifications.getPending();
  const item=notifications.find(n=>n.id===id);
  if(!item)return '';
  const time=item.schedule?.on;
  return time?[time.hour,time.minute].map(n=>String(n).padStart(2,'0')).join(':'):'active';
 };
 React.useEffect(()=>{
  if(!native)return;
  let alive=true;
  pending().then(t=>{if(alive){setScheduled(t);if(t&&t!=='active')setClock(t)}}).catch(()=>{if(alive)say('Could not read device reminders.')});
  return ()=>{alive=false};
 },[native]);
 async function change(enable){
  setBusy(true);say('');
  try{
   if(enable){
    const [hour,minute]=clock.split(':').map(Number);
    if(!Number.isInteger(hour)||!Number.isInteger(minute))return say('Choose a reminder time.');
    const permission=await LocalNotifications.requestPermissions();
    if(permission.display!=='granted')return say('Allow notifications in Android settings to schedule a reminder.');
    await LocalNotifications.schedule({notifications:[{id,title:'REP CULTURE',body:'Time for a water break. Log your drink in Fuel.',schedule:{on:{hour,minute},repeats:true}}]});
   }else await LocalNotifications.cancel({notifications:[{id}]});
   const saved=await pending();setScheduled(saved);
   say(Boolean(saved)===enable?(enable?'Daily device reminder scheduled.':'Reminder cancelled.'):'Could not confirm the change on this device.');
   onTick?.();
  }catch{say('Unable to change this reminder. Check notification permissions.')}
  finally{setBusy(false)}
 }
 return <section className="reference-pearl rep-water-settings">
 <h3>Water preferences</h3>
 <form onSubmit={e=>{e.preventDefault();const v=Number(draft);if(Number.isInteger(v)&&v>0){onGoal(v);onTick?.();say('Daily goal saved.')}}}>
 <label>Daily goal (ml)<input type="number" min="1" step="1" required inputMode="numeric" value={draft} onChange={e=>setDraft(e.target.value)}/></label>
 <button className="reference-primary" type="submit">Save goal</button></form>
 {native?<><p>Daily reminder on this device · {scheduled||'Off'}</p>
 <div><label>Local time<input type="time" value={clock} onChange={e=>setClock(e.target.value)}/></label>
 <button className="reference-primary" type="button" disabled={busy||!clock} onClick={()=>change(true)}>{scheduled?'Change time':'Enable'}</button></div>
 {scheduled&&<button type="button" disabled={busy} onClick={()=>change(false)}>Turn off reminder</button>}
 <small>Applies to this phone until turned off. Android may delay delivery.</small></>:<small>Daily reminders require the Android app.</small>}
 <p role="status">{message}</p></section>
}

export function PeriodReview({coach,check,history=[],entries={},hydration={},meals=[],date}){
 const [range,setRange]=useState(7);
 const [inspect,setInspect]=useState(null);
 const end=new Date(date+'T12:00:00');
 const key=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
 const day=i=>{const d=new Date(end);d.setDate(d.getDate()-i);return key(d)};
 const first=day(range-1),prior=day(2*range-1);
 const workouts=history.filter(w=>!String(w.id||'').startsWith('seed_')&&Number.isFinite(Date.parse(w.date))).map(w=>key(new Date(w.date))).filter(d=>d<=date&&d>=prior);
 const count=workouts.filter(d=>d>=first).length,previous=workouts.length-count;
 const days=readinessHistory(entries,range,end);
 const scores=days.map(d=>d.score).filter(v=>v!==null);
 const water=days.map(d=>hydration[d.key]).filter(v=>Number.isFinite(v)&&v>0);
 const kcal=new Map();
 for(const meal of meals)if(meal.date>=first&&meal.date<=date&&Number.isFinite(Number(meal.calories)))kcal.set(meal.date,(kcal.get(meal.date)||0)+Number(meal.calories));
 const average=a=>a.length?Math.round(a.reduce((sum,v)=>sum+v,0)/a.length).toLocaleString():'—';
 const bins=range===7?7:range===30?6:12;
 const buckets=Array.from({length:bins},(_,i)=>{
  const from=days[Math.floor(i*range/bins)].key,to=days[Math.floor((i+1)*range/bins)-1].key;
  return {from,to,n:workouts.filter(d=>d>=from&&d<=to).length};
 });
 const volume=buckets.map(b=>history.reduce((sum,w)=>{
   if(String(w.id||'').startsWith('seed_')||!Number.isFinite(Date.parse(w.date)))return sum;
   const d=key(new Date(w.date));if(d<b.from||d>b.to)return sum;
   return sum+(w.exercises||[]).reduce((acc,e)=>acc+(e.sets||[]).filter(s=>s.done===true).reduce((n,s)=>n+Math.max(0,Number(s.weightKg)||0)*Math.max(0,Number(s.reps)||0),0),0);
 },0));
 const maximum=Math.max(1,...volume);
 const mean=a=>a.length?Math.round(a.reduce((s,v)=>s+v,0)/a.length):null;
 const last=mean(readinessHistory(entries,range*2,end).slice(0,range).map(d=>d.score).filter(v=>v!==null));
 const avg=mean(scores),delta=avg!==null&&last!==null?avg-last:null;
 const activeBucket=buckets[inspect];
 const shortDate=d=>new Date(d+'T12:00:00').toLocaleDateString('en-IN',{day:'numeric',month:'short'});
 const periodText=b=>shortDate(b.from)+(b.from===b.to?'':' – '+shortDate(b.to));
 const label=range===7?'week':range===30?'month':'year';
 return <section className="pearl-report">
 <h2>Your {label}</h2><p>{first} – {date} · {range} days</p>
 <GlassTabs aria-label="Progress period" surface="liquid" size="lg" className="rep-optical-segments" highlightClassName="rep-rest-lens" value={String(range)} options={[{value:'7',label:'Week'},{value:'30',label:'Month'},{value:'365',label:'Year'}]} onValueChange={v=>{setInspect(null);setRange(Number(v))}}/>
 <div className="report-card"><button onClick={check} style={{float:'right'}}>Check in ↗</button><small>Avg readiness</small><h2>{avg??'—'}</h2>
 {delta!==null&&<small>{delta>0?'+':''}{delta} vs previous {label}</small>}
 <div className="rep-histogram" data-empty={!scores.length}>{buckets.map((b,i)=>{
 const n=mean(days.filter(d=>d.key>=b.from&&d.key<=b.to&&d.score!==null).map(d=>d.score));
 return <div key={b.from} className="hd-column"><button type="button" aria-label={periodText(b)+(n===null?' · No check-in':' · Readiness '+n)} aria-pressed={inspect===i} onClick={()=>setInspect(inspect===i?null:i)}><small>{n??''}</small><i hidden={n===null} style={{height:n===null?0:Math.max(2,n*.9)+'px'}}/><small>{range===7?days[i].label.slice(0,1):new Date(b.from+'T12:00:00').toLocaleDateString('en',{[range===30?'day':'month']:range===30?'numeric':'narrow'})}</small></button></div>})}</div>
 {activeBucket?<div className="hd-insight" aria-live="polite"><strong>{periodText(activeBucket)}</strong><span>{activeBucket.n} {activeBucket.n===1?'workout':'workouts'} · {Math.round(volume[inspect]).toLocaleString()} kg lifted</span></div>:<small className="hd-chart-hint">{scores.length?'Tap a date for workouts and volume':'Check in to start your readiness chart'}</small>}</div>
 <div className="report-grid">{[[Footprints,count,'Workouts'],[Droplets,average(water)+' ml','Avg water'],[Clock,scores.length,'Check-ins'],[Plus,average([...kcal.values()])+' kcal','Avg calories']].map(([Icon,v,l])=><div key={l}><Icon/><span><b>{v}</b><small>{l}</small></span></div>)}</div>
 <section className="report-card rc-volume"><small>Training volume · kg × reps</small><h3>{Math.round(volume.reduce((a,b)=>a+b,0)).toLocaleString()} kg</h3>
 {volume.some(v=>v>0)?<div className="rc-bars">{volume.map((v,i)=><div key={i} aria-label={buckets[i].from+' to '+buckets[i].to+' '+Math.round(v)+' kg'}><i style={{height:Math.round(86*v/maximum)+'px'}}/><small>{range===7?days[i].label[0]:new Date(buckets[i].from+'T12:00:00').toLocaleDateString('en',{[range===30?'day':'month']:range===30?'numeric':'narrow'})}</small></div>)}</div>:<p>Complete weighted sets to see your trend.</p>}</section>
 <button className="report-coach" onClick={coach}><b>AI Coach ↗</b><p>{count} workouts this {label}. {previous?'You logged '+previous+' in the previous period.':'Ask about your next workout.'}</p></button>
 <small>Averages use logged days only.</small></section>
}
