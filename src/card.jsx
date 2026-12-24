import React,{useState,useRef,useLayoutEffect,useMemo} from 'react'
import {Capacitor,registerPlugin} from '@capacitor/core'
import {privateRoute} from './gps-recovery.js'
import {projectRecordedRoute,drawRouteOverlay} from './route-overlay.js'
import {Download,Share2,ImagePlus} from 'lucide-react'
const native=registerPlugin('RepLive')
function Choices({items,current,change}){
 return <div className="rc-segs">{items.map(x=><button key={x} aria-pressed={current===x} onClick={()=>change(x)}>{x}</button>)}</div>
}
export default function CardStudio({state,initial,timer,convert,report}){
 const [type,T]=useState(initial==='run'?'Run':'Lift'),[size,S]=useState('Portrait'),[style,F]=useState('Pearl'),[name,N]=useState(false),[route,R]=useState(false),[corner,C]=useState('Bottom right'),[routeSize,Z]=useState('Medium'),[radius,D]=useState(0),[finishRadius,H]=useState(0),[index,I]=useState(0),[photo,P]=useState(null),[dim,L]=useState(65),[msg,M]=useState(''),[busy,B]=useState(false)
 const canvas=useRef(),input=useRef(),run=type==='Run',records=(run?state.runs||[]:state.history||[]).filter(x=>!String(x.id).startsWith('seed_')),item=records[index],h={Story:1920,Portrait:1350,Square:1080}[size]
 const points=useMemo(()=>route&&run&&item?.points?.length?privateRoute(item.points,radius,finishRadius):[],[route,run,item,radius,finishRadius])
 useLayoutEffect(()=>{
 if(!item)return
 const c=canvas.current.getContext('2d'),dark=style!=='Pearl'||!!photo,fg=dark?'#fff':'#111c26',accent=fg
 c.clearRect(0,0,1080,h)
 if(photo){
 const k=Math.max(1080/photo.width,h/photo.height)
 c.drawImage(photo,(1080-photo.width*k)/2,(h-photo.height*k)/2,photo.width*k,photo.height*k)
 c.fillStyle='rgba(3,10,22,'+dim/100+')';c.fillRect(0,0,1080,h)
 }else if(style!=='Cutout'){
 const g=c.createRadialGradient(950,80,10,800,190,h)
 ;(dark?['#38383e','#222225','#09090b']:['#e1dedb','#f4f3f6','#faf9f7']).forEach((v,i)=>g.addColorStop(i/2,v))
 c.fillStyle=g;c.fillRect(0,0,1080,h)
 // Shared neutral glass artwork, drawn into the actual exported PNG.
 c.save();c.translate(810,h*.33);c.rotate(-.4);for(let i=0;i<3;i++){const rx=185+i*76,ry=98+i*47;const rim=c.createLinearGradient(-rx,-ry,rx,ry);rim.addColorStop(0,'rgba(255,255,255,.72)');rim.addColorStop(.5,'rgba(155,155,166,.12)');rim.addColorStop(1,'rgba(255,255,255,.55)');c.strokeStyle=rim;c.lineWidth=15-i*3;c.beginPath();c.ellipse(0,0,rx,ry,0,0,Math.PI*2);c.stroke()}c.restore()
 }
 function label(text,x,y,s,w=600,color=fg,width=940){
 c.font=w+' '+s+'px sans-serif';c.fillStyle=color;c.fillText(String(text),x,y,width)
 }
 label('REP CULTURE',68,112,43,900);label(new Date(item.date).toLocaleDateString(),740,112,33,500,fg,270)
 const y=h-495
 if(points.length>1){
 const box={Small:220,Medium:300,Large:390}[routeSize],pad=48;
 const x=corner.includes('right')?1080-pad-box:pad;
 const yy=corner.startsWith('Top')?154:Math.max(154,y-box-30);
 const geometry=projectRecordedRoute(points,{x,y:yy,width:box,height:box,padding:18});
 drawRouteOverlay(c,geometry,{color:fg,outline:dark?'rgba(0,0,0,.65)':'rgba(255,255,255,.55)',width:9});
 }
 const unit=state.profile.unit||'kg',reps=(item.exercises||[]).flatMap(x=>x.sets||[]).reduce((n,x)=>n+(Number(x.reps)||0),0)
 label(run?item.mode:item.dayName,66,y,53)
 label(run?(item.metres>0?(item.metres/1000).toFixed(2)+' km':timer(item.seconds)):type==='Athletics'?reps+' reps':Math.round(convert(item.volumeKg||0,unit)).toLocaleString()+' '+unit,59,y+167,156,700)
 const stats=run?[[timer(item.seconds),'Duration'],[item.metres?timer(Math.round(item.seconds*1000/item.metres)):'—','Pace / km'],[item.seconds&&item.metres?(item.metres*3.6/item.seconds).toFixed(1):'—','km/h']]:[[item.totalSets,'Sets'],[item.durationMin+' min','Duration'],[item.prs||0,'Records']]
 stats.forEach(([v,l],i)=>{label(v,70+i*325,h-194,55,700,fg,298);label(l,70+i*325,h-144,34,500,fg)})
 label(name?state.profile.name:'MORE THAN A WORKOUT.',70,h-55,31,700,accent)
 },[item,style,photo,dim,h,points,routeSize,corner,type,run,state.profile.unit,state.profile.name,name,timer,convert])
 async function exportCard(save){
 B(true);M('')
 try{
 if(Capacitor.getPlatform()==='android'){
 const result=await native.card({save,data:canvas.current.toDataURL().split(',')[1]})
 M(result?.chooser?'Share sheet opened':'Saved in Pictures / REP CULTURE')
 }else{
 const source=canvas.current;
 if(!source)throw new Error('Card preview is unavailable');
 const blob=await new Promise((resolve,reject)=>source.toBlob(value=>value?resolve(value):reject(new Error('PNG encoding failed')),'image/png'));
 const file=new File([blob],'REP-CULTURE.png',{type:'image/png'})
 if(!save&&navigator.canShare?.({files:[file]}))await navigator.share({files:[file]})
 else{const link=document.createElement('a');const url=URL.createObjectURL(file);link.href=url;link.download=file.name;link.hidden=true;document.body.appendChild(link);try{link.click();M('PNG download started')}finally{link.remove();setTimeout(()=>URL.revokeObjectURL(url),30000)}}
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
 <div className={"rc-proof "+(style==='Cutout'?'rc-proof-transparent':'')}><canvas ref={canvas} width={1080} height={h} aria-label="Card preview"/></div>
 <small>PNG · 1080 × {h}{style==='Cutout'?' · Transparent':''}</small>
 <Choices items={['Portrait','Story','Square']} current={size} change={S}/>
 <Choices items={['Pearl','Ink','Cutout']} current={photo?'Photo':style} change={x=>{P(null);F(x)}}/>
 <input hidden type="file" accept="image/*" ref={input} onChange={upload}/>
 <button onClick={()=>input.current.click()}><ImagePlus size={18}/>{photo?'Replace photo':'Add background photo'}</button>
 {photo&&<label>Shade<input type="range" min="20" max="90" value={dim} onChange={e=>L(+e.target.value)}/><button onClick={()=>P(null)}>Remove</button></label>}
 <label>Show my name<input type="checkbox" checked={name} onChange={e=>N(e.target.checked)}/></label>
 {run&&!!item.points?.length&&<label>Show route map<input type="checkbox" checked={route} onChange={e=>R(e.target.checked)}/></label>}
 {route&&<><small>Route position</small><Choices items={['Top left','Top right','Bottom left','Bottom right']} current={corner} change={C}/><small>Route size</small><Choices items={['Small','Medium','Large']} current={routeSize} change={Z}/><small>Hide near start · {radius===0?'Off':radius+' m'}</small><Choices items={[0,200,500,1000]} current={radius} change={D}/><small>Hide near finish · {finishRadius===0?'Off':finishRadius+' m'}</small><Choices items={[0,200,500,1000]} current={finishRadius} change={H}/><small>{points.length<2?'No drawable recorded segment. Check GPS coverage or reduce privacy cropping.':'Recorded GPS trace only · no background or invented streets. Gaps are not connected. Turning crop off may reveal your start and finish.'}</small></>}
 <div className="rc-segs"><button disabled={busy} onClick={()=>exportCard(true)}><Download size={18}/>Save PNG</button><button disabled={busy} aria-pressed="true" onClick={()=>exportCard(false)}><Share2 size={18}/>Share</button></div>
 <small role="status">{msg}</small></>}
 </div>
}
