export const CATEGORIES={workout:'Workout reminders',pr:'Personal records',weekly:'Weekly recap',goal:'Goal milestones',recovery:'Recovery',nutrition:'Nutrition',live:'Live activities',social:'Social & challenges',ai:'REP AI insights',update:'App updates'};
export const AVAILABLE=['workout','pr','weekly','nutrition','goal','recovery','ai','update'];
export const DEFAULTS={categories:{workout:false,pr:true,weekly:true,nutrition:false,goal:true,recovery:false,ai:false,update:true},frequency:'smart',workoutTime:'18:00',nutritionTime:'19:00',quiet:true,quietStart:'22:00',quietEnd:'08:00'};
export const dayKey=(d=new Date())=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
export function prefs(raw={}){return {...DEFAULTS,...raw,categories:{...DEFAULTS.categories,...raw?.categories}}}
const minutes=s=>{if(!/^([01]\d|2[0-3]):[0-5]\d$/.test(s||''))return NaN;const [h,m]=s.split(':').map(Number);return h*60+m};
export function isQuiet(d,p){if(!p.quiet)return false;const s=minutes(p.quietStart),e=minutes(p.quietEnd),m=d.getHours()*60+d.getMinutes();if(!Number.isFinite(s)||!Number.isFinite(e))return true;return s===e|| (s<e?m>=s&&m<e:m>=s||m<e)}
export function plannedReminder({now=new Date(),calendar={},history=[],settings,active=false}){
 const p=prefs(settings);if(!p.categories.workout||active||p.frequency==='essential')return null;
 const time=minutes(p.workoutTime);if(!Number.isFinite(time))return null;
 const d=new Date(now);d.setHours(0,0,0,0);
 const today=dayKey(d);
 if(calendar[today]?.kind!=='workout'||history.some(w=>{const dt=new Date(w.date);return Number.isFinite(+dt)&&dayKey(dt)===today}))return null;
 d.setHours(Math.floor(time/60),time%60,0,0);
 if(+d<=+now||isQuiet(d,p))return null;
 return {key:'workout:'+today,at:+d,category:'workout',title:'Your scheduled workout is ready.',body:'Open REP CULTURE to view your session.',route:'workout'};
}
export function deriveInbox({now=new Date(),history=[],calendar={},protein,proteinTarget,mealCount=0,calories,calorieTarget,water,waterGoal,profile={},bodyLogs=[],releaseBuild,settings,existing=[],active=false}){
 const p=prefs(settings),today=dayKey(now),next=[];
 const add=(key,category,title,body,route)=>next.push({key,category,title,body,route,createdAt:+now,read:false});
 const completed=history.some(w=>{const d=new Date(w.date);return Number.isFinite(+d)&&dayKey(d)===today});
 const elapsed=t=>Number.isFinite(minutes(t))&&now.getHours()*60+now.getMinutes()>=minutes(t);
 if(p.categories.pr)for(const w of history){const d=new Date(w.date);if(w.id&&Number.isFinite(+d)&&dayKey(d)===today&&w.prs>0)add('pr:'+w.id,'pr','A new personal record.',w.prs+' new personal record'+(w.prs===1?'':'s')+' in your logged workout.','progress')}
 if(p.categories.goal){
 const days=[...new Set(history.map(w=>new Date(w.date)).filter(d=>Number.isFinite(+d)).map(dayKey))].sort();
 if(days.includes(today)){for(const goal of [5,10,25,50,100,250,500])if(history.length===goal)add('goal:workouts:'+goal,'goal','Training milestone.',goal+' workouts logged.','progress');let streak=0;const cursor=new Date(now);while(days.includes(dayKey(cursor))){streak++;cursor.setDate(cursor.getDate()-1)}if([3,7,14,30,60,100].includes(streak))add('goal:streak:'+streak,'goal','Consistency milestone.',streak+' consecutive training days logged.','progress');}
 const target=Number(profile.targetBodyWeightKg);const logs=bodyLogs.filter(l=>Number.isFinite(Number(l.weight))&&Number(l.weight)>0&&Number.isFinite(+new Date(l.date))).sort((a,b)=>+new Date(a.date)-+new Date(b.date));const last=logs.at(-1),prior=logs.at(-2);if(target>0&&last&&prior&&dayKey(new Date(last.date))===today&&((Number(prior.weight)<target&&Number(last.weight)>=target)||(Number(prior.weight)>target&&Number(last.weight)<=target)))add('goal:weight:'+target,'goal','Weight target reached.','Your recorded weight reached your '+target+' kg target.','progress');
 }
 if(p.categories.update&&Number.isSafeInteger(releaseBuild)&&releaseBuild>0)add('update:'+releaseBuild,'update','A new REP CULTURE build is available.','Build '+releaseBuild+' is ready. Open REP CULTURE to review the update.','update');
 if(p.frequency!=='essential'&&!isQuiet(now,p)){
  const discretionary=existing.some(x=>['workout','nutrition','weekly','recovery','ai'].includes(x.category)&&dayKey(new Date(x.createdAt))===today);
  const allow=p.frequency==='all'||!discretionary;
  if(allow){
   const start=new Date(now);start.setHours(0,0,0,0);start.setDate(start.getDate()-((start.getDay()+6)%7));
   const previous=new Date(start);previous.setDate(previous.getDate()-7);
   const count=history.filter(w=>+new Date(w.date)>=+previous&&+new Date(w.date)<+start).length;
   if(p.categories.weekly&&count>0&&now.getDay()===1)add('weekly:'+dayKey(previous),'weekly','Your week in numbers.',count+' logged workout'+(count===1?'':'s')+' last week.','progress');
   else if(p.categories.workout&&!active&&!completed&&calendar[today]?.kind==='workout'&&elapsed(p.workoutTime))add('workout:'+today,'workout','Your scheduled workout is ready.','View your planned training session.','workout');
   else if(p.categories.recovery&&calendar[today]?.kind==='rest'&&elapsed(p.workoutTime))add('recovery:'+today,'recovery','Your planned rest day.','Check your energy and soreness; take time to recover.','body');
   else if(p.categories.nutrition&&mealCount>0&&elapsed(p.nutritionTime)){const gaps=[];if(Number.isFinite(protein)&&Number.isFinite(proteinTarget)&&proteinTarget>protein)gaps.push(Math.ceil(proteinTarget-protein)+'g protein');if(Number.isFinite(calories)&&Number.isFinite(calorieTarget)&&calorieTarget>calories)gaps.push(Math.ceil(calorieTarget-calories)+' kcal');if(Number.isFinite(water)&&Number.isFinite(waterGoal)&&waterGoal>water)gaps.push(Math.ceil(waterGoal-water)+' mL water');if(gaps.length)add('nutrition:'+today,'nutrition','Fuel your progress.',gaps.join(' · ')+' remaining in your logged goals.','fuel')}
   else if(p.categories.ai&&completed&&elapsed(p.workoutTime))add('ai:'+today,'ai','Review your training.', 'Your session is logged. Review your performance before deciding on your next load.','coach');
  }
 }
 const known=new Set(existing.map(x=>x.key));return [...next.filter(x=>!known.has(x.key)),...existing].slice(0,200);
}

