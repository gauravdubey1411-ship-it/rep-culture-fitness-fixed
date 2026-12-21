import React,{useId} from 'react';
import {Check,Plus,Minus,Droplets,Footprints,Clock} from 'lucide-react';

export function GlassDial({value=0,max=1,label,display,sub}){
 const id=useId().replace(/:/g,'');const fraction=Math.min(1,Math.max(0,Number(value)/Math.max(1,Number(max))||0));const circumference=2*Math.PI*71;
 return <div className="reference-dial" role="img" aria-label={label+' '+display+(sub?' '+sub:'')}>
 <svg viewBox="0 0 180 180" aria-hidden="true"><defs><linearGradient id={id} x1="0%" y1="0%" x2="100%" y2="100%"><stop stopColor="#f5ca62"/><stop offset=".46" stopColor="#89d49d"/><stop offset="1" stopColor="#46b9b7"/></linearGradient></defs><circle cx="90" cy="90" r="79" fill="none" stroke="currentColor" opacity=".08"/><circle cx="90" cy="90" r="71" fill="none" stroke="currentColor" opacity=".10" strokeWidth="8"/><circle className="reference-dial-progress" cx="90" cy="90" r="71" fill="none" stroke={'url(#'+id+')'} strokeLinecap="round" strokeWidth="8" strokeDasharray={circumference} strokeDashoffset={circumference*(1-fraction)} transform="rotate(-90 90 90)"/></svg>
 <div><small>{label}</small><strong>{display}</strong>{sub&&<span>{sub}</span>}</div></div>
}
export function FocusedSet({row,exercise,unit,elapsed,onChange,onComplete,onTick,restRemaining,restTotal,onSkipRest}){
 const set=row?.sets?.find(s=>!s.done);if(!set||!exercise)return null;
 const completed=row.sets.filter(s=>s.done).length;
 const adjust=(field,delta)=>{const v=Number(set[field])||0;const next=field==='reps'?Math.min(500,Math.max(1,Math.round(v)+delta)):Math.max(0,Math.round((v+delta)*10)/10);onChange(row.rowId,set.id,field,String(next));onTick?.()};
 const clock=n=>Math.floor(n/60)+':'+String(n%60).padStart(2,'0');
 return <section className="reference-focus" aria-label="Current exercise">
 <div className="reference-focus-top"><span>Current exercise</span><span><Clock size={14}/>{elapsed}</span></div>
 {restRemaining>0?<><GlassDial value={restRemaining} max={restTotal} label="REST" display={clock(restRemaining)} sub={'of '+clock(restTotal)}/><button className="reference-primary" onClick={onSkipRest}>Skip rest</button></>:<>
 <GlassDial value={completed} max={row.sets.length} label="NEXT SET · REPS" display={set.reps||'—'} sub={completed+' of '+row.sets.length+' sets logged'}/>
 <h3>{exercise.name}</h3><p>{row.repRange} reps · {row.restSec}s rest</p>
 <div className="reference-set-steps">{row.sets.map((s,i)=><span key={s.id} className={s.done?'done':s.id===set.id?'current':''}>{s.done?<Check size={13}/>:i+1}</span>)}</div>
 <div className="reference-steppers">{[['reps','Reps',1],['weightDisplay',unit,2.5]].map(([field,label,step])=><div key={field} className="reference-stepper"><button aria-label={'Decrease '+label} onClick={()=>adjust(field,-step)}><Minus size={17}/></button><label><input aria-label={label} type="number" inputMode={field==='reps'?'numeric':'decimal'} min={field==='reps'?1:0} max={field==='reps'?500:undefined} step={field==='reps'?1:.5} value={set[field]} onChange={e=>onChange(row.rowId,set.id,field,e.target.value)}/><small>{label}</small></label><button aria-label={'Increase '+label} onClick={()=>adjust(field,step)}><Plus size={17}/></button></div>)}</div>
 <button className="reference-primary" onClick={()=>onComplete(row.rowId,set.id)}><Check size={18}/> Complete set</button></>}
 </section>
}
export function WaterSurface({value,onChange,onTick}){
 const ml=Math.max(0,Number(value)||0),goal=2000,pct=Math.min(100,ml/goal*100);
 const add=n=>{onChange(Math.max(0,ml+n));onTick?.()};
 return <section className="reference-water" aria-label="Hydration"><div className="reference-water-hero"><div className="reference-water-fill" style={{height:pct+'%'}}><svg viewBox="0 0 400 42" preserveAspectRatio="none" aria-hidden="true"><path fill="#70d8f5" fillOpacity=".7" d="M0 21 Q50 0 100 21 T200 21 T300 21 T400 21 V42 H0Z"/><path fill="#2498cf" fillOpacity=".65" d="M0 28 Q50 44 100 28 T200 28 T300 28 T400 28 V42 H0Z"/></svg></div><div className="reference-water-copy"><span><Droplets size={17}/> Today's hydration</span><strong>{ml.toLocaleString()} <small>ml</small></strong><p>{Math.round(ml/goal*100)}% of {goal.toLocaleString()} ml reference</p></div></div><div className="reference-water-actions"><button aria-label="Remove 250 ml" disabled={ml===0} onClick={()=>add(-250)}><Minus size={16}/></button><button onClick={()=>add(250)}><Plus size={16}/> Glass · 250 ml</button><button onClick={()=>add(500)}><Plus size={16}/> Bottle · 500 ml</button></div></section>
}
export function WeeklyRunArc({runs=[]}){
 const key=d=>[d.getFullYear(),d.getMonth()+1,d.getDate()].join('-');
 const now=new Date();const days=Array.from({length:7},(_,i)=>{const d=new Date(now);d.setDate(now.getDate()-6+i);let metres=0;for(const r of runs){const t=new Date(r.date);if(Number.isFinite(t.getTime())&&key(t)===key(d))metres+=Math.max(0,Number(r.metres)||0)}return {label:d.toLocaleDateString('en-IN',{weekday:'short'}),metres}});
 return <div className="reference-run-week"><div className="reference-run-arc">{days.map((d,i)=><div key={i} style={{transform:'translateY('+((3-i)*(3-i)*3)+'px)'}}><small>{d.label}</small><strong>{(d.metres/1000).toFixed(1)}</strong><small>km</small></div>)}</div><div className="reference-run-total"><Footprints size={17}/><span>Last 7 days</span><strong>{(days.reduce((n,d)=>n+d.metres,0)/1000).toFixed(1)} km</strong></div></div>
}

