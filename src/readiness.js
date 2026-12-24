// Self-reported readiness index, not medical advice or a sensor measurement.
export function readinessScore(entry){
 if(!entry||!['sleep','energy','soreness'].every(k=>Number.isInteger(entry[k])&&entry[k]>=1&&entry[k]<=5))return null;
 return Math.round(((entry.sleep-1)*.35+(entry.energy-1)*.4+(5-entry.soreness)*.25)*25);
}
export function readinessHistory(entries={},days=7,now=new Date()){
 return Array.from({length:days},(_,i)=>{const d=new Date(now);d.setDate(d.getDate()-days+i+1);const key=[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');return {key,label:d.toLocaleDateString('en-IN',{weekday:'short'}),score:readinessScore(entries?.[key])}});
}
