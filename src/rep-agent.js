import {translateCommand} from './rep-intelligence.js';
// REP Core: deterministic, conservative command extraction. Never invent quantities.
const norm=s=>String(s||'').toLowerCase().replace(/[’']/g,'').replace(/(\d)[-–](?=[a-z])/g,'$1 ').replace(/\b(one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)\b/g,m=>String(['one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve'].indexOf(m)+1)).trim();
const num='(\\d+(?:\\.\\d+)?)';
const amount=(m)=>Number(m?.[1]);
export function parseCommand(input){
 const q=norm(translateCommand(input)).replace(/^(?:hey rep[, ]+|rep[, ]+)/,'');
 let m;
 // Reject ambiguous compound entries or negative quantities rather than silently logging the first positive number.
 if(/(?:^|\s)-\s*\d/.test(q))return null;
 if(/^(?:log|my) soreness(?: is)? (\d)\s*(?:\/\s*4)?[.!]?$/.test(q))return {type:'soreness',value:Number(q.match(/\d/)[0])};
 if(/^(?:log|my) energy(?: is)? (\d)\s*(?:\/\s*5)?[.!]?$/.test(q))return {type:'energy',value:Number(q.match(/\d/)[0])};
 if(/^(?:show|check)(?: my)? recovery[.!]?$/.test(q))return {type:'recovery'};
 if(/^(?:show|check)(?: my)? progress[.!]?$/.test(q))return {type:'progress'};
 if(/^(?:open|show)(?: my)? (?:calendar|nutrition|history|workout|profile|camera)[.!]?$/.test(q))return {type:'navigate',destination:q.match(/(calendar|nutrition|history|workout|profile|camera)/)[1]};
 if(/^(?:confirm|save)(?: this| my| the)? meal[.!]?$/.test(q))return {type:'confirmMeal'};
 if(/^(?:cancel|discard)(?: this| my| the)? meal[.!]?$/.test(q))return {type:'cancelMeal'};
 if (/^(?:start|begin)(?: my| todays| today)? workout[.!]?$/i.test(q))return {type:'start'};
 if (/^(?:finish|end|complete)(?: my| todays)? workout[.!]?$/i.test(q))return {type:'finish'};
 if (/^undo(?: my| the)? last (?:set|entry|log)[.!]?$/.test(q))return {type:'undo'};
 if (/^(?:stop|cancel)(?: my| the)? (?:rest )?timer[.!]?$/.test(q))return {type:'stopTimer'};
 if((m=q.match(new RegExp('^(?:start|set)(?: a| my| the)?(?: rest)?(?: timer(?: for)?)? '+num+'\\s*(seconds?|secs?|minutes?|mins?)(?: rest)?(?: timer)?[.!]?$'))))return {type:'timer',seconds:amount(m)*(m[2].startsWith('m')?60:1)};
 if((m=q.match(new RegExp('^(?:my (?:body )?weight(?: today)? is|i weigh|log(?: my)? (?:body )?weight(?: of)?) '+num+'\\s*(kg|kgs|kilograms?|lb|lbs|pounds?)[.!]?$'))))return {type:'weight',kg:amount(m)*(m[2].startsWith('l')||m[2].startsWith('p')?0.45359237:1)};
 if((m=q.match(new RegExp('^(?:i (?:drank|had)|log|add) '+num+'\\s*(ml|milliliters?|l|liters?|litres?) (?:of )?water[.!]?$'))))return {type:'water',ml:amount(m)*(m[2].startsWith('m')?1:1000)};
 if((m=q.match(new RegExp('^(?:i slept(?: for)?|log(?: my)? sleep(?: of)?) '+num+'\\s*(?:hours?|hrs?)[.!]?$'))))return {type:'sleep',hours:amount(m)};
 if((m=q.match(new RegExp('^(?:my )?(waist|chest|arms?|biceps)(?: (?:is|are|measure))? '+num+'\\s*(cm|centimeters?|inches?|in)[.!]?$'))))return {type:'measurement',field:/arm|biceps/.test(m[1])?'arm':m[1],cm:Number(m[2])*(m[3].startsWith('in')?2.54:1)};
 if((m=q.match(/^(?:i ate|i had|log(?: my)? meal(?: of)?|add(?: my)? meal(?: of)?) (.+?)[.!]?$/)))return {type:'meal',description:m[1]};
 if(/^(?:how much|show|what is|whats|check)(?: my)? (?:protein|calories|nutrition)(?: today| remaining| left)?[?!]?$/.test(q))return {type:'nutrition'};
 if(/^(?:what am i training today|show todays workout|what is my workout today)[?!]?$/.test(q))return {type:'today'};
 if(/^(?:i (?:did|completed|finished)|log|done|next set|second set|third set|first set|same weight|[0-9]+ reps)/.test(q)&&/\breps?\b/.test(q)&&!/\?/.test(q)){
  if((q.match(/\b\d+\s*reps?\b/g)||[]).length!==1||(q.match(/\b\d+(?:\.\d+)?\s*(?:kg|kgs|kilograms?|lb|lbs|pounds?)\b/g)||[]).length>1)return null;
  const reps=q.match(/\b(\d+)\s*reps?\b/), sets=q.match(/\b(\d+)\s*sets?\b/), weight=q.match(/\b(\d+(?:\.\d+)?)\s*(kg|kgs|kilograms?|lb|lbs|pounds?)\b/);
  let exercise=q.replace(/^(?:i (?:did|completed|finished)|log|done|next set|second set|third set|first set|same weight)\s*/,'').split(/\d/)[0].replace(/\b(?:at|with|for|of|on|same weight|set)\b/g,'').replace(/[,.:]/g,'').trim();
  return {type:'set',exercise,reps:amount(reps),count:sets?amount(sets):1,kg:weight?amount(weight)*(weight[2].startsWith('l')||weight[2].startsWith('p') ? 0.45359237 : 1):null,same:/same weight/.test(q)};
 }
 return null;
}
export function resolveRow(rows,exercise,library,lastRowId){
 const key=s=>norm(s).replace(/[^a-z0-9 ]/g,'').replace(/\b(?:db|bb)\b/g,m=>m==='db'?'dumbbell':'barbell').replace(/\s+/g,' ').trim();
 const open=rows.filter(r=>r.sets.some(s=>!s.done));
 if(!exercise){const prior=open.find(r=>r.rowId===lastRowId);return prior|| (open.length===1?open[0]:null)}
 const q=key(exercise);if(!q)return null;const exact=open.filter(r=>key(library[r.exerciseId]?.name)===q);
 if(exact.length===1)return exact[0];
 const hits=open.filter(r=>key(library[r.exerciseId]?.name).includes(q));
 return hits.length===1?hits[0]:null;
}
export function validNumber(n,min,max,whole=false){return Number.isFinite(n)&&n>=min&&n<=max&&(!whole||Number.isInteger(n))}
export function localInsights(state,day){
 const p=state.profile||{}, meals=(state.meals||[]).filter(m=>m.date===day);
 const sum=k=>meals.reduce((a,m)=>a+(Number(m[k])||0),0);
 const sleep=state.recoveryLogs?.[day]?.sleepHours;
 const result=[];
 if(Number(p.age)>=18&&Number(p.proteinTarget)>0)result.push('Protein today: '+Math.round(sum('protein'))+' / '+p.proteinTarget+' g (logged meals only).');
 if(Number(p.age)>=18&&Number(p.calorieTarget)>0)result.push('Calories logged: '+Math.round(sum('calories'))+' kcal.');
 if(Number.isFinite(sleep))result.push('Sleep logged: '+sleep+' hours. '+(sleep<7?'Consider a lighter session if fatigued.':'Check how you feel before training.'));
 const days=(state.history||[]).filter(h=>{let t=Date.parse(h.date);return Number.isFinite(t)&&t<=Date.now()&&Date.now()-t<7*86400000});
 result.push(days.length+' workouts in the past seven days.');
 return result;
}

// Limited food estimates based on generic reference portions, never silently assume missing portions.
// Weight-based items require a preparation label where it materially changes the value.
export function estimateVoiceMeal(description){
 const foods=[
  {re:/^(\d+(?:\.\d+)?) (?:whole )?eggs?$/,factor:1,macros:[72,6.3,.4,4.8]},
  {re:/^(\d+(?:\.\d+)?) bananas?$/,factor:1,macros:[105,1.3,27,.4]},
  {re:/^(\d+(?:\.\d+)?)\s*(?:g|grams?) (?:of )?cooked (?:white )?rice$/,factor:100,macros:[130,2.7,28.2,.3]},
  {re:/^(\d+(?:\.\d+)?)\s*(?:ml|milliliters?) (?:of )?whole milk$/,factor:100,macros:[61,3.2,4.8,3.3]},
  {re:/^(\d+(?:\.\d+)?)\s*(?:g|grams?) (?:of )?plain cooked chicken breast$/,factor:100,macros:[165,31,0,3.6]},
 ];
 const total=[0,0,0,0],parts=norm(description).split(/\s*(?:,|\band\b)\s*/).filter(Boolean);
 if(!parts.length||parts.length>12)return null;
 for(const part of parts){
  const food=foods.find(x=>x.re.test(part));if(!food)return null;
  const qty=Number(part.match(food.re)[1])/food.factor;if(!validNumber(qty,.01,50))return null;
  food.macros.forEach((v,i)=>total[i]+=v*qty);
 }
 if(total[0]>10000)return null;
 return {name:description,calories:Math.round(total[0]),protein:Math.round(total[1]*10)/10,carbs:Math.round(total[2]*10)/10,fat:Math.round(total[3]*10)/10,note:'Generic portion estimate; excludes added cooking oil and other ingredients.'};
}