export const DISCRETIONARY=['workout','nutrition','weekly','recovery','ai'];
export function scheduledNotifications({now=new Date(),calendar={},history=[],settings,existing=[],active=false,horizon=14}={}){
 const p=prefs(settings),out=[];if(p.frequency==='essential')return out;
 const seen=new Set(existing.map(n=>n.key));const completed=new Set(history.map(w=>new Date(w.date)).filter(d=>Number.isFinite(+d)).map(dayKey));
 for(let i=0;i<Math.min(14,Math.max(0,horizon));i++){
  const d=new Date(now);d.setDate(d.getDate()+i);d.setHours(0,0,0,0);const day=dayKey(d),candidates=[];
  const add=(category,time,title,body,route,key=category+':'+day)=>{const m=minutes(time);if(!Number.isFinite(m)||seen.has(key))return;const at=new Date(d);at.setHours(Math.floor(m/60),m%60,0,0);if(+at<=+now||isQuiet(at,p))return;candidates.push({key,category,title,body,route,at:+at})};
  if(p.categories.workout&&calendar[day]?.kind==='workout'&&!completed.has(day)&&!(i===0&&active))add('workout',p.workoutTime,'Your scheduled workout is ready.','Open REP CULTURE to view your planned session.','workout');
  if(p.categories.recovery&&calendar[day]?.kind==='rest')add('recovery',p.workoutTime,'Your planned rest day.','Check your energy and soreness before training again.','body');
  if(p.categories.weekly&&d.getDay()===1){const prior=new Date(d);prior.setDate(prior.getDate()-7);if(history.some(w=>+new Date(w.date)>=+prior&&+new Date(w.date)<+d))add('weekly','09:00','Review your training week.','Open your progress dashboard for your logged performance.','progress','weekly:'+dayKey(prior))}
  if(p.categories.nutrition)add('nutrition',p.nutritionTime,'Check your nutrition goals.','Review your logged meals, protein and hydration.','fuel');
  if(p.frequency==='smart'){if(existing.some(n=>DISCRETIONARY.includes(n.category)&&dayKey(new Date(n.createdAt))===day))continue;out.push(...candidates.slice(0,1))}else out.push(...candidates);
 }
 return out;
}
