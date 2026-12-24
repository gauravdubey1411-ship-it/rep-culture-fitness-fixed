import React,{useId} from 'react';
import fallback from './artwork/prism-athlete.svg';
import identity from './artwork/prism-profile.svg';
import equipment from './artwork/prism-equipment.svg';
import fuel from './artwork/prism-fuel.svg';
import split from './artwork/prism-split.svg';
import orb from './artwork/prism-orb.svg';
const artwork=import.meta.glob('./artwork/*.webp',{eager:true,query:'?url',import:'default'});
const prismArt={identity,profile:identity,athlete:fallback,training:equipment,workout:equipment,fuel,nutrition:fuel,split,ai:orb};
export function artFor(key){return prismArt[key]||(['run','walk','cycle','sprint','running','walking','cycling'].includes(key)?artwork['./artwork/'+key+'.webp']:null)||null}
export function SceneImage({scene,className='',allowFallback=false}){const src=artFor(scene)||(allowFallback?fallback:null);return src?<img className={className} src={src} alt="" draggable="false"/>:null}
export function PerformanceRing({value=0,target=1,label,sub,labelValue}){const id=useId().replace(/:/g,''),f=Math.max(0,Math.min(1,Number(value)/Math.max(1,Number(target))));return <svg className="rep-performance-ring" viewBox="0 0 160 160" role="img" aria-label={labelValue+' '+label}><defs><linearGradient id={id} x1="0" y1="0" x2="1" y2="1"><stop stopColor="#fff"/><stop offset=".47" stopColor="#b9bdc3"/><stop offset="1" stopColor="#777b83"/></linearGradient></defs><circle cx="80" cy="80" r="67" fill="none" stroke="#b7d6c11c" strokeWidth="12"/><circle cx="80" cy="80" r="67" fill="none" stroke={'url(#'+id+')'} strokeWidth="12" strokeDasharray={2*Math.PI*67} strokeDashoffset={2*Math.PI*67*(1-f)} strokeLinecap="round" transform="rotate(-90 80 80)"/><text x="80" y="78" fill="#f7faf5" fontSize="28" fontWeight="750" textAnchor="middle">{labelValue}</text><text x="80" y="96" fill="#c4cebf" fontSize="10" textAnchor="middle">{label}</text><text x="80" y="111" fill="#d5d2d1" fontSize="9" textAnchor="middle">{sub}</text></svg>}
export function AthleteHero({profile,weekCount,streak,onProgress}){const target=Math.max(1,Number(profile.trainingDaysPerWeek)||4),name=String(profile.name||'Athlete').trim().split(/\s+/)[0];const h=new Date().getHours();return <section className="rep-athlete-hero glass-panel"><div className="rep-hero-top"><p className="prism-kicker">YOUR PERFORMANCE / {new Date().toLocaleDateString('en-IN',{weekday:'short',day:'numeric',month:'short'})}</p><h2>Good {h<12?'morning':h<17?'afternoon':'evening'}, <span>{name}.</span></h2><p>Small actions. Real progress.</p></div><div className="rep-hero-balance"><PerformanceRing value={weekCount} target={target} label="WORKOUTS" labelValue={weekCount+'/'+target} sub="THIS WEEK"/><div className="rep-hero-stats"><p><small>Training streak</small><strong>{streak} <span>days</span></strong></p><p><small>Current plan</small><strong>{target} <span>days/week</span></strong></p><button type="button" className="glass-soft" onClick={onProgress}>View progress ↗</button></div></div></section>}
export function AthleteProfileHero({profile,history,runs=[],onBody}){
 const sessions=history.filter(w=>!String(w.id).startsWith('seed_'));
 const week=new Date();week.setHours(0,0,0,0);week.setDate(week.getDate()-(week.getDay()+6)%7);
 const count=sessions.filter(w=>Date.parse(w.date)>=week.getTime()&&Date.parse(w.date)<=Date.now()).length;
 const target=Number(profile.trainingDaysPerWeek)||0;
 const bmi=profile.heightCm>0&&profile.bodyWeightKg>0?(profile.bodyWeightKg/(profile.heightCm/100)**2).toFixed(1):'—';
 return <section className="rep-profile-hero rc-athlete">
 <div className="rc-cover" aria-hidden="true"/>
 <div className="rc-person"><span>{String(profile.name||'A').trim().charAt(0).toUpperCase()}</span><button onClick={()=>document.getElementById('edit-athlete')?.scrollIntoView({block:'center'})}>Edit profile ↗</button></div>
 <h2>{profile.name||'Athlete'}</h2>
 <div className="rc-trio"><div><b>{sessions.length}</b>Workouts</div><div><b>{(runs.reduce((s,r)=>s+(Number(r.metres)||0),0)/1000).toFixed(1)}</b>Distance km</div><div><b>{runs.length}</b>Activities</div></div>
 <div className="rc-goal"><b>{profile.goal||'Weekly training'}</b><p>{count} workouts this week {target?'· goal '+target:''}</p>{target>0&&<progress max={target} value={count}/>}</div>
 <button className="rc-metrics" onClick={onBody}>Body metrics ↗<small>{profile.bodyWeightKg||'—'} kg · {profile.heightCm||'—'} cm · BMI {bmi}</small></button></section>
}