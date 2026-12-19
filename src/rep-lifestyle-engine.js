export function budgetPlan(items,budget,slots){
 const cap=Math.floor(Number(budget)*100), n=Number(slots);
 if(!Number.isFinite(cap)||cap<=0||cap>1000000||!Number.isInteger(n)||n<1||n>5)return null;
 const list=items.filter(x=>Number.isFinite(Number(x.price))&&Number(x.price)>0&&Number(x.price)<=budget&&Number.isFinite(x.protein)).map(x=>({...x,p:Math.round(Number(x.price)*100)})).filter(x=>x.p>0);
 let states=new Map([[0,{cost:0,protein:0,items:[]}]]);
 for(let i=0;i<n;i++){const next=new Map();for(const s of states.values())for(const f of list){if(s.items.some(x=>x.id===f.id))continue;const cost=s.cost+f.p;if(cost>cap)continue;const cand={cost,protein:s.protein+f.protein,items:[...s.items,f]};const key=cand.items.map(x=>x.id).sort().join(',');if(!next.has(key))next.set(key,cand)}states=next;if(!states.size)return null;}
 const best=[...states.values()].sort((a,b)=>b.protein-a.protein||a.cost-b.cost)[0];return {...best,cost:best.cost/100};
}
export function rewindStats(history,now=new Date(),days=7){
 const end=+now,start=new Date(now);start.setHours(0,0,0,0);start.setDate(start.getDate()-days+1);
 const rows=(history||[]).filter(x=>{const t=Date.parse(x.date);return Number.isFinite(t)&&t>=+start&&t<=end;});
 return {days,sessions:rows.length,sets:rows.reduce((a,x)=>a+(Number(x.totalSets)||0),0),minutes:rows.reduce((a,x)=>a+(Number(x.durationMin)||0),0),prs:rows.reduce((a,x)=>a+(Number(x.prs)||0),0)};
}
