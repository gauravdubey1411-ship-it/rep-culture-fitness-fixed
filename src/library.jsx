import React,{useEffect,useRef,useState} from 'react'
import {Bookmark,BookOpen,ChevronDown} from 'lucide-react'
import upper from './studio-upper.png'
import lower from './studio-lower.png'
import {muscleActivity} from './muscle-activity.js'
import {exerciseSearchText} from './exercise-expansion.js'
const demos=['db_curl','hammer_curl','bb_curl','db_lateral_raise','db_shoulder_press','db_rdl','rdl','standing_calf_raise','db_calf_raise','bb_squat','db_overhead_ext','pushups']
function Motion({id}){
 const host=useRef(),ctrl=useRef({play:!matchMedia('(prefers-reduced-motion: reduce)').matches,rate:1,yaw:.52})
 const [error,E]=useState(false),[,update]=useState(0)
 const c=ctrl.current
 useEffect(()=>{
 let disposed=false,clean
 import('three').then(T=>{
 if(disposed)return
 const scene=new T.Scene(),cam=new T.OrthographicCamera(-1.3,1.3,1.22,-1.22,.1,20),renderer=new T.WebGLRenderer({antialias:true})
 renderer.setSize(720,676,false);renderer.setClearColor(0x111c29);renderer.domElement.dataset.repExerciseRenderer='true';host.current.appendChild(renderer.domElement)
 cam.position.set(0,1.48,5);cam.lookAt(0,1,0)
 const light=new T.DirectionalLight(0xffffff,3);light.position.set(2,4,4);scene.add(light,new T.HemisphereLight(0xeeffff,0x7687ae,1.9))
 const rig=new T.Group();scene.add(rig)
 const geo=new T.SphereGeometry(1,28,18),mats=[0xe0dfe2,0xc4c6cb,0x92959c,0x52555d].map(color=>new T.MeshStandardMaterial({color,roughness:.46}))
 const parts=[],up=new T.Vector3(0,1,0)
 let i,t=0,prev=0,frame,drawnYaw=NaN,drawn=false
 function limb(a,b,r,color=0,z=r){
 let m=parts[i];if(!m){m=new T.Mesh(geo,mats[color]);rig.add(m);parts.push(m)}
 i++;const diff=b.clone().sub(a);m.position.copy(a).lerp(b,.5);m.scale.set(r,diff.length()/2+r*.5,z);m.quaternion.setFromUnitVectors(up,diff.normalize())
 }
 const V=(...a)=>new T.Vector3(...a),off=(p,...d)=>p.clone().add(V(...d)),{cos,sin}=Math
 const squat=id==='bb_squat',hinge=id.includes('rdl'),calf=id.includes('calf'),push=id==='pushups',bar=squat||id==='rdl'||id==='bb_curl'
 function paint(now){
 frame=requestAnimationFrame(paint);if(document.hidden)return
 if(!c.play&&drawn&&drawnYaw===c.yaw){prev=now;return}
 if(c.play)t+=Math.min(64,now-prev)*.0019*c.rate
 prev=now;i=0;rig.rotation.y=c.yaw;drawnYaw=c.yaw;drawn=true
 const f=(1-cos(t))/2,shin=squat?.45*f:hinge?.14*f:0,thigh=squat?1.47*f:hinge?.6*f:0,lean=squat?.58*f:hinge?1.09*f:0,lift=calf?.1*f:0
 const base=V(0,.09+lift+.435*(cos(shin)+cos(thigh)),.435*(sin(shin)-sin(thigh)))
 const axis=h=>push?V(0,.09+(.86+h)*(.42-.28*f),-.85+(.86+h)*cos(.42-.28*f)):off(base,0,h*cos(lean),h*sin(lean))
 limb(axis(0),axis(.38),.158,2,.12);limb(axis(.24),axis(.52),.216,push?1:2,.136);limb(axis(.52),axis(.66),.068);limb(axis(.642),axis(.794),.113,0,.12)
 let hand
 for(const s of [-1,1]){
 const hip=off(axis(0),s*.123,0,0),knee=push?off(axis(-.43),s*.125,0,0):off(hip,s*.024,-.435*cos(thigh),.435*sin(thigh)),foot=push?off(axis(-.86),s*.13,0,0):off(knee,0,-.435*cos(shin),-.435*sin(shin))
 limb(hip,knee,.098,squat||hinge?1:3);limb(knee,foot,.069,calf?1:0);limb(foot,off(foot,0,-.045-lift,.164),.061,2)
 const a=off(axis(.505),s*.20,0,0)
 let b=off(a,s*.04,-.31,.025),d=off(b,0,-.3,.016)
 if(id.includes('curl')){const q=2.32*(id==='db_curl'?(1-cos(t+s*1.57))/2:f);d=off(b,0,-.30*cos(q),.30*sin(q))}
 if(id.includes('lateral')){b=off(a,s*.31*sin(f*1.5),-.31*cos(f*1.5),.02);d=off(b,s*.29*sin(f*1.5),-.29*cos(f*1.5),.07)}
 if(id.includes('press')){const q=.08+1.42*f;b=off(a,s*.304*cos(q),.304*sin(q),.04);d=off(b,0,.29,.02)}
 if(id.includes('overhead')){b=off(a,-s*.085,.29,-.03);d=off(b,-s*.08,.295*cos(f*1.93),-.295*sin(f*1.93))}
 if(squat){b=off(a,s*.125,-.245,-.14);d=off(a,s*.16,.057,-.112)}
 if(push){d=V(s*.29,.045,a.z);const l=a.distanceTo(d);b=a.clone().lerp(d,.5).add(V(s*.11*f,0,-Math.sqrt(Math.max(0,.095-l*l/4))))}
 limb(a,b,.068,hinge||calf||squat?0:1);limb(b,d,.054);limb(d,d,.068);hand=d
 if(!bar&&!push&&id!=='standing_calf_raise')for(const j of [-1,1]){const p=id==='hammer_curl'?off(d,0,.108*j,0):off(d,.11*j*s,0,0);limb(p,p,.09,2)}
 }
 if(bar){limb(V(-.83,hand.y,hand.z),V(.83,hand.y,hand.z),.021);for(const s of [-1,1]){const p=V(.68*s,hand.y,hand.z);limb(p,p,.154,2)}}
 renderer.render(scene,cam)
 }
 clean=()=>{cancelAnimationFrame(frame);geo.dispose();mats.forEach(m=>m.dispose());renderer.dispose();renderer.forceContextLoss();renderer.domElement.remove()}
 paint(0)
 }).catch(()=>{if(!disposed)E(true)})
 return ()=>{disposed=true;clean?.()}
 },[id])
 return error?<p>3D unavailable on this device.</p>:<><div className="rc-form" ref={host} onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);c.x=e.clientX}} onPointerMove={e=>{if(e.currentTarget.hasPointerCapture(e.pointerId)){c.yaw+=(e.clientX-c.x)*.014;c.x=e.clientX}}}/><div className="rc-segs"><button onClick={()=>{c.play=!c.play;update(x=>x+1)}}>{c.play?'Pause':'Play'}</button><button onClick={()=>{c.rate=c.rate===1?.5:1;update(x=>x+1)}}>{c.rate}× speed</button></div><small>Illustrative motion · Drag to rotate</small></>
}
export function LibraryPanel({db,storageKey,history,ids,onCreate,onEdit}){
 const key=storageKey+':bookmarks'
 const [open,O]=useState(false),[query,Q]=useState(''),[filter,F]=useState('All'),[focus,A]=useState(''),[saved,S]=useState(()=>{try{const v=JSON.parse(localStorage.getItem(key));return Array.isArray(v)?v:[]}catch{return []}})
 const list=db.filter(x=>(filter==='All'||(filter==='Mine'?x.personal:(filter==='3D'?demos:filter==='Today'?ids:saved).includes(x.id)))&&exerciseSearchText(x).includes(query.trim().toLowerCase()))
 return <section className="glass-panel rc-studio p-4" data-prism-static={open?'list':undefined}><button aria-expanded={open} onClick={()=>O(!open)}><BookOpen size={19}/>Exercise library · {db.length}<ChevronDown size={18}/></button>
 {open&&<><button className="glass-soft rounded-xl p-3 w-full" onClick={onCreate}>+ Create personal exercise</button><input type="search" placeholder="Exercise, muscle or equipment" value={query} onChange={e=>Q(e.target.value)}/><div className="rc-segs rep-library-filters">{['All','Today','3D','Saved','Mine'].map(v=><button key={v} aria-pressed={v===filter} onClick={()=>F(v)}>{v}</button>)}</div>
 {!list.length&&<p>No matching exercises</p>}
 {list.map(x=>{
 const n=Math.max(0,['Chest','Back','Shoulders','Biceps','Triceps','Quads','Hamstrings','Calves'].indexOf(x.primary)),marked=saved.includes(x.id),last=history.find(r=>!String(r.id).startsWith('seed_')&&r.exercises?.some(y=>y.exerciseId===x.id))
 return <div key={x.id}><div className="rc-entry"><button aria-expanded={focus===x.id} onClick={()=>A(focus===x.id?'':x.id)}><i style={{backgroundImage:'url('+(n<4?upper:lower)+')',backgroundPosition:(n%2?100:0)+'% '+(n%4>=2?100:0)+'%'}}/><span>{x.name}{x.personal?' · Personal':''}<small>{x.primary} · {x.tracking&&x.tracking!=='reps'?'Catalog only':x.repRange+' reps'} {demos.includes(x.id)?' · 3D':''}</small></span></button><button data-prism-static="repeated-list-control" aria-label={'Bookmark '+x.name} aria-pressed={marked} onClick={()=>{const v=marked?saved.filter(id=>id!==x.id):saved.concat(x.id);S(v);try{localStorage.setItem(key,JSON.stringify(v))}catch{}}}><Bookmark size={19} fill={marked?'currentColor':'none'}/></button></div>
 {focus===x.id&&<div className="rc-studio p-2">{x.photo&&<img src={x.photo} alt="Personal exercise reference" className="rounded-xl max-h-48 object-contain"/>}{x.personal&&<button className="glass-soft rounded-xl p-2" onClick={()=>onEdit?.(x)}>Edit personal exercise</button>}{demos.includes(x.id)&&<Motion id={x.id}/>}<p>{x.cue}</p>{x.reviewRequired&&<p className="text-xs">Technique notes provisional · Exact demo not yet available.</p>}{x.tracking&&x.tracking!=='reps'&&<p className="text-xs">Workout logging unavailable for this exercise until its tracking mode or setup is verified.</p>}<small>{(x.requiredEquipment||[x.equipment]).join(' + ')} · {x.restSec}s rest {last?' · Last '+new Date(last.date).toLocaleDateString():''}</small></div>}</div>
 })}</>}</section>
}
export function Briefing({state,day,db,totals,navigate}){
 const activity=muscleActivity(state.history,db,Date.now()),targets=[...new Set(day.items.map(i=>db[i.exerciseId]?.primary).filter(Boolean))],protein=Math.max(0,Math.round(state.profile.proteinTarget-totals.protein))
 return <section className="glass-panel rc-studio p-5"><small>OFFLINE COACH · LAST 7 DAYS</small><h3>{day.name}</h3>{targets.map(m=><div key={m}>{m} · {activity[m]?.sets||0} weighted sets</div>)}<p>{db[day.items[0]?.exerciseId]?.cue}</p><p>{protein?protein+' g left toward today’s protein target.':'Daily protein target reached.'}</p><div className="rc-segs"><button onClick={()=>navigate('workout')}>Train</button><button onClick={()=>navigate('body')}>Muscle load</button><button onClick={()=>navigate('fuel')}>Fuel</button></div></section>
}
