import {dateKey} from './reliability.js';
export const COACH_STYLES=['Professional','Friendly','Scientist','Minimalist','Gym Bro','Strict'];
export const DEFAULT_COACH={style:'Professional',memory:true,spoken:false,language:'en-IN'};
const finite=(v,min,max)=>v!==null&&v!==''&&v!==undefined&&Number.isFinite(Number(v))&&Number(v)>=min&&Number(v)<=max;
const rounded=(n,d=1)=>Math.round(n*10**d)/10**d;
const datesAgo=(now,days)=>{const d=new Date(now);d.setDate(d.getDate()-days);return dateKey(d)};
export function translateCommand(text){
 let q=String(text||'').trim().replace(/[०-९]/g,c=>String('०१२३४५६७८९'.indexOf(c))).replace(/[౦-౯]/g,c=>String('౦౧౨౩౪౫౬౭౮౯'.indexOf(c))).replace(/[।]$/,'').toLowerCase();
 const direct=[[/^(?:वर्कआउट शुरू करो|workout shuru karo|workout start karo|వ్యాయామం మొదలు పెట్టు|వర్కౌట్ ప్రారంభించు|workout start chey)[.!]?$/,'start workout'],[/^(?:वर्कआउट खत्म करो|workout khatam karo|workout finish karo|వర్కౌట్ పూర్తి చేయి|workout finish chey)[.!]?$/,'finish workout'],[/^(?:मील सेव करो|meal save karo|మీల్ సేవ్ చేయి|meal save chey)[.!]?$/,'confirm meal'],[/^(?:टाइमर बंद करो|timer band karo|టైమర్ ఆపు|timer aapu)[.!]?$/,'stop timer']];
 for(const [re,out] of direct)if(re.test(q))return out;
 let m;
 if((m=q.match(/^(?:मेरा वजन|mera (?:weight|vajan)|నా బరువు|naa weight)\s+(\d+(?:\.\d+)?)\s*(?:kg|किलो|किलोग्राम|కిలోలు|కిలోగ్రాములు)(?: है| hai| ఉంది)?[.!]?$/)))return 'my weight is '+m[1]+' kg';
 if((m=q.match(/^(?:मैंने|maine|నేను|nenu)\s+(\d+(?:\.\d+)?)\s*(ml|एमएल|మి\.లీ|l|लीटर|లీటర్లు)\s*(?:पानी पिया|pani piya|నీళ్లు తాగాను|water taganu)[.!]?$/)))return 'I drank '+m[1]+' '+(/^(l|लीटर|లీటర్లు)$/.test(m[2])?'l':'ml')+' water';
 if((m=q.match(/^(?:मैंने|maine|నేను|nenu)\s+(\d+(?:\.\d+)?)\s*(?:घंटे|ghante|hours|గంటలు)\s*(?:नींद ली|soya|सोया|నిద్రపోయాను|nidra poyanu)[.!]?$/)))return 'I slept '+m[1]+' hours';
 if((m=q.match(/^(\d+)\s*(seconds?|सेकंड|సెకన్లు|minutes?|मिनट|నిమిషాలు)\s*(?:का टाइमर लगाओ|ka timer lagao|టైమర్ పెట్టు|timer pettu)[.!]?$/)))return 'start '+m[1]+' '+(/^(minutes?|मिनट|నిమిషాలు)$/.test(m[2])?'minutes':'seconds')+' timer';
 return q;
}
export function recoverySnapshot(state,day,now=new Date(day+'T12:00:00')){
 const entry=state.recoveryLogs?.[day]||{}, sleep=finite(entry.sleepHours,0,24)?Number(entry.sleepHours):null;
 const soreness=finite(entry.soreness,0,4)?Number(entry.soreness):null,energy=finite(entry.energy,1,5)?Number(entry.energy):null;
 const sessions=(state.history||[]).filter(h=>{const d=dateKey(h.date);return d>=datesAgo(now,6)&&d<=day});
 const trainedToday=sessions.some(h=>dateKey(h.date)===day);
 let guidance='Log sleep, soreness and energy for a more useful check-in.';
 if(sleep!==null||soreness!==null||energy!==null){
 const shortSleep=sleep!==null&&sleep<(Number(state.profile?.age)<18?8:7);
 guidance=(shortSleep||soreness>=3||(energy!==null&&energy<=2))?'Consider reducing training effort or taking a rest day if fatigued. Stop if you have concerning pain.':'If you feel well, follow your planned session; warm up and adjust based on how you feel.';
 }
 return {sleep,soreness,energy,sessions:sessions.length,sets:sessions.reduce((n,h)=>n+(Number(h.totalSets)||0),0),trainedToday,guidance};
}
export function strengthTrend(history,exerciseId){
 const points=[];
 for(const h of history||[]){const ex=h.exercises?.find(e=>e.exerciseId===exerciseId);const vals=(ex?.sets||[]).filter(s=>s.done!==false&&finite(s.weightKg,.01,1000)&&finite(s.reps,1,12)).map(s=>Number(s.weightKg)*(s.reps===1?1:1+Number(s.reps)/30));const day=dateKey(h.date);if(day&&vals.length)points.push({day,value:Math.max(...vals)})}
 const unique=[...new Map(points.sort((a,b)=>a.day.localeCompare(b.day)||a.value-b.value).map(p=>[p.day,p])).values()];
 if(unique.length<3)return {samples:unique.length,message:'Log at least three distinct days of loaded sets (1–12 reps) for a trend.'};
 const last=unique.at(-1),first=unique.at(-3),delta=rounded((last.value-first.value)/first.value*100);
 return {samples:unique.length,latest:rounded(last.value),delta,message:Math.abs(delta)<2?'Recent estimates are broadly stable. Check technique, recovery and rep quality before changing the plan.':delta>0?'Recent estimated strength is trending upward. Progress only when technique and effort are consistent.':'Recent estimated strength is lower. Check fatigue, technique and comparable set conditions.'};
}
export function weightTrend(logs){
 const map=new Map();for(const l of [...(logs||[])].reverse())if(/^\d{4}-\d{2}-\d{2}$/.test(l.date)&&finite(l.weight,15,500))map.set(l.date,Number(l.weight));
 const p=[...map].sort((a,b)=>a[0].localeCompare(b[0]));if(p.length<4)return {samples:p.length,message:'Log at least four weight measurements on different days.'};
 const last=p.at(-1),first=p[0],span=(Date.parse(last[0])-Date.parse(first[0]))/86400000;
 if(span<14)return {samples:p.length,message:'Collect at least 14 days of measurements before interpreting a trend.'};
 const n=p.length,x=p.map(v=>(Date.parse(v[0])-Date.parse(first[0]))/86400000),y=p.map(v=>v[1]),mx=x.reduce((a,b)=>a+b,0)/n,my=y.reduce((a,b)=>a+b,0)/n;
 const slope=x.reduce((a,v,i)=>a+(v-mx)*(y[i]-my),0)/x.reduce((a,v)=>a+(v-mx)**2,0);
 return {samples:n,latest:last[1],weekly:rounded(slope*7,2),message:'Historical trend only; daily weight fluctuates and future progress is not guaranteed.'};
}
export function previewSchedule(state,day,days=7){
 const plan=state.calendarPlan||{},split=state.split?.days||[],out=[];if(!split.length)return out;
 const max=Math.min(6,Math.max(1,Number(state.profile?.trainingDaysPerWeek)||3));let next=(state.activeDayIndex||0)%split.length,used=Array.from({length:days},(_,i)=>{const d=new Date(day+'T12:00:00');d.setDate(d.getDate()+i);const k=dateKey(d);return plan[k]?.kind==='workout'||state.history?.some(h=>dateKey(h.date)===k)?1:0}).reduce((a,b)=>a+b,0);
 for(let i=0;i<days;i++){const d=new Date(day+'T12:00:00');d.setDate(d.getDate()+i);const key=dateKey(d);if(plan[key]||state.history?.some(h=>dateKey(h.date)===key)){const idx=split.findIndex(x=>x.id===plan[key]?.dayId);if(idx>=0)next=(idx+1)%split.length;continue;}
 const rec=i===0?recoverySnapshot(state,key):null;const rest=used>=max||(i===0&&rec?.trainedToday)||(i===0&&(rec?.soreness>=3||(rec?.energy!==null&&rec?.energy<=2)||(rec?.sleep!==null&&rec?.sleep<(Number(state.profile?.age)<18?8:7))))||(max<=3&&i%2===1);
 if(rest){out.push({date:key,entry:{kind:'rest'}});continue}
 let attempts=0;while(attempts<split.length&&!split[next]?.items?.length){next=(next+1)%split.length;attempts++}
 if(attempts===split.length){out.push({date:key,entry:{kind:'rest'}});continue}
 const s=split[next];out.push({date:key,entry:{kind:'workout',dayId:s.id,name:s.name}});used++;next=(next+1)%split.length;
 }
 return out;
}
export function applySchedule(state,preview){const calendarPlan={...state.calendarPlan};for(const x of preview||[])if(!calendarPlan[x.date]&&!state.history?.some(h=>dateKey(h.date)===x.date)&&(x.entry.kind==='rest'||state.split?.days?.some(d=>d.id===x.entry.dayId&&d.items?.length)))calendarPlan[x.date]=x.entry;return calendarPlan;}
export function digitalTwin(state,day,exerciseId){const recovery=recoverySnapshot(state,day);return {recovery,strength:strengthTrend(state.history,exerciseId),weight:weightTrend(state.bodyLogs),hydration:Number(state.hydration?.[day])||0,mealCount:(state.meals||[]).filter(m=>m.date===day).length};}
export function isSafetyQuestion(q){return /\b(chest pain|faint(?:ing|ed)?|can't breathe|cannot breathe|severe pain|dizz(?:y|iness)|sharp pain|injur(?:y|ed)|overdose)\b/i.test(q)}
export function duplicateAction(previous,text,now=Date.now()){return !!previous&&previous.text===String(text).trim().toLowerCase()&&now-previous.at>=0&&now-previous.at<2500}
export function localQuestion(q){return /\b(volume|split|balance|protein|calories?|macros?|meal|packed|swaps?|machine|crunch|overload|progress|weight|recovery|sleep|soreness|training|workout)\b/i.test(q)}
