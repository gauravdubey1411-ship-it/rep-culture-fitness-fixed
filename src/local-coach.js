// Deterministic, offline advice: uses actual records, never claims to be an LLM.
export function progressionAdvice(state,db){
 const day=state.split?.days?.[state.activeDayIndex]||state.split?.days?.[0];const history=state.history||[];
 if(!history.length)return 'Log your first workout to get exercise-specific progression advice. Start with a manageable weight and leave 2–3 reps in reserve.';
 const candidates=[];
 for(const item of day?.items||[]){const ex=db[item.exerciseId];if(!ex)continue;const past=history.find(h=>h.exercises?.some(e=>e.exerciseId===item.exerciseId&&e.sets?.some(s=>s.done)));const sets=past?.exercises?.filter(e=>e.exerciseId===item.exerciseId).flatMap(e=>e.sets.filter(s=>s.done))||[];const top=Number(String(item.repRange).match(/\d+/g)?.at(-1));if(!sets.length||!top)continue;
 const complete=sets.length>=item.sets;const sameLoad=sets.every(s=>s.weightKg===sets[0].weightKg);
 const ready=complete&&sameLoad&&sets.every(s=>s.reps>=top&&Number.parseInt(s.rir,10)>=2);
 candidates.push(ex.name+': '+(ready?(sets[0].weightKg>0?'Last logged sets reached the rep target with reserve. Consider the smallest available load increase, if technique remains controlled.':'Last sets reached the rep target with reserve. Consider a harder variation or controlled tempo.'):'Keep your current manageable load and build toward the top of your rep range with good technique.'));
 if(candidates.length>=3)break;
 }
 return candidates.length?candidates.join('\n\n'):'No previous completed sets match your upcoming session. Use a comfortable load and log each set before increasing it.';
}
export function recoveryAdvice(state,now=Date.now()){
 const sleep=Number(state.profile?.sleepHours);const last=state.history?.[0];const lastTime=Date.parse(last?.date);const hours=Number.isFinite(lastTime)?Math.max(0,(now-lastTime)/3600000):null;
 const lines=[];if(sleep>0&&sleep<7)lines.push('Your saved sleep preference is '+sleep+' hours. Prioritize sleep and consider reducing intensity if you feel tired.');else if(sleep>=7)lines.push('Your saved sleep preference is '+sleep+' hours. Actual recovery still depends on how you feel.');
 if(hours!==null&&hours<24)lines.push('Your last logged session was '+Math.floor(hours)+' hours ago. If the same muscles are still fatigued, allow more recovery.');else if(hours!==null)lines.push('Your last logged session was '+Math.floor(hours/24)+' day(s) ago. Check soreness and energy before training.');else lines.push('No completed workout is logged yet, so recovery cannot be assessed from training history.');
 lines.push('Do not train through sharp pain or unusual symptoms. Rest or seek medical advice when needed.');return lines.join('\n\n');
}
export function dailyTip(state,db){const day=state.split?.days?.[state.activeDayIndex]||state.split?.days?.[0];if(!day?.items?.length)return {title:'Review your equipment',body:'Your next session has no compatible exercises. Update your equipment or choose a different training day.'};const first=db[day.items[0].exerciseId];if(!state.history?.length)return {title:'Build your baseline',body:'Start '+day.name+' with a comfortable load. Log every set, so future tips can use your real performance.'};return {title:'Make today count',body:day.name+' is next. '+(first?.cue?first.name+': '+first.cue:'Use controlled reps and good technique.')};}
