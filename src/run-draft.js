const modes=new Set(['Outdoor run','Walking','Sprint','Marathon','Treadmill','Cycling']);
export function validateRunDraft(raw,now=Date.now()){
 if(!raw||!modes.has(raw.mode)||!Number.isFinite(raw.savedAt)||now-raw.savedAt>7*86400000||raw.savedAt>now+60000||!Number.isFinite(raw.elapsed)||raw.elapsed<0||raw.elapsed>7*86400||!Number.isFinite(raw.metres)||raw.metres<0||!Array.isArray(raw.points)||raw.points.length>50000)return null;
 if(!raw.points.every(p=>p&&[p.lat,p.lon,p.t,p.accuracy].every(Number.isFinite)&&Math.abs(p.lat)<=90&&Math.abs(p.lon)<=180&&p.accuracy>=0&&p.accuracy<=35))return null;
 return {saveId:typeof raw.saveId==='string'?raw.saveId:null,mode:raw.mode,elapsed:raw.elapsed,metres:raw.metres,points:raw.points,nativeSegment:validNativeSegment(raw.nativeSegment,raw.points.length)?raw.nativeSegment:null,target:typeof raw.target==='string'?raw.target:'',paceGoal:typeof raw.paceGoal==='string'?raw.paceGoal:'',durationGoal:typeof raw.durationGoal==='string'?raw.durationGoal:'',gaps:Number.isInteger(raw.gaps)&&raw.gaps>=0?raw.gaps:0};
}
export function readRunDraft(key){try{return key?validateRunDraft(JSON.parse(localStorage.getItem(key)||'null')):null}catch{return null}}
export function writeRunDraft(key,value){if(!key)return true;try{localStorage.setItem(key,JSON.stringify({...value,savedAt:Date.now()}));return true}catch{return false}}
export function clearRunDraft(key){try{if(key)localStorage.removeItem(key)}catch{}}
export function formatPace(metres,seconds){if(!(metres>0)||!Number.isFinite(seconds)||seconds<0)return '—';const t=Math.round(seconds/(metres/1000));return Math.floor(t/60)+':'+String(t%60).padStart(2,'0')}
export function marathonProgress(metres){return Math.max(0,Math.min(100,Number(metres||0)/42195*100))}

function validNativeSegment(s,count){return !!s&&typeof s.token==='string'&&/^[a-fA-F0-9-]{36}$/.test(s.token)&&Number.isInteger(s.baseCount)&&s.baseCount>=0&&s.baseCount<=count&&[s.baseMetres,s.baseGaps,s.baseElapsed,s.started].every(v=>Number.isFinite(v)&&v>=0)}
