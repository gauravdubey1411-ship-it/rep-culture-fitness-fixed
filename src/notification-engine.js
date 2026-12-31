export const CATEGORIES={workout:'Workout reminders',pr:'Personal records',weekly:'Weekly recap',goal:'Goal milestones',recovery:'Recovery',nutrition:'Nutrition',live:'Live activities',social:'Social & challenges',ai:'REP AI insights',update:'App updates'};
export const AVAILABLE=['workout','pr','weekly','nutrition'];
export const DEFAULTS={categories:{workout:false,pr:true,weekly:true,nutrition:false},frequency:'smart',workoutTime:'18:00',nutritionTime:'19:00',quiet:true,quietStart:'22:00',quietEnd:'08:00'};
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
export function deriveInbox({now=new Date(),history=[],calendar={},protein,proteinTarget,mealCount=0,settings,existing=[],active=false}){
 const p=prefs(settings),today=dayKey(now),next=[];
 const add=(key,category,title,body,route)=>next.push({key,category,title,body,route,createdAt:+now,read:false});
 const completed=history.some(w=>{const d=new Date(w.date);return Number.isFinite(+d)&&dayKey(d)===today});
 const elapsed=t=>Number.isFinite(minutes(t))&&now.getHours()*60+now.getMinutes()>=minutes(t);
 if(p.categories.pr)for(const w of history){const d=new Date(w.date);if(w.id&&Number.isFinite(+d)&&dayKey(d)===today&&w.prs>0)add('pr:'+w.id,'pr','A new personal record.',w.prs+' new personal record'+(w.prs===1?'':'s')+' in your logged workout.','progress')}
 if(p.frequency!=='essential'&&!isQuiet(now,p)){
  const discretionary=existing.some(x=>['workout','nutrition','weekly'].includes(x.category)&&dayKey(new Date(x.createdAt))===today);
  const allow=p.frequency==='all'||!discretionary;
  if(allow){
   const start=new Date(now);start.setHours(0,0,0,0);start.setDate(start.getDate()-((start.getDay()+6)%7));
   const previous=new Date(start);previous.setDate(previous.getDate()-7);
   const count=history.filter(w=>+new Date(w.date)>=+previous&&+new Date(w.date)<+start).length;
   if(p.categories.weekly&&count>0&&now.getDay()===1)add('weekly:'+dayKey(previous),'weekly','Your week in numbers.',count+' logged workout'+(count===1?'':'s')+' last week.','progress');
   else if(p.categories.workout&&!active&&!completed&&calendar[today]?.kind==='workout'&&elapsed(p.workoutTime))add('workout:'+today,'workout','Your scheduled workout is ready.','View your planned training session.','workout');
   else if(p.categories.nutrition&&mealCount>0&&Number.isFinite(protein)&&Number.isFinite(proteinTarget)&&proteinTarget>protein&&elapsed(p.nutritionTime))add('nutrition:'+today,'nutrition','Fuel your progress.',Math.ceil(proteinTarget-protein)+'g protein remaining in your logged goal.','fuel');
  }
 }
 const known=new Set(existing.map(x=>x.key));return [...next.filter(x=>!known.has(x.key)),...existing].slice(0,200);
}
