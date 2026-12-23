import React,{useState,useRef,useLayoutEffect} from 'react'
import {Capacitor,registerPlugin} from '@capacitor/core'
import {privateRoute,splitRoute} from './gps-recovery.js'
import {Download,Share2,ImagePlus} from 'lucide-react'
const native=registerPlugin('RepLive')
function Choices({items,current,change}){
 return <div className="rc-segs">{items.map(x=><button key={x} aria-pressed={current===x} onClick={()=>change(x)}>{x}</button>)}</div>
}
export default function CardStudio({state,initial,timer,convert,report}){
 const [type,T]=useState(initial==='run'?'Run':'Lift'),[size,S]=useState('Portrait'),[style,F]=useState('Pearl'),[name,N]=useState(false),[route,R]=useState(false),[corner,C]=useState('Bottom right'),[routeSize,Z]=useState('Medium'),[radius,D]=useState(500),[finishRadius,H]=useState(500),[index,I]=useState(0),[photo,P]=useState(null),[dim,L]=useState(65),[msg,M]=useState(''),[busy,B]=useState(false)
 const canvas=useRef(),input=useRef(),run=type==='Run',records=(run?state.runs||[]:state.history||[]).filter(x=>!String(x.id).startsWith('seed_')),item=records[index],h={Story:1920,Portrait:1350,Square:1080}[size]
 const points=route&&run&&item?.points?.length?privateRoute(item.points,radius,finishRadius):[]
 useLayoutEffect(()=>{
 if(!item)return
 const c=canvas.current.getContext('2d'),dark=style!=='Pearl'||!!photo,fg=dark?'#fff':'#111c26',accent=dark?'#90ffca':'#007460'
 c.clearRect(0,0,1080,h)
 if(photo){
 const k=Math.max(1080/photo.width,h/photo.height)
 c.drawImage(photo,(1080-photo.width*k)/2,(h-photo.height*k)/2,photo.width*k,photo.height*k)
 c.fillStyle='rgba(3,10,22,'+dim/100+')';c.fillRect(0,0,1080,h)
 }else if(style!=='Cutout'){
 const g=c.createRadialGradient(950,80,10,800,190,h)
 ;(dark?['#24535c','#13232f','#07090f']:['#a8f5de','#e1edf9','#faf8fa']).forEach((v,i)=>g.addColorStop(i/2,v))
 c.fillStyle=g;c.fillRect(0,0,1080,h)
 }
 function label(text,x,y,s,w=600,color=fg,width=940){
 c.font=w+' '+s+'px sans-serif';c.fillStyle=color;c.fillText(String(text),x,y,width)
 }
 label('REP CULTURE',68,112,43,900);label(new Date(item.date).toLocaleDateString(),740,112,33,500,fg,270)
 const y=h-495
 if(points.length>1){
 let a=Infinity,b=Infinity,d=-Infinity,e=-Infinity
 for(const p of points){a=Math.min(a,p.lon);b=Math.min(b,p.lat);d=Math.max(d,p.lon);e=Math.max(e,p.lat)}
 const ratio=(d-a)*Math.cos((b+e)*Math.PI/360)/Math.max(.000001,e-b), box={Small:220,Medium:300,Large:390}[routeSize], rw=box, rh=Math.max(150,Math.min(box*.76,box/Math.max(.18,ratio)))
 const pad=48,x=corner.includes('right')?1080-pad-rw:pad,top=corner.startsWith('Top'),yy=top?154:h-pad-rh-250
 c.save();c.beginPath();c.roundRect(x,yy,rw,rh,28);c.fillStyle=dark?'rgba(8,17,24,.82)':'rgba(255,255,255,.83)';c.fill();c.strokeStyle=dark?'rgba(255,255,255,.38)':'rgba(20,24,33,.18)';c.lineWidth=2;c.stroke();c.clip()
 const k=Math.min((rw-56)/Math.max(.00001,(d-a)*Math.cos((b+e)*Math.PI/360)),(rh-56)/Math.max(.00001,e-b)),cx=x+rw/2,cy=yy+rh/2,cos=Math.cos((b+e)*Math.PI/360)
 for(const seg of splitRoute(points)){c.beginPath();seg.forEach((q,i)=>c[i?'lineTo':'moveTo'](cx+(q.lon-(a+d)/2)*k*cos,cy-(q.lat-(b+e)/2)*k));c.lineWidth=10;c.lineJoin=c.lineCap='round';c.strokeStyle=accent;c.stroke()}
 c.restore()
 }else{
 const grad=c.createLinearGradient(80,0,980,0);grad.addColorStop(0,'#26cc91');grad.addColorStop(.56,'#4bc7dc');grad.addColorStop(1,'#c9a5ff')
 for(let i=0;i<14;i++){c.beginPath();c.moveTo(70,y-135-i*8);c.bezierCurveTo(420,y-140-i*24,580,170+i*28,1010,178+i*10);c.strokeStyle=grad;c.lineWidth=4;c.stroke()}
 }
 const unit=state.profile.unit||'kg',reps=(item.exercises||[]).flatMap(x=>x.sets||[]).reduce((n,x)=>n+(Number(x.reps)||0),0)
 label(run?item.mode:item.dayName,66,y,53)
 label(run?(item.metres>0?(item.metres/1000).toFixed(2)+' km':timer(item.seconds)):type==='Athletics'?reps+' reps':Math.round(convert(item.volumeKg||0,unit)).toLocaleString()+' '+unit,59,y+167,156,700)
 const stats=run?[[timer(item.seconds),'Duration'],[item.metres?timer(Math.round(item.seconds*1000/item.metres)):'—','Pace / km'],[item.seconds&&item.metres?(item.metres*3.6/item.seconds).toFixed(1):'—','km/h']]:[[item.totalSets,'Sets'],[item.durationMin+' min','Duration'],[item.prs||0,'Records']]
 stats.forEach(([v,l],i)=>{label(v,70+i*325,h-194,55,700,fg,298);label(l,70+i*325,h-144,34,500,fg)})
 label(name?state.profile.name:'MORE THAN A WORKOUT.',70,h-55,31,700,accent)
 })
 async function exportCard(save){
 B(true);M('')
 try{
 if(Capacitor.getPlatform()==='android'){
 const result=await native.card({save,data:canvas.current.toDataURL().split(',')[1]})
 M(result?.chooser?'Share sheet opened':'Saved in Pictures / REP CULTURE')
 }else{
 const blob=await new Promise(ok=>canvas.current.toBlob(ok)),file=new File([blob],'REP-CULTURE.png',{type:'image/png'})
 if(!save&&navigator.canShare?.({files:[file]}))await navigator.share({files:[file]})
 else{const link=document.createElement('a');link.href=URL.createObjectURL(file);link.download=file.name;link.click();setTimeout(()=>URL.revokeObjectURL(link.href),30000);M('PNG download started')}
 }
 report()
 }catch(err){M(err.name==='AbortError'?'':'Export failed. Try again without the photo.')}finally{B(false)}
 }
 async function upload(e){
 const file=e.target.files[0];if(!file)return
 e.target.value='';const u=URL.createObjectURL(file)
 try{const img=new Image();img.src=u;await img.decode();P(img);F('Ink');M('')}catch{M('Choose a readable image.')}finally{URL.revokeObjectURL(u)}
 }
 return <div className="rc-studio">
 <Choices items={['Lift','Run','Athletics']} current={type} change={x=>{T(x);I(0);R(false);M('')}}/>
 {!item?<p>Save a {run?'run':'workout'} to design your first card.</p>:<>
 <select aria-label="Session" value={index} onChange={e=>{I(+e.target.value);R(false);M('')}}>{records.map((r,i)=><option key={r.id} value={i}>{r.mode||r.dayName} · {new Date(r.date).toLocaleString()}</option>)}</select>
 <div className="rc-proof"><canvas ref={canvas} width={1080} height={h} aria-label="Card preview"/></div>
 <small>PNG · 1080 × {h}{style==='Cutout'?' · Transparent':''}</small>
 <Choices items={['Portrait','Story','Square']} current={size} change={S}/>
 <Choices items={['Pearl','Ink','Cutout']} current={photo?'Photo':style} change={x=>{P(null);F(x)}}/>
 <input hidden type="file" accept="image/*" ref={input} onChange={upload}/>
 <button onClick={()=>input.current.click()}><ImagePlus size={18}/>{photo?'Replace photo':'Add background photo'}</button>
 {photo&&<label>Shade<input type="range" min="20" max="90" value={dim} onChange={e=>L(+e.target.value)}/><button onClick={()=>P(null)}>Remove</button></label>}
 <label>Show my name<input type="checkbox" checked={name} onChange={e=>N(e.target.checked)}/></label>
 {run&&!!item.points?.length&&<label>Show route map<input type="checkbox" checked={route} onChange={e=>R(e.target.checked)}/></label>}
 {route&&<><small>Route position</small><Choices items={['Top left','Top right','Bottom left','Bottom right']} current={corner} change={C}/><small>Route size</small><Choices items={['Small','Medium','Large']} current={routeSize} change={Z}/><small>Hide near start · {radius} m</small><Choices items={[200,500,1000]} current={radius} change={D}/><small>Hide near finish · {finishRadius} m</small><Choices items={[200,500,1000]} current={finishRadius} change={H}/><small>{points.length<2?'Route too short to display':'Route shape may still reveal your location.'}</small></>}
 <div className="rc-segs"><button disabled={busy} onClick={()=>exportCard(true)}><Download size={18}/>Save PNG</button><button disabled={busy} aria-pressed="true" onClick={()=>exportCard(false)}><Share2 size={18}/>Share</button></div>
 <small role="status">{msg}</small></>}
 </div>
}
