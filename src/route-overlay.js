import {splitRoute} from './gps-recovery.js';
export function projectRecordedRoute(points,{x=0,y=0,width=300,height=300,padding=18}={}){
 if(!Array.isArray(points)||width<=padding*2||height<=padding*2)return [];
 const segments=splitRoute(points.map(p=>p||{lat:NaN,lon:NaN})).flatMap(seg=>{
   const parts=[];let part=[];
   for(const p of seg){if(!Number.isFinite(p.lat)||!Number.isFinite(p.lon)||Math.abs(p.lat)>90||Math.abs(p.lon)>180){if(part.length>1)parts.push(part);part=[];continue}part.push(p)}
   if(part.length>1)parts.push(part);return parts;
 });
 if(!segments.length)return [];
 const first=segments[0][0];const cos=Math.max(1e-6,Math.cos(first.lat*Math.PI/180));
 const meters=segments.map(seg=>seg.map(p=>({x:(((p.lon-first.lon+540)%360)-180)*cos*111195,y:-(p.lat-first.lat)*111195})));
 let left=Infinity,right=-Infinity,top=Infinity,bottom=-Infinity;
 for(const seg of meters)for(const p of seg){left=Math.min(left,p.x);right=Math.max(right,p.x);top=Math.min(top,p.y);bottom=Math.max(bottom,p.y)}
 const dx=right-left,dy=bottom-top;if(Math.max(dx,dy)<0.01)return [];
 const scale=Math.min(dx>0?(width-padding*2)/dx:Infinity,dy>0?(height-padding*2)/dy:Infinity);
 return meters.map(seg=>seg.map(p=>({x:x+width/2+(p.x-(left+right)/2)*scale,y:y+height/2+(p.y-(top+bottom)/2)*scale})));
}
export function drawRouteOverlay(ctx,segments,{color='#fff',outline='rgba(0,0,0,.65)',width=9}={}){
 if(!segments.length)return;
 ctx.save();ctx.lineCap='round';ctx.lineJoin='round';
 for(const segment of segments){if(segment.length<2)continue;ctx.beginPath();segment.forEach((p,i)=>ctx[i?'lineTo':'moveTo'](p.x,p.y));
 ctx.lineWidth=width+3;ctx.strokeStyle=outline;ctx.stroke();ctx.lineWidth=width;ctx.strokeStyle=color;ctx.stroke()}
 ctx.restore();
}
