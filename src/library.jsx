import React,{useEffect,useRef,useState} from 'react'
import {Bookmark,BookOpen,ChevronDown} from 'lucide-react'
import upper from './studio-upper.png'
import lower from './studio-lower.png'
import {muscleActivity} from './muscle-activity.js'
import {exerciseSearchText} from './exercise-expansion.js'
// A single anatomical exercise avatar, reused for the complete catalog.
// Exact authored motions remain distinct from unverified movement-family previews.
// Each built-in exercise gets an animated procedural movement. Variations share
// anatomical geometry, not a universal motion. Exact technique needs review.
const familyAliases={row:'horiz_row',tricep_press:'tri_push',vertical_press:'ohp',tricep_overhead:'tri_oh',lateral_raise:'lat_raise'}
const familyMotion={flat_press:'chestpress',incline_press:'chestpress',chest_fly:'fly',vert_pull:'pulldown',horiz_row:'row',lat_iso:'pullover',ohp:'press',lat_raise:'lateral',front_raise:'front',rear_delt:'rear',external_rotation:'external',curl:'curl',tri_push:'pushdown',tri_oh:'overhead',wrist_flex:'wrist',wrist_extend:'wrist',grip:'grip',forearm_rotation:'rotation',squat:'squat',lunge:'lunge',quad_iso:'legextend',hinge:'hinge',ham_iso:'legcurl',glute:'bridge',hip_abduct:'abduct',hip_adduct:'adduct',calf:'calf',tibialis:'tibialis',core_hold:'hold',core_stability:'stability',abs:'crunch'}
function motionSpec(ex){
 const n=ex.name.toLowerCase(),g=familyAliases[ex.swapGroup]||ex.swapGroup,eq=ex.equipment||'',is=re=>re.test(n)
 let kind=familyMotion[g]||'still',position='standing',variant=''
 if(is(/push.?up/)){kind='push';variant=is(/pike/)?'pike':is(/incline/)?'incline':is(/decline/)?'decline':is(/close.grip/)?'narrow':''}
 else if(is(/\bdips?\b/))kind='dip'
 else if(is(/pull.?up|chin.?up|dead hang/)){kind='hang';variant=is(/dead hang/)?'hold':''}
 else if(is(/inverted row/))kind='inverted'
 else if(is(/leg press/)){kind=is(/calf/)?'calfpress':'legpress';position='recline'}
 else if(is(/lunge|split squat|bulgarian/)){kind='lunge';variant=is(/lateral/)?'lateral':is(/walking|forward/)?'forward':is(/bulgarian/)?'bulgarian':'reverse'}
 else if(is(/step.up/))kind='step'
 else if(is(/hip thrust|glute bridge/)){kind='bridge';position='supine';variant=is(/floor|bridge/)?'floor':'bench'}
 else if(is(/kickback/)){kind=ex.primary==='Glutes'?'kickback':'trikick'}
 else if(is(/nordic|glute.ham raise/)){kind='nordic';position='kneeling'}
 else if(is(/walkout|slider|stability.ball hamstring/)){kind='hambridge';position='supine'}
 else if(is(/clamshell/)){kind='clamshell';position='side'}
 else if(is(/lateral band walk/))kind='bandwalk'
 else if(is(/plank/)){kind='plank';position='prone';variant=is(/side/)?'side':''}
 else if(is(/dead bug/)){kind='deadbug';position='supine'}
 else if(is(/bird dog/)){kind='bird';position='quadruped'}
 else if(is(/rollout/)){kind='rollout';position='kneeling'}
 else if(is(/pallof/))kind='pallof'
 else if(is(/woodchop/)){kind='chop';variant=is(/low.to.high/)?'up':'down'}
 else if(is(/side bend/))kind='sidebend'
 else if(is(/farmer carry|suitcase carry/)){kind='carry';variant=is(/suitcase/)?'single':''}
 else if(is(/hollow body/)){kind='hollow';position='supine'}
 else if(is(/hanging.*raise|captain.s chair/))kind='kneeraise'
 else if(is(/reverse crunch/)){kind='reversecrunch';position='supine'}
 else if(kind==='crunch'){position=is(/cable rope|cable crunch/)?'kneeling':'supine';variant=is(/sit.up/)?'situp':is(/decline/)?'decline':''}
 else if(kind==='chestpress'||kind==='fly'){
  if(is(/close.grip.*bench|tate press/))variant='narrow'
  position=is(/standing|machine chest|pec deck|cable|band press|band fly/)?(is(/machine|pec deck/)?'seated':'standing'):is(/incline/)?'incline':is(/decline/)?'decline':is(/floor/)?'floor':'bench'
 }
 else if(kind==='row'){position=is(/kneeling/)?'kneeling':is(/seated|machine|plate.loaded|cable row/)?'seated':is(/chest.supported|seal|bench.supported/)?'pronebench':'hinged'}
 else if(kind==='pulldown'){position=is(/kneeling/)?'kneeling':'seated'}
 else if(kind==='pullover'&&is(/bench|dumbbell pullover/))position='bench'
 else if(kind==='curl'){
  position=is(/supine|lying/)?'bench':is(/incline/)?'incline':is(/preacher|concentration|seated/)?'seated':is(/spider/)?'pronebench':'standing'
  variant=is(/high.cable|high.pulley/)?'high':is(/preacher|concentration/)?'supported':is(/drag/)?'drag':is(/cross.body/)?'cross':is(/hammer|neutral/)?'neutral':is(/reverse|zottman/)?'reverse':''
 }
 else if(kind==='overhead'&&is(/lying|skull|incline/))position=is(/incline/)?'incline':'bench'
 else if(kind==='press'){position=is(/seated|machine|smith/)?'seated':'standing';variant=is(/arnold/)?'arnold':is(/landmine/)?'landmine':''}
 else if(kind==='lateral'){position=is(/lying/)?'side':is(/seated|machine/)?'seated':'standing';variant=is(/lean.away/)?'lean':is(/behind.body/)?'behind':''}
 else if(kind==='rear'){position=is(/prone w/)?'prone':is(/chest.supported/)?'pronebench':is(/pec deck/)?'seated':is(/dumbbell/)?'hinged':'standing';variant=is(/face pull|prone w/)?'bent':''}
 else if(kind==='legextend')position='seated'
 else if(kind==='legcurl')position=is(/standing/)?'standing':'seated'
 else if(kind==='calf')position=is(/seated/)?'seated':is(/donkey/)?'hinged':'standing'
 else if(kind==='abduct'||kind==='adduct')position=is(/seated/)?'seated':'standing'
 else if(kind==='wrist'||kind==='rotation'){position=is(/behind.back/)?'standing':'seated';variant=g==='wrist_extend'?'reverse':is(/roller/)?'roller':''}
 else if(kind==='hinge')variant=is(/good morning/)?'goodmorning':is(/single.leg/)?'single':is(/b.stance/)?'stagger':is(/pull.through/)?'cable':''
 // Triceps catalog entries that are presses, not elbow pushdowns.
 if(is(/close.grip.*bench press|tate press/)){kind='chestpress';position='bench';variant='narrow'}
 if(is(/leg press calf/)){kind='calfpress';position='recline'}
 return {kind,position,variant,animated:kind!=='still',bar:/barbell|ez bar|smith/i.test(eq),db:/dumbbell/i.test(eq),cable:/cable/i.test(eq),band:/resistance band/i.test(eq),machine:/machines/i.test(eq),plate:/weight plates/i.test(eq),kettle:/kettlebell/i.test(eq),single:!!ex.unilateral||is(/single.arm|single.leg|suitcase|concentration|meadows/),alternate:is(/alternating|walking|bird dog|dead bug/),frontSquat:is(/front squat|goblet/),wide:is(/wide.grip/),neutral:is(/neutral|hammer/),primary:ex.primary,name:n}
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
 const f=(1-cos(t))/2,k=spec.kind,p=spec.position,v=spec.variant
 const push=k==='push',squat=k==='squat',hinge=k==='hinge'||p==='hinged',seated=p==='seated',bench=['bench','incline','decline','floor','recline','pronebench'].includes(p),supine=p==='supine',prone=p==='prone',sideLying=p==='side',kneeling=p==='kneeling',quadruped=p==='quadruped'
 const low=push||supine||prone||sideLying||quadruped||k==='inverted'||k==='plank'||k==='rollout'
 const lean=hinge?(k==='row'||k==='trikick'?.90:.98*f):squat?.40*f:k==='sidebend'?.0:0
 const shin=squat?.42*f:hinge?.12*f:0,thighAngle=squat?1.30*f:hinge?.35*f:0
 const lift=k==='calf'&&!seated?.105*f:0
 const hipY=seated?.56:.15+lift+.44*(cos(shin)+cos(thighAngle))
 let base=V(0,hipY,.44*(sin(shin)-sin(thighAngle))),angle=lean
 if(push){base=V(0,.39-.15*f+(v==='decline'?.17:v==='pike'?.28:0),-.32);angle=v==='pike'?1.87-.20*f:1.32+.14*f}
 else if(p==='floor'||supine){base=V(0,k==='bridge'||k==='hambridge'?.18+.26*f:.16,-.14);angle=-1.57+(k==='crunch'?(v==='situp'?1.05:.48)*f:0)}
 else if(bench){base=V(0,p==='decline'?.53:.54,-.18);angle=p==='incline'?-1.02:p==='decline'?-1.78:p==='recline'?-1.02:p==='pronebench'?1.05:-1.57}
 else if(prone||quadruped){base=V(0,quadruped?.55:k==='plank'?.28:.16,-.30);angle=1.57}
 else if(sideLying){base=V(0,.17,-.15);angle=-1.57}
 else if(kneeling){base=V(0,.57,-.20);angle=k==='nordic'?.80*f:k==='rollout'?.32+1.03*f:k==='crunch'?.65*f:0}
 else if(k==='inverted'){base=V(0,.34+.15*f,-.20);angle=-1.25}
 else if(k==='hang'||k==='kneeraise'){base=V(0,.63+.31*(k==='hang'&&v!=='hold'?f:0),0);angle=0}
 else if(k==='dip'){base=V(0,.97-.26*f,0);angle=.12+.13*f}
 else if(k==='lunge'){base=V(0,1.0-.31*f,0);angle=.13*f}
 else if(k==='step'){base=V(0,1.0+.25*f,0);angle=.13*f}
 else if(k==='bandwalk'){base=V(.14*sin(t),.79,0);angle=.18}
 if(k==='hold'||k==='grip'||k==='hollow'||k==='plank'||v==='hold')base.y+=.006*sin(t*2)
 const bodyRoll=sideLying||v==='side'?Math.PI/2:0
 const Y=V(0,cos(angle),sin(angle)),Z0=V(0,-sin(angle),cos(angle)),X0=V(1,0,0)
 const X=X0.clone().multiplyScalar(cos(bodyRoll)).addScaledVector(Z0,sin(bodyRoll)),Z=Z0.clone().multiplyScalar(cos(bodyRoll)).addScaledVector(X0,-sin(bodyRoll))
 const at=(x,y,z=0)=>base.clone().addScaledVector(X,x).addScaledVector(Y,y).addScaledVector(Z,z)
 // Solve the elbow/knee from endpoints and fixed segment lengths; avoid stretching the avatar.
 function joint(a,b,l1,l2,pole){const axis=b.clone().sub(a);let d=Math.max(.001,axis.length());axis.normalize();const length=Math.min(l1+l2-.002,Math.max(Math.abs(l1-l2)+.002,d));if(Math.abs(length-d)>.001)b.copy(a).addScaledVector(axis,length);d=length;const x=(l1*l1-l2*l2+d*d)/(2*d),h=Math.sqrt(Math.max(0,l1*l1-x*x));const bend=pole.clone().addScaledVector(axis,-pole.dot(axis));if(bend.lengthSq()<.0001)bend.copy(X).addScaledVector(axis,-X.dot(axis));return a.clone().addScaledVector(axis,x).addScaledVector(bend.normalize(),h)}
 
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
 const key=String(side),phase=spec.single&&side===-1?0:spec.alternate&&side===-1?1-f:f
 const hip=at(side*.105,-.055)
 let knee,ankle
 if(push||prone||k==='inverted'){ankle=V(side*.13,v==='decline'?.29:.075,-1.0);knee=joint(hip,ankle,.44,.44,V(0,-1,.05))}
 else if(k==='bridge'||k==='hambridge'){ankle=V(side*.14,.075,.57+(k==='hambridge'?.32*(1-phase):0));if(spec.single&&side===-1)ankle=V(side*.13,.32,.62);knee=joint(hip,ankle,.44,.44,V(0,1,0))}
 else if(k==='deadbug'||k==='reversecrunch'||k==='hollow'){knee=off(hip,side*.018,.32+(k==='hollow'?-.18:0),.28);ankle=off(knee,0,.35*cos(phase*1.5),.35*sin(phase*1.5));if(k==='reversecrunch')knee.add(V(0,.12*phase,-.17*phase))}
 else if(supine||p==='floor'||sideLying){const a=k==='clamshell'&&side===1?.60*phase:0;knee=off(hip,side*.03,.26*sin(a),.42*cos(a));ankle=off(knee,0,.04,.43);if(k==='clamshell')ankle=V(side*.13,.13,.62)}
 else if(k==='legpress'||k==='calfpress'){const a=.65+phase*.68;knee=off(hip,side*.025,.44*sin(a),.44*cos(a));ankle=off(knee,0,.44*sin(a-.78*(1-phase)),.44*cos(a-.78*(1-phase)));if(k==='calfpress')ankle.add(V(0,.06*f,.025*f))}
 else if(bench){knee=off(hip,side*.05,-.13,.41);ankle=off(knee,0,-.43,0)}
 else if(quadruped){knee=off(hip,side*.04,-.44,.01);ankle=off(knee,0,.04,-.43);if(k==='bird'&&side===1){knee=off(hip,0,-.44*cos(phase*1.45),-.44*sin(phase*1.45));ankle=off(knee,0,.07,-.43)}}
 else if(kneeling){knee=V(side*.13,.075,-.10);ankle=off(knee,0,.01,-.44)}
 else if(k==='hang'||k==='kneeraise'||k==='dip'){const a=k==='kneeraise'?1.40*phase:0;knee=off(hip,side*.025,-.44*cos(a),.44*sin(a));ankle=off(knee,0,-.44*cos(a*.65),-.44*sin(a*.35))}
 else if(k==='lunge'){const lateral=v==='lateral',front=side===1;ankle=V(side*(lateral?.15+.32*f:.13),v==='bulgarian'&&!front?.30:.075,lateral?0:front?.37*f:-.39*f);knee=joint(hip,ankle,.44,.44,V(0,0,1))}
 else if(k==='step'){ankle=V(side*.13,side===1?.075+.25*f:.075,.27*(side===1?f:0));knee=joint(hip,ankle,.44,.44,V(0,0,1))}
 else if(k==='bandwalk'){ankle=V(side*(.15+.14*f),.075,0);knee=joint(hip,ankle,.44,.44,V(0,0,1))}
 else if(k==='carry'){const a=.17*sin(t*1.8+side*Math.PI/2);knee=off(hip,side*.02,-.44*cos(a),.44*sin(a));ankle=off(knee,0,-.44,.08*sin(t*1.8+side*Math.PI/2))}
 else if(seated){let a=(k==='legextend'?1.40*phase:k==='legcurl'?-.90*phase:0);const spread=(k==='abduct'?.28*phase:k==='adduct'?.28*(1-phase):0);knee=off(hip,side*(.025+spread),-.01,.40);ankle=off(knee,0,-.44*cos(a)+(k==='calf'?.06*f:0),.44*sin(a))}
 else if(k==='legcurl'){knee=off(hip,side*.025,-.44,0);ankle=off(knee,0,-.44*cos(1.5*phase),-.44*sin(1.5*phase))}
 else if(k==='kickback'){const a=.75*phase;knee=off(hip,side*.025,-.44*cos(a),-.44*sin(a));ankle=off(knee,0,-.44*cos(a),-.44*sin(a))}
 else if(k==='abduct'||k==='adduct'){const a=k==='abduct'?.65*phase:.27-.47*phase;knee=off(hip,side*.44*sin(a),-.44*cos(a),0);ankle=off(knee,side*.44*sin(a),-.44*cos(a),0)}
 else if(k==='hinge'&&v==='single'&&side===-1){knee=off(hip,0,-.44*cos(f*1.2),-.44*sin(f*1.2));ankle=off(knee,0,-.44*cos(f*1.2),-.44*sin(f*1.2))}
 else{knee=off(hip,side*.025,-.44*cos(thighAngle),.44*sin(thighAngle));ankle=off(knee,0,-.44*cos(shin),-.44*sin(shin))}
 segment('short'+key,thigh,hip,hip.clone().lerp(knee,.39),'cloth',1.02,1.02)
 segment('thigh'+key,thigh,hip.clone().lerp(knee,.24),knee,'skin',.98,.98)
 oval('knee'+key,knee,[.055,.059,.057])
 segment('calf'+key,calf,knee,ankle)
 oval('ankle'+key,ankle,[.035,.045,.037])
 oval('foot'+key,off(ankle,0,-.041+(k==='tibialis'?.03*f:0),.055),[.053,.047,.112],'rubber')
 const shoulder=at(side*.205,.48,0)
 let elbow=off(shoulder,side*.037,-.30,.015),wrist=off(elbow,0,-.29,.012)
 if(push||k==='plank'||k==='rollout'||quadruped){const width=v==='narrow'?.13:.24,y=v==='incline'?.27:.06;wrist=V(side*width,y,shoulder.z+.09+(k==='rollout'?.30*f:0));if(k==='bird'&&side===-1)wrist=off(shoulder,0,-.59*cos(phase*1.52),.59*sin(phase*1.52));elbow=joint(shoulder,wrist,.30,.29,V(side*.7,-.2,-1))}
 else if(k==='curl'){const a=2.18*phase;elbow=off(shoulder,side*.035,v==='supported'?-.24:-.30,v==='supported'?.15:v==='drag'?-.10*phase:.025);if(v==='high'){elbow=off(shoulder,side*.28,.02,0);wrist=off(elbow,-side*.25*sin(a),.29*cos(a),0)}else{wrist=off(elbow,v==='cross'?-side*.10*phase:0,-.29*cos(a),.29*sin(a));if(p==='bench'||p==='pronebench')wrist=elbow.clone().addScaledVector(Y,-.29*cos(a)).addScaledVector(Z,.29*sin(a))}}
 else if(k==='chestpress'||k==='fly'){
  const a=(k==='fly'?1.15:1.02)*(1-phase),width=v==='narrow'?.06:.13;
  if(k==='fly'){wrist=shoulder.clone().addScaledVector(X,side*.57*sin(a)).addScaledVector(Z,.57*cos(a));elbow=joint(shoulder,wrist,.30,.29,X.clone().multiplyScalar(side))}
  else{wrist=shoulder.clone().addScaledVector(X,side*(width+.13*(1-phase))).addScaledVector(Z,.22+.34*phase);elbow=joint(shoulder,wrist,.30,.29,X.clone().multiplyScalar(side).addScaledVector(Y,-.35))}
 }
 else if(k==='lateral'||k==='front'){let a=1.42*phase;const axis=k==='front'?Z:X.clone().multiplyScalar(side);elbow=shoulder.clone().addScaledVector(Y,-.30*cos(a)).addScaledVector(axis,.30*sin(a));wrist=elbow.clone().addScaledVector(Y,-.29*cos(a)).addScaledVector(axis,.29*sin(a))}
 else if(k==='press'){let a=.05+1.48*phase;elbow=off(shoulder,side*.30*cos(a),.30*sin(a),v==='landmine'?.12:.04);wrist=off(elbow,side*.015,.285,v==='arnold'?.10*(1-phase):.025)}
 else if(k==='pulldown'){wrist=off(shoulder,side*(spec.wide?.30:.15),.54-.42*phase,.11);elbow=joint(shoulder,wrist,.30,.29,V(side,0,-.30))}
 else if(k==='hang'||k==='kneeraise'){wrist=V(side*(spec.wide?.39:.28),1.71,.10);elbow=joint(shoulder,wrist,.30,.29,V(side,0,-1))}
 else if(k==='dip'){wrist=V(side*.28,.91,0);elbow=joint(shoulder,wrist,.30,.29,V(0,0,-1))}
 else if(k==='overhead'){elbow=shoulder.clone().addScaledVector(Y,.28).addScaledVector(X,-side*.06);wrist=elbow.clone().addScaledVector(Y,.29*cos(1.95*(1-phase))).addScaledVector(Z,-.29*sin(1.95*(1-phase)))}
 else if(k==='pushdown'||k==='trikick'){elbow=off(shoulder,side*.035,-.30,k==='trikick'?-.16:.025);wrist=off(elbow,0,-.29*cos(1.58*(1-phase)),k==='trikick'?-.29*phase:.29*sin(1.58*(1-phase)))}
 else if(k==='row'||k==='inverted'){wrist=shoulder.clone().addScaledVector(Z,.52-.34*phase).addScaledVector(Y,-.10);if(p==='hinged'||p==='pronebench')wrist=off(shoulder,side*.09,-.54+.34*phase,.05-.16*phase);if(k==='inverted')wrist=V(side*.30,.92,.39);elbow=joint(shoulder,wrist,.30,.29,X.clone().multiplyScalar(side).addScaledVector(Z,-1))}
 else if(k==='pullover'){const a=1.35*(1-phase);wrist=shoulder.clone().addScaledVector(Y,.56*sin(a)-.56*cos(a)*phase).addScaledVector(Z,.56*cos(a)*(1-phase));elbow=joint(shoulder,wrist,.30,.29,V(side*.2,0,1))}
 else if(k==='rear'){const a=1.35*phase;wrist=shoulder.clone().addScaledVector(Y,-.55*cos(a)).addScaledVector(X,side*.55*sin(a));if(v==='bent')wrist=shoulder.clone().addScaledVector(X,side*.28).addScaledVector(Z,.12+.20*(1-phase)).addScaledVector(Y,.13*phase);elbow=joint(shoulder,wrist,.30,.29,V(side,0,-.6))}
 else if(k==='external'){elbow=off(shoulder,side*.04,-.30,0);wrist=off(elbow,side*.29*sin(1.25*phase),0,.29*cos(1.25*phase))}
 else if(k==='wrist'||k==='rotation'){elbow=off(shoulder,side*.04,-.25,.04);wrist=off(elbow,0,.02,.29)}
 else if(k==='chop'||k==='pallof'){const a=k==='chop'?(v==='up'?phase:1-phase):.5;wrist=at(.30*(2*a-1)+side*.06,.12+.43*a,.29+.22*f);elbow=joint(shoulder,wrist,.30,.29,V(side,-.3,0))}
 else if(k==='crunch'||k==='reversecrunch'){wrist=at(side*.13,.60,.10);elbow=joint(shoulder,wrist,.30,.29,V(side,-.5,0))}
 else if(k==='deadbug'||k==='hollow'){wrist=shoulder.clone().addScaledVector(Y,.57*phase).addScaledVector(Z,.55*(1-phase));elbow=joint(shoulder,wrist,.30,.29,V(side,0,.3))}
 else if(k==='sidebend'){wrist=off(shoulder,side*.04,-.58+.08*f,0);elbow=joint(shoulder,wrist,.30,.29,V(side,0,0))}
 else if((squat&&spec.bar)||v==='goodmorning'){elbow=off(shoulder,side*.13,-.21,-.12);wrist=off(shoulder,side*.18,.04,spec.frontSquat?.11:-.11)}
 else if(squat&&spec.frontSquat){wrist=at(side*.065,.35,.23);elbow=joint(shoulder,wrist,.30,.29,V(side,-.5,0))}
 else if(k==='bridge'||k==='hambridge'||k==='clamshell'){wrist=off(shoulder,side*.15,-.08,.48);elbow=joint(shoulder,wrist,.30,.29,V(side,0,0))}
 oval('deltoid'+key,shoulder,[.084,.087,.084],'muscle',q)
 segment('upperArm'+key,upperArm,shoulder,elbow)
 oval('elbow'+key,elbow,[.047,.049,.049])
 segment('forearm'+key,forearm,elbow,wrist)
 const handDir=wrist.clone().sub(elbow).normalize(),hand=wrist.clone().addScaledVector(handDir,.044)
 const hq=new T.Quaternion().setFromUnitVectors(up,handDir);if(k==='wrist')hq.multiply(new T.Quaternion().setFromAxisAngle(V(1,0,0),(v==='reverse'?-1:1)*.60*(2*phase-1)));if(k==='rotation'||(k==='curl'&&v==='reverse'))hq.multiply(new T.Quaternion().setFromAxisAngle(up,Math.PI*phase));
 oval('hand'+key,hand,[.039,.066,.027],'skin',hq)
 oval('thumb'+key,off(hand,-side*.032,.004,.012),[.015,.034,.016],'skin',hq)
 hands.push(hand)
 if((spec.db||spec.kettle)&&spec.animated&&!push&&(!spec.single||side===1)){
 const a=off(hand,-.10,0,0),b=off(hand,.10,0,0)
 rod('handle'+key,a,b,.017)
 rod('weighta'+key,off(a,-.035,0,0),off(a,.035,0,0),.065,'rubber')
 rod('weightb'+key,off(b,-.035,0,0),off(b,.035,0,0),.065,'rubber')
 }
 }
 if(spec.bar&&spec.animated&&!push&&hands.length===2&&!spec.single){
 const h=hands[0].clone().lerp(hands[1],.5),a=off(h,-.72,0,0),b=off(h,.72,0,0)
 rod('bar',a,b,.019)
 for(const s of [-1,1]){const p=off(h,s*.59,0,0);rod('plate'+s,off(p,-.035,0,0),off(p,.035,0,0),.127,'rubber')}
 }
 if(seated||bench&&p!=='floor'){block('seat',V(0,.43,-.02),[.47,.075,.42]);block('seatleg',V(0,.205,-.02),[.09,.41,.09],'metal');if(bench){const pad=block('backpad',at(0,.29,-.17),[.42,.75,.08]);pad.quaternion.copy(q)}}
 if(k==='hang'||k==='kneeraise'||k==='inverted'){const height=k==='inverted'?.92:1.76,z=k==='inverted'?.39:.10;rod('pullbar',V(-.60,height,z),V(.60,height,z),.024);for(const d of [-1,1])rod('pullpost'+d,V(d*.64,0,z),V(d*.64,height,z),.028)}
 if(k==='dip'){for(const d of [-1,1]){rod('diprail'+d,V(d*.28,.91,-.35),V(d*.28,.91,.43),.024);rod('dipstand'+d,V(d*.28,0,-.28),V(d*.28,.91,-.28),.028)}}
 if(k==='step'||(push&&v==='incline')||(push&&v==='decline'))block('step',V(0,.13,k==='step'?.30:v==='decline'?-1.0:.48),[.55,.26,.42])
 if(k==='legpress'||k==='calfpress')block('footplate',V(0,1.0,.52+.22*f),[.60,.48,.06],'metal')
 if(k==='rollout'){const h=hands[0].clone().lerp(hands[1],.5);rod('wheel',off(h,-.035,0,0),off(h,.035,0,0),.10,'rubber');rod('wheelrod',off(h,-.23,0,0),off(h,.23,0,0),.018)}
 if(spec.cable||spec.band){for(let j=0;j<hands.length;j++){if(spec.single&&j===0)continue;const h=hands[j],d=j===0?-1:1,high=/pulldown|pushdown|high.to.low|high.cable|high.pulley|overhead/.test(spec.name),anchor=V(d*.62,high?1.77:.10,k==='row'?.88:k==='chestpress'||k==='fly'?-.42:.33);if(spec.cable)rod('pulleycolumn'+j,V(anchor.x,0,anchor.z),V(anchor.x,1.83,anchor.z),.025);rod('cable'+j,anchor,h,.006,spec.band?'rubber':'metal')}}
 if(spec.plate){const h=hands[1];rod('heldplate',off(h,-.028,0,0),off(h,.028,0,0),.12,'rubber')}
 // Center floor and standing movements with enough space for the equipment.
 if(low){cam.position.set(0,1.55,4.4);cam.lookAt(0,.38,-.10)}else{cam.position.set(0,1.5,4.8);cam.lookAt(0,.94,0)}
 
 renderer.render(scene,cam)
 }
 clean=()=>{cancelAnimationFrame(frame);io?.disconnect();geometries.forEach(g=>g.dispose());Object.values(materials).forEach(m=>m.dispose());renderer.dispose();renderer.forceContextLoss();renderer.domElement.remove()}
 paint(0)
 }).catch(()=>{if(!disposed)E(true)})
 return ()=>{disposed=true;clean?.()}
 },[exercise.id])
 return error?<p>3D unavailable on this device.</p>:<><div className="rc-form" ref={host} onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);c.x=e.clientX}} onPointerMove={e=>{if(e.currentTarget.hasPointerCapture(e.pointerId)){c.yaw+=(e.clientX-c.x)*.014;c.x=e.clientX}}}/>{spec.animated&&<div className="rc-segs"><button onClick={()=>{c.play=!c.play;update(x=>x+1)}}>{c.play?'Pause':'Play'}</button><button onClick={()=>{c.rate=c.rate===1?.5:1;update(x=>x+1)}}>{c.rate}× speed</button></div>}<small>{spec.animated?'3D exercise illustration · technique not independently verified':'Personal movement · animation unavailable'} · Drag to rotate</small></>
}
export function LibraryPanel({db,storageKey,history,ids,onCreate,onEdit}){
 const key=storageKey+':bookmarks'
 const [open,O]=useState(false),[query,Q]=useState(''),[filter,F]=useState('All'),[focus,A]=useState(''),[saved,S]=useState(()=>{try{const v=JSON.parse(localStorage.getItem(key));return Array.isArray(v)?v:[]}catch{return []}})
 const list=db.filter(x=>(filter==='All'||(filter==='3D'&&motionSpec(x).animated)||(filter==='Mine'?x.personal:(filter==='Today'?ids:saved).includes(x.id)))&&exerciseSearchText(x).includes(query.trim().toLowerCase()))
 return <section className="glass-panel rc-studio p-4" data-prism-static={open?'list':undefined}><button aria-expanded={open} onClick={()=>O(!open)}><BookOpen size={19}/>Exercise library · {db.length}<ChevronDown size={18}/></button>
 {open&&<><button className="glass-soft rounded-xl p-3 w-full" onClick={onCreate}>+ Create personal exercise</button><input type="search" placeholder="Exercise, muscle or equipment" value={query} onChange={e=>Q(e.target.value)}/><div className="rc-segs rep-library-filters">{['All','Today','3D','Saved','Mine'].map(v=><button key={v} aria-pressed={v===filter} onClick={()=>F(v)}>{v}</button>)}</div>
 {!list.length&&<p>No matching exercises</p>}
 {list.map(x=>{
 const n=Math.max(0,['Chest','Back','Shoulders','Biceps','Triceps','Quads','Hamstrings','Calves'].indexOf(x.primary)),marked=saved.includes(x.id),last=history.find(r=>!String(r.id).startsWith('seed_')&&r.exercises?.some(y=>y.exerciseId===x.id))
 return <div key={x.id}><div className="rc-entry"><button aria-expanded={focus===x.id} onClick={()=>A(focus===x.id?'':x.id)}><i style={{backgroundImage:'url('+(n<4?upper:lower)+')',backgroundPosition:(n%2?100:0)+'% '+(n%4>=2?100:0)+'%'}}/><span>{x.name}{x.personal?' · Personal':''}<small>{x.primary} · {x.tracking&&x.tracking!=='reps'?'Catalog only':x.repRange+' reps'} {motionSpec(x).animated?' · 3D':''}</small></span></button><button data-prism-static="repeated-list-control" aria-label={'Bookmark '+x.name} aria-pressed={marked} onClick={()=>{const v=marked?saved.filter(id=>id!==x.id):saved.concat(x.id);S(v);try{localStorage.setItem(key,JSON.stringify(v))}catch{}}}><Bookmark size={19} fill={marked?'currentColor':'none'}/></button></div>
 {focus===x.id&&<div className="rc-studio p-2">{x.photo&&<img src={x.photo} alt="Personal exercise reference" className="rounded-xl max-h-48 object-contain"/>}{x.personal&&<button className="glass-soft rounded-xl p-2" onClick={()=>onEdit?.(x)}>Edit personal exercise</button>}<Motion key={x.id} exercise={x}/><p>{x.cue}</p>{x.reviewRequired&&<p className="text-xs">Technique notes and procedural motion require review.</p>}{x.tracking&&x.tracking!=='reps'&&<p className="text-xs">Workout logging unavailable for this exercise until its tracking mode or setup is verified.</p>}<small>{(x.requiredEquipment||[x.equipment]).join(' + ')} · {x.restSec}s rest {last?' · Last '+new Date(last.date).toLocaleDateString():''}</small></div>}</div>
 })}</>}</section>
}
export function Briefing({state,day,db,totals,navigate}){
 const activity=muscleActivity(state.history,db,Date.now()),targets=[...new Set(day.items.map(i=>db[i.exerciseId]?.primary).filter(Boolean))],protein=Math.max(0,Math.round(state.profile.proteinTarget-totals.protein))
 return <section className="glass-panel rc-studio p-5"><small>OFFLINE COACH · LAST 7 DAYS</small><h3>{day.name}</h3>{targets.map(m=><div key={m}>{m} · {activity[m]?.sets||0} weighted sets</div>)}<p>{db[day.items[0]?.exerciseId]?.cue}</p><p>{protein?protein+' g left toward today’s protein target.':'Daily protein target reached.'}</p><div className="rc-segs"><button onClick={()=>navigate('workout')}>Train</button><button onClick={()=>navigate('body')}>Muscle load</button><button onClick={()=>navigate('fuel')}>Fuel</button></div></section>
}
