import React,{useEffect,useRef,useState} from 'react'
import {Bookmark,BookOpen,ChevronDown} from 'lucide-react'
import upper from './studio-upper.png'
import lower from './studio-lower.png'
import {muscleActivity} from './muscle-activity.js'
import {exerciseSearchText} from './exercise-expansion.js'
// A single anatomical exercise avatar, reused for the complete catalog.
// Exact authored motions remain distinct from unverified movement-family previews.
const demos=['db_curl','hammer_curl','bb_curl','db_lateral_raise','db_shoulder_press','db_rdl','rdl','standing_calf_raise','db_calf_raise','bb_squat','db_overhead_ext','pushups']
const familyAliases={row:'horiz_row',tricep_press:'tri_push',vertical_press:'ohp',tricep_overhead:'tri_oh',lateral_raise:'lat_raise'}
function motionSpec(ex){
 const n=ex.name.toLowerCase(),g=familyAliases[ex.swapGroup]||ex.swapGroup,eq=ex.equipment||'',is=(re)=>re.test(n)
 const exact=demos.includes(ex.id)
 let kind='still',position='standing'
 // Do not approximate complex equipment-specific movements with an unrelated animation.
 if(is(/push.?up/))kind=is(/pike|incline|decline/)?'still':'push'
 else if(g==='curl'&&!is(/preacher|spider|concentration|supine|high.cable|bayesian|drag|zottman|cross.body/)){kind='curl';position=is(/incline/)?'incline':is(/seated/)?'seated':'standing'}
 else if(g==='lat_raise'&&!is(/lying|lean.away|behind.body/)){kind='lateral';position=is(/seated/)?'seated':'standing'}
 else if(g==='front_raise')kind='front'
 else if(g==='ohp'&&!is(/landmine|arnold/)){kind='press';position=is(/seated|machine|smith/)?'seated':'standing'}
 else if(g==='hinge'&&!is(/single.leg|b.stance|good morning|pull.through/))kind='hinge'
 else if(g==='squat'&&!is(/split|lunge|step.up|leg press|hack|pendulum|belt|spanish|safety/))kind='squat'
 else if(g==='calf'&&!is(/seated|leg press|donkey/))kind='calf'
 else if(g==='tri_oh'&&!is(/lying|skull|incline/))kind='overhead'
 else if(g==='tri_push'&&is(/pushdown/))kind='pushdown'
 else if(g==='horiz_row'&&is(/bent.over|barbell row|reverse.grip/))kind='row'
 else if(g==='quad_iso') {kind='legextend';position='seated'}
 else if(g==='ham_iso'&&is(/standing/))kind='legcurl'
 else if(g==='hip_abduct'&&is(/cable/))kind='abduct'
 else if(g==='hip_adduct'&&is(/cable/))kind='adduct'
 else if(g==='tibialis')kind='tibialis'
 // All catalog entries can open the same model. Unknown motions stay neutral.
 return {kind,position,exact:exact&&kind!=='still',animated:kind!=='still',bar:/barbell|ez bar|smith/i.test(eq),db:/dumbbell/i.test(eq),single:ex.unilateral||is(/single.arm|single.leg|alternating/),frontSquat:is(/front squat|goblet/),primary:ex.primary}
}
function Motion({exercise}){
 const host=useRef(),ctrl=useRef({play:!matchMedia('(prefers-reduced-motion: reduce)').matches,rate:1,yaw:.62})
 const [error,E]=useState(false),[,update]=useState(0)
 const c=ctrl.current, spec=motionSpec(exercise)
 useEffect(()=>{
 let disposed=false,clean
 E(false)
 import('three').then(T=>{
 if(disposed||!host.current)return
 const scene=new T.Scene(),cam=new T.OrthographicCamera(-1.18,1.18,1.12,-1.12,.1,20),renderer=new T.WebGLRenderer({antialias:true,alpha:false,powerPreference:'low-power'})
 const dark=document.documentElement.dataset.finish==='oled'
 renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5));renderer.setSize(600,566,false);renderer.setClearColor(dark?0x131619:0xe8e7eb)
 renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.16
 renderer.domElement.dataset.repExerciseRenderer='true';host.current.appendChild(renderer.domElement)
 const rig=new T.Group();scene.add(rig)
 scene.add(new T.HemisphereLight(0xffffff,0x77747a,2.0))
 for(const [x,y,z,intensity] of [[3,5,4,3],[-3,2,1,1.6],[1,3,-4,2.5]]){const l=new T.DirectionalLight(0xffffff,intensity);l.position.set(x,y,z);scene.add(l)}
 const materials={
 skin:new T.MeshStandardMaterial({color:0xa6a09b,roughness:.54,metalness:.07}),
 muscle:new T.MeshStandardMaterial({color:0xaaa39d,roughness:.57,metalness:.04}),
 cloth:new T.MeshStandardMaterial({color:0x303238,roughness:.82}),
 hair:new T.MeshStandardMaterial({color:0x38383a,roughness:.86}),
 detail:new T.MeshStandardMaterial({color:0x5b5553,roughness:.76}),
 metal:new T.MeshStandardMaterial({color:0x51555b,roughness:.28,metalness:.68}),
 rubber:new T.MeshStandardMaterial({color:0x303136,roughness:.84})
 }
 const geometries=new Set(),parts=new Map(),V=(...a)=>new T.Vector3(...a),up=V(0,1,0)
 const addGeo=g=>{geometries.add(g);return g}
 // Contoured sections: cross-section radius varies along the length, creating
 // shoulder/forearm/thigh taper rather than a collection of spherical limbs.
 function sculpt(rings,segments=40){
  const pos=[],idx=[]
  for(let j=0;j<rings.length;j++){
   const [y,rx,rz,front=0]=rings[j]
   for(let k=0;k<=segments;k++){
    const a=2*Math.PI*k/segments
    pos.push(rx*Math.cos(a),y,rz*Math.sin(a)+front)
   }
  }
  for(let j=0;j<rings.length-1;j++)for(let k=0;k<segments;k++){
   const a=j*(segments+1)+k,b=a+segments+1
   idx.push(a,b,a+1,a+1,b,b+1)
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();return addGeo(g)
 }
 const torso=sculpt([[0,.04,.04],[.035,.135,.105],[.14,.145,.105],[.28,.163,.113],[.43,.205,.133],[.60,.235,.14],[.76,.233,.129],[.88,.178,.105],[.97,.075,.066],[1,.02,.02]])
 const pelvis=sculpt([[0,.025,.03],[.12,.145,.11],[.38,.169,.122],[.72,.162,.119],[1,.132,.098]])
 const upperArm=sculpt([[0,.028,.029],[.06,.061,.065],[.23,.083,.078],[.42,.078,.073],[.63,.065,.061],[.84,.052,.052],[1,.042,.042]])
 const forearm=sculpt([[0,.039,.042],[.14,.063,.061],[.32,.062,.055],[.55,.049,.046],[.85,.034,.031],[1,.031,.029]])
 const thigh=sculpt([[0,.045,.048],[.12,.094,.102],[.30,.119,.115],[.51,.112,.106],[.70,.087,.08],[.89,.062,.064],[1,.047,.051]])
 const calf=sculpt([[0,.036,.034],[.13,.069,.074],[.35,.084,.086],[.59,.065,.066],[.84,.042,.045],[1,.032,.032]])
 const neck=sculpt([[0,.061,.055],[.3,.068,.063],[.7,.057,.053],[1,.052,.052]])
 const head=sculpt([[0,.024,.038,.012],[.1,.057,.06,.015],[.23,.079,.075,.008],[.42,.09,.086],[.65,.092,.089],[.84,.08,.078],[.96,.043,.046],[1,.002,.002]])
 const ellipsoid=addGeo(new T.SphereGeometry(1,32,24))
 const cylinder=addGeo(new T.CylinderGeometry(1,1,1,24))
 const box=addGeo(new T.BoxGeometry(1,1,1))
 const floor=new T.Mesh(addGeo(new T.CircleGeometry(1.55,80)),new T.MeshStandardMaterial({color:dark?0x202327:0xd8d7da,roughness:1}))
 materials.floor=floor.material;floor.rotation.x=-Math.PI/2;floor.position.y=-.016;scene.add(floor)
 function mesh(key,geometry,mat){let m=parts.get(key);if(!m){m=new T.Mesh(geometry,materials[mat]);rig.add(m);parts.set(key,m)}m.visible=true;return m}
 function segment(key,g,a,b,mat='skin',w=1,d=1){
  const m=mesh(key,g,mat),v=b.clone().sub(a);m.position.copy(a);m.quaternion.setFromUnitVectors(up,v.clone().normalize());m.scale.set(w,Math.max(.001,v.length()),d);return m
 }
 function oval(key,p,scale,mat='skin',q){const m=mesh(key,ellipsoid,mat);m.position.copy(p);m.scale.set(...scale);m.quaternion.copy(q||new T.Quaternion());return m}
 function rod(key,a,b,r,mat='metal'){const m=mesh(key,cylinder,mat),v=b.clone().sub(a);m.position.copy(a).lerp(b,.5);m.quaternion.setFromUnitVectors(up,v.clone().normalize());m.scale.set(r,v.length(),r);return m}
 function block(key,p,scale,mat='cloth'){const m=mesh(key,box,mat);m.position.copy(p);m.scale.set(...scale);m.quaternion.identity();return m}
 const off=(p,...d)=>p.clone().add(V(...d)),{sin,cos,PI}=Math
 let t=0,prev=0,frame,drawnYaw=NaN,drawn=false,visible=true
 const io=typeof IntersectionObserver!=='undefined'?new IntersectionObserver(es=>{visible=es[0]?.isIntersecting!==false}):null;io?.observe(host.current)
 function paint(now){
 frame=requestAnimationFrame(paint)
 if(document.hidden||!visible){prev=now;return}
 if((!c.play||!spec.animated)&&drawn&&drawnYaw===c.yaw){prev=now;return}
 if(c.play&&spec.animated)t+=Math.min(50,Math.max(0,now-prev))*.0018*c.rate
 prev=now;drawn=true;drawnYaw=c.yaw;rig.rotation.y=c.yaw
 parts.forEach(m=>m.visible=false)
 const f=(1-cos(t))/2,k=spec.kind,push=k==='push',squat=k==='squat',hinge=k==='hinge'||k==='row',seated=spec.position==='seated'||spec.position==='incline'
 const lean=hinge?(k==='row'?.86:.97*f):squat?.49*f:spec.position==='incline'?-.38:0
 const shin=squat?.44*f:hinge?.12*f:0,thighAngle=squat?1.42*f:hinge?.40*f:0
 const lift=k==='calf'?.105*f:0
 const hipY=seated?.57:.10+lift+.44*(cos(shin)+cos(thighAngle))
 const base=push?V(0,.22-.12*f,-.37):V(0,hipY,.44*(sin(shin)-sin(thighAngle)))
 const angle=push?1.43+.11*f:lean
 const Y=V(0,cos(angle),sin(angle)),Z=V(0,-sin(angle),cos(angle)),X=V(1,0,0)
 const at=(x,y,z=0)=>base.clone().addScaledVector(X,x).addScaledVector(Y,y).addScaledVector(Z,z)
 const q=new T.Quaternion().setFromUnitVectors(up,Y)
 const H=at(0,.62),headTop=at(0,.82)
 segment('pelvis',pelvis,at(0,-.115),at(0,.11),'cloth')
 segment('torso',torso,at(0,.025),at(0,.54))
 segment('neck',neck,at(0,.49),at(0,.65))
 segment('head',head,at(0,.61),headTop)
 oval('hair',at(0,.787,-.012),[.087,.044,.079],'hair',q)
 // Restrained sculpted chest, abdominal and back detail; no toy seams.
 for(const side of [-1,1]){
 const key=String(side)
 oval('pec'+key,at(side*.109,.406,.105),[.119,.083,.049],'muscle',q)
 oval('trap'+key,at(side*.073,.491,-.077),[.09,.067,.042],'muscle',q)
 oval('lat'+key,at(side*.126,.285,-.073),[.073,.145,.049],'muscle',q)
 for(let j=0;j<3;j++)oval('abs'+key+j,at(side*.044,.15+j*.067,.095),[.042,.036,.022],'muscle',q)
 oval('ear'+key,at(side*.085,.706,.002),[.017,.026,.018],'skin',q)
 oval('eye'+key,at(side*.034,.733,.078),[.015,.005,.005],'detail',q)
 oval('brow'+key,at(side*.034,.745,.078),[.021,.005,.005],'hair',q)
 }
 oval('nose',at(0,.709,.088),[.014,.023,.019],'skin',q)
 oval('mouth',at(0,.675,.076),[.023,.004,.005],'detail',q)
 let hands=[]
 for(const side of [-1,1]){
 const key=String(side),phase=spec.single&&side===-1?0:f
 const hip=at(side*.105,-.055)
 let knee,ankle
 if(push){knee=off(hip,side*.018,-.02,-.43);ankle=off(knee,0,-.10,-.42)}
 else if(seated){knee=off(hip,side*.025,-.01,.40);const a=k==='legextend'?1.46*phase:0;ankle=off(knee,0,-.44*cos(a),.44*sin(a))}
 else if(k==='legcurl'&&side===1){knee=off(hip,.025,-.44,0);ankle=off(knee,0,-.44*cos(1.5*phase),-.44*sin(1.5*phase))}
 else if((k==='abduct'||k==='adduct')&&side===1){const a=k==='abduct'?.65*phase:.25-.5*phase;knee=off(hip,.44*sin(a),-.44*cos(a),0);ankle=off(knee,.44*sin(a),-.44*cos(a),0)}
 else{knee=off(hip,side*.025,-.44*cos(thighAngle),.44*sin(thighAngle));ankle=off(knee,0,-.44*cos(shin),-.44*sin(shin))}
 segment('short'+key,thigh,hip,hip.clone().lerp(knee,.39),'cloth',1.02,1.02)
 segment('thigh'+key,thigh,hip.clone().lerp(knee,.24),knee,'skin',.98,.98)
 oval('knee'+key,knee,[.055,.059,.057])
 segment('calf'+key,calf,knee,ankle)
 oval('ankle'+key,ankle,[.035,.045,.037])
 oval('foot'+key,off(ankle,0,-.041+(k==='tibialis'?.03*f:0),.055),[.053,.047,.112],'rubber')
 const shoulder=at(side*.205,.48,0)
 let elbow=off(shoulder,side*.037,-.30,.015),wrist=off(elbow,0,-.29,.012)
 if(push){wrist=V(side*.235,.065,shoulder.z+.06);elbow=shoulder.clone().lerp(wrist,.5).add(V(side*.14*f,.015,-.15*f))}
 else if(k==='curl'){let a=2.24*phase;wrist=off(elbow,0,-.29*cos(a),.29*sin(a))}
 else if(k==='lateral'){let a=1.47*phase;elbow=off(shoulder,side*.30*sin(a),-.30*cos(a),.012);wrist=off(elbow,side*.29*sin(a),-.29*cos(a),.025)}
 else if(k==='front'){let a=1.46*phase;elbow=off(shoulder,0,-.30*cos(a),.30*sin(a));wrist=off(elbow,0,-.29*cos(a),.29*sin(a))}
 else if(k==='press'){let a=.05+1.48*phase;elbow=off(shoulder,side*.30*cos(a),.30*sin(a),.04);wrist=off(elbow,side*.015,.285,.025)}
 else if(k==='overhead'){elbow=off(shoulder,-side*.075,.28,-.018);wrist=off(elbow,0,.29*cos(1.95*(1-phase)),-.29*sin(1.95*(1-phase)))}
 else if(k==='pushdown'){wrist=off(elbow,0,-.29*cos(1.58*(1-phase)),.29*sin(1.58*(1-phase)))}
 else if(k==='row'){elbow=off(shoulder,side*.06,-.30*cos(1.1*phase),-.30*sin(1.1*phase));wrist=off(elbow,0,-.29,.06)}
 else if(squat&&spec.bar){elbow=off(shoulder,side*.13,-.21,-.12);wrist=off(shoulder,side*.18,.04,spec.frontSquat?.11:-.11)}
 oval('deltoid'+key,shoulder,[.084,.087,.084],'muscle',q)
 segment('upperArm'+key,upperArm,shoulder,elbow)
 oval('elbow'+key,elbow,[.047,.049,.049])
 segment('forearm'+key,forearm,elbow,wrist)
 const handDir=wrist.clone().sub(elbow).normalize(),hand=wrist.clone().addScaledVector(handDir,.044)
 const hq=new T.Quaternion().setFromUnitVectors(up,handDir)
 oval('hand'+key,hand,[.039,.066,.027],'skin',hq)
 oval('thumb'+key,off(hand,-side*.032,.004,.012),[.015,.034,.016],'skin',hq)
 hands.push(hand)
 if(spec.db&&spec.animated&&!push){
 const a=off(hand,-.10,0,0),b=off(hand,.10,0,0)
 rod('handle'+key,a,b,.017)
 rod('weighta'+key,off(a,-.035,0,0),off(a,.035,0,0),.065,'rubber')
 rod('weightb'+key,off(b,-.035,0,0),off(b,.035,0,0),.065,'rubber')
 }
 }
 if(spec.bar&&spec.animated&&!push&&hands.length===2){
 const h=hands[0].clone().lerp(hands[1],.5),a=off(h,-.72,0,0),b=off(h,.72,0,0)
 rod('bar',a,b,.019)
 for(const s of [-1,1]){const p=off(h,s*.59,0,0);rod('plate'+s,off(p,-.035,0,0),off(p,.035,0,0),.127,'rubber')}
 }
 if(seated){block('seat',V(0,.43,-.02),[.47,.075,.42]);block('seatleg',V(0,.205,-.02),[.09,.41,.09],'metal')}
 // Fit the entire pose into the viewer, including floor exercises.
 if(push){cam.position.set(0,1.25,4.2);cam.lookAt(0,.35,0)}else{cam.position.set(0,1.36,4.6);cam.lookAt(0,.96,0)}
 renderer.render(scene,cam)
 }
 clean=()=>{cancelAnimationFrame(frame);io?.disconnect();geometries.forEach(g=>g.dispose());Object.values(materials).forEach(m=>m.dispose());renderer.dispose();renderer.forceContextLoss();renderer.domElement.remove()}
 paint(0)
 }).catch(()=>{if(!disposed)E(true)})
 return ()=>{disposed=true;clean?.()}
 },[exercise.id])
 return error?<p>3D unavailable on this device.</p>:<><div className="rc-form" ref={host} onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);c.x=e.clientX}} onPointerMove={e=>{if(e.currentTarget.hasPointerCapture(e.pointerId)){c.yaw+=(e.clientX-c.x)*.014;c.x=e.clientX}}}/>{spec.animated&&<div className="rc-segs"><button onClick={()=>{c.play=!c.play;update(x=>x+1)}}>{c.play?'Pause':'Play'}</button><button onClick={()=>{c.rate=c.rate===1?.5:1;update(x=>x+1)}}>{c.rate}× speed</button></div>}<small>{spec.exact?'Illustrative exercise motion':spec.animated?'Movement-family preview · exact technique not verified':'Anatomical model · exercise-specific motion not yet available'} · Drag to rotate</small></>
}
export function LibraryPanel({db,storageKey,history,ids,onCreate,onEdit}){
 const key=storageKey+':bookmarks'
 const [open,O]=useState(false),[query,Q]=useState(''),[filter,F]=useState('All'),[focus,A]=useState(''),[saved,S]=useState(()=>{try{const v=JSON.parse(localStorage.getItem(key));return Array.isArray(v)?v:[]}catch{return []}})
 const list=db.filter(x=>(filter==='All'||filter==='3D'||(filter==='Mine'?x.personal:(filter==='Today'?ids:saved).includes(x.id)))&&exerciseSearchText(x).includes(query.trim().toLowerCase()))
 return <section className="glass-panel rc-studio p-4" data-prism-static={open?'list':undefined}><button aria-expanded={open} onClick={()=>O(!open)}><BookOpen size={19}/>Exercise library · {db.length}<ChevronDown size={18}/></button>
 {open&&<><button className="glass-soft rounded-xl p-3 w-full" onClick={onCreate}>+ Create personal exercise</button><input type="search" placeholder="Exercise, muscle or equipment" value={query} onChange={e=>Q(e.target.value)}/><div className="rc-segs rep-library-filters">{['All','Today','3D','Saved','Mine'].map(v=><button key={v} aria-pressed={v===filter} onClick={()=>F(v)}>{v}</button>)}</div>
 {!list.length&&<p>No matching exercises</p>}
 {list.map(x=>{
 const n=Math.max(0,['Chest','Back','Shoulders','Biceps','Triceps','Quads','Hamstrings','Calves'].indexOf(x.primary)),marked=saved.includes(x.id),last=history.find(r=>!String(r.id).startsWith('seed_')&&r.exercises?.some(y=>y.exerciseId===x.id))
 return <div key={x.id}><div className="rc-entry"><button aria-expanded={focus===x.id} onClick={()=>A(focus===x.id?'':x.id)}><i style={{backgroundImage:'url('+(n<4?upper:lower)+')',backgroundPosition:(n%2?100:0)+'% '+(n%4>=2?100:0)+'%'}}/><span>{x.name}{x.personal?' · Personal':''}<small>{x.primary} · {x.tracking&&x.tracking!=='reps'?'Catalog only':x.repRange+' reps'} {' · 3D'}</small></span></button><button data-prism-static="repeated-list-control" aria-label={'Bookmark '+x.name} aria-pressed={marked} onClick={()=>{const v=marked?saved.filter(id=>id!==x.id):saved.concat(x.id);S(v);try{localStorage.setItem(key,JSON.stringify(v))}catch{}}}><Bookmark size={19} fill={marked?'currentColor':'none'}/></button></div>
 {focus===x.id&&<div className="rc-studio p-2">{x.photo&&<img src={x.photo} alt="Personal exercise reference" className="rounded-xl max-h-48 object-contain"/>}{x.personal&&<button className="glass-soft rounded-xl p-2" onClick={()=>onEdit?.(x)}>Edit personal exercise</button>}<Motion key={x.id} exercise={x}/><p>{x.cue}</p>{x.reviewRequired&&<p className="text-xs">Technique notes provisional · Exact demo not yet available.</p>}{x.tracking&&x.tracking!=='reps'&&<p className="text-xs">Workout logging unavailable for this exercise until its tracking mode or setup is verified.</p>}<small>{(x.requiredEquipment||[x.equipment]).join(' + ')} · {x.restSec}s rest {last?' · Last '+new Date(last.date).toLocaleDateString():''}</small></div>}</div>
 })}</>}</section>
}
export function Briefing({state,day,db,totals,navigate}){
 const activity=muscleActivity(state.history,db,Date.now()),targets=[...new Set(day.items.map(i=>db[i.exerciseId]?.primary).filter(Boolean))],protein=Math.max(0,Math.round(state.profile.proteinTarget-totals.protein))
 return <section className="glass-panel rc-studio p-5"><small>OFFLINE COACH · LAST 7 DAYS</small><h3>{day.name}</h3>{targets.map(m=><div key={m}>{m} · {activity[m]?.sets||0} weighted sets</div>)}<p>{db[day.items[0]?.exerciseId]?.cue}</p><p>{protein?protein+' g left toward today’s protein target.':'Daily protein target reached.'}</p><div className="rc-segs"><button onClick={()=>navigate('workout')}>Train</button><button onClick={()=>navigate('body')}>Muscle load</button><button onClick={()=>navigate('fuel')}>Fuel</button></div></section>
}
