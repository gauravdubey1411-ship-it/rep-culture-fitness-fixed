export function distanceMetres(a,b){
 const rad=x=>x*Math.PI/180, dLat=rad(b.lat-a.lat),dLon=rad(b.lon-a.lon);
 const h=Math.sin(dLat/2)**2+Math.cos(rad(a.lat))*Math.cos(rad(b.lat))*Math.sin(dLon/2)**2;
 return 6371000*2*Math.asin(Math.sqrt(Math.min(1,Math.max(0,h))));
}
export const GAP_MS=15000;
export function assessFix(previous,fix,now=Date.now(),lastSignal=0,sport='Outdoor run'){
 if(!fix||![fix.lat,fix.lon,fix.t,fix.accuracy].every(Number.isFinite)||Math.abs(fix.lat)>90||Math.abs(fix.lon)>180||fix.accuracy<0||fix.accuracy>35||now-fix.t>GAP_MS||fix.t>now+3000)return {kind:'weak'};
 if(lastSignal&&fix.t<=lastSignal)return {kind:'reject'};
 if(!previous||!lastSignal||fix.t-lastSignal>GAP_MS)return {kind:'anchor',distance:0,point:{...fix,segmentStart:true}};
 const dt=(fix.t-previous.t)/1000,d=distanceMetres(previous,fix);
 const speedLimit=({Cycling:30,Walking:4,Sprint:15,Sprinting:15,Marathon:10})[sport]??12;
 if(dt<=0||d/dt>speedLimit)return {kind:'reject'};
 if(d<Math.max(sport==='Walking'&&fix.accuracy<=10?2.5:4,fix.accuracy*.35))return {kind:'still'};
 return {kind:'move',distance:d,point:{...fix,segmentStart:false}};
}
export function splitRoute(points){
 const segments=[];for(const p of points){if(!segments.length||p.segmentStart)segments.push([]);segments.at(-1).push(p)}return segments;
}

/** Remove all points inside either endpoint privacy radius, breaking the trace at gaps. */
export function privateRoute(points,startRadius=500,finishRadius=500){
 if(!Array.isArray(points)||points.length<2)return [];
 const first=points[0],last=points.at(-1),result=[];
 let gap=true;
 for(const p of points){
  if(distanceMetres(first,p)<startRadius||distanceMetres(last,p)<finishRadius){gap=true;continue;}
  result.push({...p,segmentStart:gap||!!p.segmentStart});gap=false;
 }
 return splitRoute(result).filter(s=>s.length>1).flat();
}

/** Rebuild one recording segment from the native journal, without double counting JS fixes. */
export function replayNativeSegment(points,segment,raw,mode){
 if(!segment||!Array.isArray(raw)||!raw.length)return null;
 const fixes=raw.filter(p=>p&&Number.isFinite(p.t)&&p.t>=segment.started-1000).sort((a,b)=>a.t-b.t);
 if(!fixes.length)return null;
 const live=points.slice(segment.baseCount);
 const times=new Set(fixes.map(p=>p.t));
 // Never replace valid WebView data if the journal failed to cover it.
 if(live.some(p=>!times.has(p.t)))return null;
 const result=points.slice(0,segment.baseCount);
 let previous=null,lastSignal=0,metres=segment.baseMetres,gaps=segment.baseGaps,elapsed=segment.baseElapsed;
 for(const p of fixes){
   const fix={...p,elapsed:segment.baseElapsed+Math.max(0,(p.t-segment.started)/1000)};
   const decision=assessFix(previous,fix,p.t,lastSignal,mode);
   if(decision.kind==='weak'||decision.kind==='reject')continue;
   if(previous&&decision.kind==='anchor')gaps++;
   lastSignal=p.t;elapsed=Math.max(elapsed,fix.elapsed);
   if(decision.kind==='still')continue;
   previous=decision.point;metres+=decision.distance;result.push(previous);
 }
 return result.length>segment.baseCount?{points:result,metres,gaps,elapsed}:null;
}
