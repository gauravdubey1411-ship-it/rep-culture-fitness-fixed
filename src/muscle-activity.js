// Summarize only completed workout history, not scheduled sets or biometric recovery.
export function muscleActivity(history=[],db={},now=Date.now()){
 const result={};const windowStart=now-7*86400000;
 for(const workout of history){
  const time=Date.parse(workout.date);if(!Number.isFinite(time)||time>now||String(workout.id||'').startsWith('seed_'))continue;
  for(const exercise of workout.exercises||[]){
   const ex=db[exercise.exerciseId];if(!ex)continue;
   const sets=(exercise.sets||[]).filter(s=>s.done===true);if(!sets.length)continue;
   const muscles=new Map([[ex.primary,1]]);for(const m of ex.secondary||[])if(!muscles.has(m))muscles.set(m,.5);
   for(const [m,factor] of muscles){if(!m)continue;const v=result[m]||(result[m]={sets:0,volume:0,last:null});v.last=Math.max(v.last??0,time);if(time>=windowStart){v.sets+=sets.length*factor;v.volume+=sets.reduce((n,s)=>n+Math.max(0,Number(s.weightKg)||0)*Math.max(0,Number(s.reps)||0),0)*factor}}
  }
 }
 return result;
}
export function muscleColor(v,mode,now=Date.now()){
 if(mode==='recovery'){if(v?.last==null)return '#5d6571';const h=(now-v.last)/3600000;return h<24?'#e17c75':h<48?'#e7bb64':'#68c9a1'}
 const n=v?.sets||0;return n>=12?'#f08b70':n>=6?'#eab66b':n>0?'#9cc9a6':'#5d6571';
}