export function FuelDashboard({totals,profile,meals,hydration,onWater,onTick,onLog,onQuick,quick=[],date}){
 const target=Number(profile.calorieTarget)||0,protein=Number(profile.proteinTarget)||0;
 const fmt=n=>Math.round(Number(n)||0).toLocaleString();
 const days=Object.entries(hydration||{}).filter(([d,v])=>/^\d{4}-\d{2}-\d{2}$/.test(d)&&d<=date&&Number.isFinite(Number(v))).sort(([a],[b])=>b.localeCompare(a)).slice(0,7);
 const max=Math.max(2000,...days.map(([,v])=>Number(v)));
 return <main className="reference-fuel animate-enter">
 <header className="reference-page-title"><small>DAILY NUTRITION</small><h2>Today's fuel</h2><p>{new Date(date+'T12:00:00').toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'long'})}</p></header>
 <section className="reference-pearl reference-fuel-summary"><GlassDial value={totals.calories} max={target} label="KCAL LOGGED" display={fmt(totals.calories)} sub={target?'of '+fmt(target)+' kcal':'No calorie target set'}/>
 <p>{target?fmt(Math.abs(target-totals.calories))+' kcal '+(totals.calories>target?'above target':'remaining'):'Log meals to track your intake.'}</p>
 <div className="reference-macros">{[['Protein',totals.protein,'#69bb89',protein],['Carbs',totals.carbs,'#e9b94c',0],['Fat',totals.fat,'#57b7dc',0]].map(([name,val,color,goal])=><div key={name}><span><i style={{background:color}}/>{name}</span><strong>{fmt(val)} g</strong>{goal>0&&<small>of {fmt(goal)} g</small>}</div>)}</div>
 <button className="reference-primary" onClick={onLog}><Plus size={18}/> Log meal / photo</button></section>
 <section className="reference-pearl"><h3>Meals today</h3>{meals.length?meals.map(m=><div className="reference-meal-row" key={m.id}><span><strong>{m.name}</strong><small>{m.time||'Time not recorded'} · {fmt(m.protein)} g protein</small></span><strong>{fmt(m.calories)} <small>kcal</small></strong></div>):<p>No meals logged yet.</p>}</section>
 <section className="reference-pearl"><h3>Quick meals</h3><div className="reference-meal-quick">{quick.map(m=><button key={m.id} onClick={()=>onQuick(m)}><strong>{m.name}</strong><small>{fmt(m.calories)} kcal · {fmt(m.protein)} g protein</small><Plus size={16}/></button>)}</div></section>
 <WaterSurface value={hydration?.[date]||0} onChange={onWater} onTick={onTick}/>
 <section className="reference-pearl"><h3>Hydration · recent logged days</h3>{days.length?<div className="reference-hydration-history">{days.map(([d,v])=><div key={d}><small>{new Date(d+'T12:00:00').toLocaleDateString('en-IN',{day:'numeric',month:'short'})}</small><span><i style={{width:Math.max(0,Math.min(100,Number(v)/max*100))+'%'}}/></span><strong>{fmt(v)} ml</strong></div>)}</div>:<p>No hydration recorded yet.</p>}<small>Daily totals only; individual beverage history is not recorded.</small></section>
 </main>
}
