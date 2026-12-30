import React,{useEffect,useLayoutEffect,useId,useRef,useState} from 'react';

// Authored 2D anatomical illustration; each selectable path is a separate muscle region.
// The halves use mirrored paths, not rectangular overlays or a 3D primitive figure.
const upper=['Chest','Back','Shoulders','Biceps','Triceps','Abs'];
const lower=['Quads','Hamstrings','Glutes','Calves'];
export const BODY_GROUPS=[...upper,...lower];
export const REGION_GROUPS={upper,lower,full:BODY_GROUPS};
export const BODY_VIEW_GROUPS={
 front:['Chest','Shoulders','Biceps','Abs','Quads','Calves'],
 side:['Chest','Back','Shoulders','Biceps','Triceps','Abs','Glutes','Quads','Hamstrings','Calves'],
 back:['Back','Shoulders','Triceps','Glutes','Hamstrings','Calves']
};
export function resolveBodySelection(group,view='front',scope='full'){
 if(!BODY_GROUPS.includes(group))return null;
 const nextScope=REGION_GROUPS[scope]?.includes(group)?scope:'full';
 const nextView=BODY_VIEW_GROUPS[view]?.includes(group)?view:BODY_VIEW_GROUPS.front.includes(group)?'front':'back';
 return {group,view:nextView,scope:nextScope};
}
export function resolveBodyScope(scope,group,view){
 if(!REGION_GROUPS[scope])return null;
 const nextGroup=REGION_GROUPS[scope].includes(group)?group:scope==='lower'?(view==='back'?'Hamstrings':'Quads'):view==='back'?'Back':'Chest';
 return resolveBodySelection(nextGroup,view,scope);
}
export function resolveBodyView(view,group,scope){
 if(!BODY_VIEW_GROUPS[view])return null;
 // Preserve the user's selected muscle when changing viewing direction.
 return {view,group,scope};
}
const crops={full:'0 0 240 462',upper:'0 0 240 235',lower:'0 205 240 257'};
const frontHalf={
 torso:'M119 75 C108 76 105 82 94 85 L78 89 C65 92 58 102 58 116 C59 131 65 144 72 157 L84 184 C88 196 86 209 82 218 L120 230 L120 75 Z',
 arm:'M79 91 C63 89 53 98 50 111 C46 127 46 145 42 159 C40 172 36 189 31 207 L27 225 C23 231 20 240 19 249 L19 260 Q20 264 23 259 L25 249 L24 268 Q26 274 29 268 L32 252 L31 270 Q34 274 37 268 L40 252 L40 263 Q43 267 45 260 L46 243 Q50 235 46 228 L55 207 C62 191 66 174 69 160 C74 149 79 138 82 127 Z',
 leg:'M84 236 C71 249 73 273 77 293 L85 323 C88 335 85 346 84 356 C82 374 88 397 92 415 L91 434 Q81 445 78 450 Q80 455 90 455 L106 455 Q112 452 110 445 L108 434 C113 406 117 382 115 362 L112 337 C113 322 118 294 118 270 L120 241 Z',
 delt:'M76 93 C63 92 55 103 54 116 C53 127 58 137 64 139 C72 133 78 123 82 112 C83 103 80 97 76 93 Z',
 pec:'M117 94 C106 88 92 91 82 99 C81 111 74 122 74 130 C78 140 92 145 103 143 C112 142 117 135 117 126 Z',
 bicep:'M67 140 C61 140 55 149 52 161 C50 170 53 177 59 178 C66 174 70 162 73 151 Q74 144 67 140 Z',
 fore:'M51 179 C46 185 43 197 39 211 L35 229 M60 180 C60 194 52 210 46 225',
 oblique:'M77 143 C82 148 87 155 91 166 L94 184 L91 207 C85 204 84 195 82 185 L74 163 Q71 151 77 143 Z',
 abs1:'M118 146 Q107 143 98 147 Q95 155 98 165 Q107 169 118 165 Z',
 abs2:'M118 169 Q108 166 98 169 Q96 178 99 187 Q108 191 118 186 Z',
 abs3:'M118 190 Q107 187 100 191 Q99 202 104 211 Q111 214 118 208 Z',
 quadOuter:'M86 244 C76 256 78 275 83 296 L92 324 Q96 329 99 320 C98 301 94 286 96 270 Q96 254 100 245 Z',
 quadMid:'M102 245 C97 262 98 285 103 305 Q107 318 110 315 C114 298 115 277 114 257 Q111 247 102 245 Z',
 quadInner:'M108 292 C105 308 104 320 98 329 Q100 337 107 333 C113 325 115 314 115 300 Q113 292 108 292 Z',
 calf:'M92 346 C86 357 88 376 94 394 L98 412 Q101 418 102 406 C105 386 108 365 104 350 Q100 341 92 346 Z'
};
const backHalf={
 trap:'M119 78 C111 78 105 84 95 87 L79 94 C82 103 89 108 99 112 L117 129 Z',
 lat:'M81 113 C91 115 105 121 115 132 L111 169 C106 180 101 191 94 198 C88 188 88 174 81 161 C73 145 73 125 81 113 Z',
 lowerBack:'M117 146 C108 159 104 174 102 188 L99 207 Q107 213 117 212 Z',
 rearDelt:'M76 94 C64 92 55 103 54 116 C53 126 57 135 64 139 C73 133 79 123 81 112 C83 103 80 98 76 94 Z',
 tri:'M67 138 C60 138 55 145 52 156 C48 167 50 177 56 179 C64 178 68 168 73 154 Q75 144 67 138 Z',
 glute:'M86 213 C95 207 110 208 118 219 L118 244 C108 255 93 254 83 243 Q78 227 86 213 Z',
 hamOuter:'M84 249 C76 268 80 289 88 311 L95 329 Q101 332 102 322 L96 281 Q95 263 97 250 Z',
 hamInner:'M99 251 C96 270 101 292 105 310 L108 329 Q113 333 114 320 L117 270 Q115 258 111 251 Z',
 calfOuter:'M91 344 C84 354 87 374 93 391 L100 406 Q105 402 104 390 L102 355 Q98 343 91 344 Z',
 calfInner:'M106 345 C102 353 104 374 108 391 Q111 401 113 391 L116 368 Q115 352 110 346 Z'
};
const sideShape='M121 13 C105 13 96 24 96 39 L91 48 L98 52 L99 62 Q105 68 114 65 L116 80 C104 88 96 100 96 116 L99 137 Q103 151 99 172 L96 195 Q91 210 100 229 C88 247 92 271 99 295 L108 322 Q111 335 107 348 C102 366 109 392 116 416 L116 433 L101 445 Q97 453 108 454 L134 454 Q143 454 140 445 L133 433 C138 404 143 379 137 358 L132 336 C134 321 145 291 145 268 Q145 244 136 229 C144 215 148 196 140 178 Q133 162 138 143 L144 120 C148 103 139 87 127 81 L126 66 Q139 58 140 43 C141 27 134 14 121 13 Z';
const sideArm='M132 91 C146 91 152 105 150 121 L145 157 Q143 170 146 181 L151 211 L149 230 Q154 241 149 254 L145 265 Q142 268 141 263 L142 251 L138 270 Q135 273 134 267 L135 248 L131 263 Q127 266 127 260 L128 239 L132 226 L129 206 L124 180 Q119 167 124 151 L121 119 Q118 102 132 91 Z';
function AnatomySvg({view,scope,group,onSelect}){
 const id=useId().replace(/[^a-zA-Z0-9]/g,'');
 const url=n=>'url(#'+id+n+')';
 const skin=url('skin'),shade=url('shade'),shorts=url('shorts');
 const region=(name,d,key,fill=shade)=>{const active=group===name,visible=REGION_GROUPS[scope].includes(name);return <path key={key} d={d} data-muscle={name} fill={active?url('ice'):fill} stroke={active?'#87b9d5':'#727a83'} strokeWidth={active?'.85':'.55'} strokeLinejoin="round" role={visible?'button':undefined} tabIndex={visible?0:undefined} aria-label={visible?name:undefined} aria-pressed={visible?active:undefined} onClick={visible?()=>onSelect(name):undefined} onKeyDown={visible?e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();onSelect(name)}}:undefined} style={{cursor:visible?'pointer':'default',outlineOffset:2}}/>};
 const line=(d,key,opacity=.65)=> <path key={key} d={d} fill="none" stroke="#747c85" strokeWidth=".7" strokeLinecap="round" opacity={opacity} pointerEvents="none"/>;
 const side=view==='side',rear=view==='back',h=frontHalf,b=backHalf;
 const half=sign=><g key={sign} transform={sign===1?undefined:'translate(240 0) scale(-1 1)'}>
  <path d={h.leg} fill={skin} stroke="#89919a" strokeWidth=".7"/>
  <path d={h.torso} fill={skin} stroke="#89919a" strokeWidth=".7"/>
  <path d={h.arm} fill={skin} stroke="#89919a" strokeWidth=".7"/>
  {rear?<>{region('Back',b.trap,'trap')}{region('Back',b.lat,'lat')}{region('Back',b.lowerBack,'lumbar')}{region('Shoulders',b.rearDelt,'deltoid')}{region('Triceps',b.tri,'triceps')}{region('Hamstrings',b.hamOuter,'ham1')}{region('Hamstrings',b.hamInner,'ham2')}{region('Calves',b.calfOuter,'calf1')}{region('Calves',b.calfInner,'calf2')}{line('M103 404 L104 433','achilles')}{line('M52 179 Q48 194 42 220','forearm')}</>:<>{region('Shoulders',h.delt,'delt')}{region('Chest',h.pec,'pec')}{region('Biceps',h.bicep,'biceps')}{region('Abs',h.oblique,'oblique')}{region('Abs',h.abs1,'abs1')}{region('Abs',h.abs2,'abs2')}{region('Abs',h.abs3,'abs3')}{region('Quads',h.quadOuter,'quad1')}{region('Quads',h.quadMid,'quad2')}{region('Quads',h.quadInner,'quad3')}{region('Calves',h.calf,'calf')}{line(h.fore,'forearm')}{line('M92 331 Q99 339 107 334 M99 345 L102 417','knee')}</>}
  <path d="M83 212 Q101 216 120 217 L120 245 Q116 248 116 255 L84 252 Q77 235 83 212Z" fill={shorts} stroke="#30343a" strokeWidth=".8"/>
  {rear&&region('Glutes',b.glute,'glutes',shorts)}
  {line('M84 217 Q102 223 120 222 M85 248 L115 251','short-seam',.45)}
  {line('M94 437 L92 450 M100 438 L101 452 M106 439 L107 452','toes',.45)}
 </g>;
 return <svg className="rep-body-svg" viewBox={crops[scope]} preserveAspectRatio="xMidYMid meet" aria-label={view+' anatomical muscle map, '+scope+' body'} role="group">
 <defs>
  <linearGradient id={id+'skin'} x1="0" y1="0" x2="1" y2=".2"><stop stopColor="#9ba3ac"/><stop offset=".42" stopColor="#e3e7eb"/><stop offset=".78" stopColor="#b9c0c8"/><stop offset="1" stopColor="#969fa8"/></linearGradient>
  <linearGradient id={id+'shade'} x1="0" y1="0" x2=".8" y2="1"><stop stopColor="#e2e6ea"/><stop offset=".46" stopColor="#c4cbd1"/><stop offset="1" stopColor="#909aa5"/></linearGradient>
  <radialGradient id={id+'ice'} cx=".48" cy=".38" r=".8"><stop stopColor="#e8f7ff"/><stop offset=".52" stopColor="#b9e2f5"/><stop offset="1" stopColor="#78a9c3"/></radialGradient>
  <linearGradient id={id+'shorts'} x1="0" y1="0" x2="1" y2="1"><stop stopColor="#363a40"/><stop offset="1" stopColor="#24282e"/></linearGradient>
 </defs>
 {side?<g>
  <path d={sideShape} fill={skin} stroke="#89919a" strokeWidth=".8"/>
  {region('Chest','M105 91 Q97 103 98 117 L105 131 Q115 134 123 125 L124 102 Q119 93 105 91Z','pec')}
  {region('Back','M132 94 Q143 102 145 118 L138 145 Q133 163 139 178 L132 190 Q122 179 124 161 L127 131 Z','lat')}
  {region('Abs','M103 135 Q112 136 122 132 L123 175 Q118 190 109 202 L99 195 Q105 173 102 152Z','abs')}
  {region('Quads','M104 246 C91 260 98 282 106 303 L114 325 Q122 323 120 308 L116 268 Q116 251 104 246Z','quad')}
  {region('Hamstrings','M130 245 Q145 251 141 273 L132 308 Q128 326 123 325 L123 283 Q119 260 130 245Z','ham')}
  {region('Calves','M126 346 Q142 353 137 378 L128 406 Q125 413 121 405 L119 367 Q119 350 126 346Z','calf')}
  <path d="M97 207 Q115 213 138 205 L143 246 Q126 255 99 251 Q93 234 97 207Z" fill={shorts} stroke="#30343a" strokeWidth=".8"/>
  {region('Glutes','M129 211 Q142 211 145 230 Q147 244 137 248 L126 244 Q122 226 129 211Z','glute',shorts)}
  {line('M99 214 Q118 221 139 213 M101 247 L137 247','seam',.45)}
  <path d={sideArm} fill={skin} stroke="#89919a" strokeWidth=".8"/>
  {region('Shoulders','M132 93 C119 96 119 108 122 122 Q132 134 145 125 C153 115 148 97 132 93Z','delt')}
  {region('Biceps','M124 130 Q132 132 132 147 L129 164 Q122 167 121 157 L122 143 Z','biceps')}
  {region('Triceps','M138 131 Q148 128 148 141 L144 163 Q140 170 135 163 L134 146Z','triceps')}
  {line('M129 183 L137 222 M142 182 L145 218 M106 329 Q118 337 130 330 M126 405 L129 432','tendons')}
  {line('M99 39 L107 39 M99 55 L105 56 M121 35 Q131 37 126 47 Q120 49 120 43','face')}
 </g>:<g>
  <path d="M109 64 L108 78 Q104 84 95 87 L120 100 L145 87 Q136 84 132 78 L131 64 Z" fill={skin} stroke="#89919a" strokeWidth=".7"/>
  <path d="M103 37 Q98 32 98 41 L101 50 Q104 53 106 48 L134 48 Q137 53 140 50 L142 41 Q142 32 137 37 L137 31 C137 18 129 11 120 11 C111 11 103 18 103 31 Z" fill={skin} stroke="#89919a" strokeWidth=".7"/>
  <path d="M103 35 Q102 51 108 61 L114 68 Q120 72 126 68 L132 61 Q138 51 137 35 L135 25 Q120 18 105 25 Z" fill={skin}/>
  {half(1)}{half(-1)}
  {!rear&&<>{line('M107 37 Q111 34 115 37 M125 37 Q129 34 133 37 M120 39 L118 48 L122 48 M115 56 Q120 58 125 56','face',.85)}{line('M108 41 L114 41 M126 41 L132 41','eyes')}{line('M120 99 L120 209','sternum',.5)}{line('M119 211 L121 211','navel',.9)}</>}
  {rear&&line('M120 79 L120 210','spine',.65)}
 </g>}
 </svg>
}
const groupByName={
 pectoralis:'Chest',pectoralis_major:'Chest',chest:'Chest',latissimus_dorsi:'Back',trapezius:'Back',erector_spinae:'Back',back:'Back',deltoid:'Shoulders',shoulders:'Shoulders',biceps_brachii:'Biceps',biceps:'Biceps',triceps_brachii:'Triceps',triceps:'Triceps',rectus_abdominis:'Abs',external_oblique:'Abs',abs:'Abs',quadriceps:'Quads',quads:'Quads',hamstrings:'Hamstrings',gluteus_maximus:'Glutes',glutes:'Glutes',gastrocnemius:'Calves',soleus:'Calves',calves:'Calves'
};
export function namedMuscleGroup(mesh){
 const explicit=mesh?.userData?.muscleGroup;
 if(BODY_GROUPS.includes(explicit))return explicit;
 const name=String(mesh?.name||'').toLowerCase().replace(/[. -]+/g,'_').replace(/^(left|right|l|r)_/,'').replace(/_(left|right|l|r|\d+)$/,'');
 return groupByName[name]||null;
}
// Load the packaged sculpted surface first; retain the SVG only for WebGL failure.
function OptionalBodyGlb({view,scope,group,onSelect,onReady}){
 const host=useRef(null),api=useRef(null),latest=useRef({view,scope,group,onSelect,onReady});
 latest.current={view,scope,group,onSelect,onReady};
 useEffect(()=>{
  let alive=true,dispose=()=>{};const abort=new AbortController();
  async function start(){
   const [T,{buildHuman}]=await Promise.all([import('three'),import('./rep-human-mesh.js')]);
   if(!alive||!host.current)return;
   const scene=new T.Scene(),pivot=new T.Group(),model=new T.Group();
   scene.add(pivot);pivot.add(model);
   // Prefer the approved named-muscle GLB when supplied. The existing
   // licensed sculpt remains an interim renderer, not the approved target.
   let human=null,engine='bundled-sculpt';
   try{
    const response=await fetch(import.meta.env.BASE_URL+'models/body.glb',{signal:abort.signal});
    if(response.ok){
     const bytes=await response.arrayBuffer();
     if(bytes.byteLength>=20&&new DataView(bytes).getUint32(0,true)===0x46546c67){
      const {GLTFLoader}=await import('three/addons/loaders/GLTFLoader.js');
      const gltf=await new GLTFLoader().parseAsync(bytes,import.meta.env.BASE_URL+'models/');
      const meshes=[],regions=[],resources=new Set();
      gltf.scene.traverse(o=>{if(!o.isMesh)return;meshes.push(o);resources.add(o.geometry);for(const m of Array.isArray(o.material)?o.material:[o.material]){resources.add(m);for(const v of Object.values(m))if(v?.isTexture)resources.add(v)}const g=namedMuscleGroup(o);if(g){o.userData.region={group:g};regions.push(o)}});
      const release=()=>{for(const o of resources)o?.dispose?.();model.remove(gltf.scene)};
      if(BODY_GROUPS.every(g=>regions.some(o=>o.userData.region.group===g))){
       for(const o of meshes){const mat=new T.MeshStandardMaterial({color:/short|garment|shoe/i.test(o.name)?0x30343a:0xaeb6be,roughness:.87,metalness:0});resources.add(mat);o.material=mat}
       model.add(gltf.scene);human={meshes,regions,occluders:meshes,dispose:release};engine='segmented-glb';
      }else release();
     }
    }
   }catch(e){if(abort.signal.aborted)return}
   if(!alive)return;
   if(!human)human=await buildHuman(T,model);
   const cleanupModel=()=>human.dispose();
   dispose=cleanupModel;
   if(!alive||!host.current){cleanupModel();dispose=()=>{};return}
   const allMeshes=human.meshes,regions=human.regions.map(mesh=>({mesh,group:mesh.userData.region.group,material:mesh.material}));
   if(BODY_GROUPS.some(g=>!regions.some(r=>r.group===g)))throw Error('Missing muscle group');
   const box=new T.Box3().setFromObject(model),size=box.getSize(new T.Vector3()),center=box.getCenter(new T.Vector3());
   if(!(size.y>0&&Number.isFinite(size.y)))throw Error('Invalid human bounds');
   model.position.sub(center);pivot.scale.setScalar(2/size.y);
   scene.add(new T.HemisphereLight(0xffffff,0x7c828e,1.6));
   const light=new T.DirectionalLight(0xffffff,2.4);light.position.set(3,4,5);scene.add(light);
   const rim=new T.DirectionalLight(0xffffff,1.1);rim.position.set(-3,1,-3);scene.add(rim);
   const renderer=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'});renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.5));
   const camera=new T.OrthographicCamera(-1,1,1.15,-1.15,.01,30);camera.position.z=6;
   const canvas=renderer.domElement,element=host.current;canvas.dataset.engine=engine;element.appendChild(canvas);canvas.style.cssText='width:100%;height:100%;display:block;touch-action:pan-y';
   let zoom=1,drag,ro;
   const draw=()=>renderer.render(scene,camera);
   function paint(){const p=latest.current;for(const r of regions){const active=r.group===p.group;if(engine==='segmented-glb'){r.material.color.set(active?0x9bc9df:0xaeb6be);r.material.opacity=1}else{r.material.color.set(0x9bc9df);r.material.opacity=active?.82:0}r.material.emissive.set(0x000000);r.material.emissiveIntensity=0}draw()}
   function resize(){const w=element.clientWidth,h=element.clientHeight;if(!w||!h)return;const p=latest.current,span=p.scope==='full'?1.13:.63;const half=Math.max(span,1.0*h/w);camera.left=-half*w/h;camera.right=half*w/h;camera.top=half;camera.bottom=-half;camera.position.y=p.scope==='upper'?.48:p.scope==='lower'?-.48:0;camera.zoom=zoom;camera.updateProjectionMatrix();renderer.setSize(w,h,false);draw()}
   function orient(){pivot.rotation.y=({front:0,side:Math.PI/2,back:Math.PI})[latest.current.view];zoom=1;resize();paint()}
   const down=e=>{canvas.setPointerCapture(e.pointerId);drag={x:e.clientX,y:e.clientY,yaw:pivot.rotation.y}};
   const move=e=>{if(drag&&canvas.hasPointerCapture(e.pointerId)){pivot.rotation.y=drag.yaw+(e.clientX-drag.x)*.012;draw()}};
   const up=e=>{const d=drag;drag=null;if(!d||Math.hypot(e.clientX-d.x,e.clientY-d.y)>7)return;const rect=canvas.getBoundingClientRect(),ray=new T.Raycaster();scene.updateMatrixWorld(true);camera.updateMatrixWorld(true);ray.setFromCamera(new T.Vector2(2*(e.clientX-rect.left)/rect.width-1,1-2*(e.clientY-rect.top)/rect.height),camera);const hit=ray.intersectObjects(allMeshes,false)[0],r=hit&&regions.find(x=>x.mesh===hit.object);if(r&&REGION_GROUPS[latest.current.scope].includes(r.group))latest.current.onSelect(r.group)};
   const wheel=e=>{e.preventDefault();zoom=Math.max(.85,Math.min(2.5,zoom*Math.exp(-e.deltaY*.001)));resize()};
   const lost=e=>{e.preventDefault();latest.current.onReady(false);dispose();dispose=()=>{}};
   dispose=()=>{ro?.disconnect();api.current=null;canvas.removeEventListener('pointerdown',down);canvas.removeEventListener('pointermove',move);canvas.removeEventListener('pointerup',up);canvas.removeEventListener('wheel',wheel);canvas.removeEventListener('webglcontextlost',lost);canvas.remove();renderer.dispose();cleanupModel()};
   canvas.addEventListener('pointerdown',down);canvas.addEventListener('pointermove',move);canvas.addEventListener('pointerup',up);canvas.addEventListener('wheel',wheel,{passive:false});canvas.addEventListener('webglcontextlost',lost);
   ro=new ResizeObserver(resize);ro.observe(element);api.current={orient,paint};latest.current.onReady(true);orient();
  }
  start().catch(()=>{dispose();dispose=()=>{};if(alive)latest.current.onReady(false)});
  return()=>{alive=false;abort.abort();dispose()};
 },[]);
 useEffect(()=>{api.current?.orient()},[view,scope]);
 useEffect(()=>{api.current?.paint()},[group]);
 return <div ref={host} className="rep-body-glb" aria-label="Interactive segmented 3D anatomy"/>;
}
export function BodyMap({view,scope,group,onSelect,onView,onScope}){
 const [glb,setGlb]=useState(false),viewer=useRef(null);
 // Keep the entire selection row in the usable viewport on ordinary phones.
 // On exceptionally short screens the scroll container still reserves the dock.
 useLayoutEffect(()=>{
  const node=viewer.current,scroll=node?.closest('.rep-page-scroll'),dock=document.querySelector('.rep-prism-dock'),label=node?.closest('.reference-body')?.querySelector('.rep-body-selected');
  if(!node||!scroll||!label)return;
  let frame=0,initial=true;
  const fit=()=>{
   const dockRect=dock?.getBoundingClientRect(),reserve=dockRect?.height>0?Math.max(104,Math.ceil(window.innerHeight-dockRect.top+12)):104;
   scroll.style.setProperty('--rep-body-dock-reserve',reserve+'px');
   const scrollRect=scroll.getBoundingClientRect(),mapRect=node.getBoundingClientRect(),labelRect=label.getBoundingClientRect();
   const top=mapRect.top-scrollRect.top+scroll.scrollTop,tail=labelRect.bottom-mapRect.bottom;
   const available=Math.floor(scroll.clientHeight-reserve-top-tail-12),height=Math.max(142,Math.min(430,available));
   node.style.setProperty('--rep-body-map-height',height+'px');
   if(initial){initial=false;frame=requestAnimationFrame(()=>{
    const bottom=Math.min(scroll.getBoundingClientRect().bottom,(dock?.getBoundingClientRect().top??Infinity)-12);
    const overflow=label.getBoundingClientRect().bottom-bottom+12;
    if(overflow>0&&scroll.scrollTop<2)scroll.scrollTop+=overflow;
   })}
  };
  fit();const obs=typeof ResizeObserver==='undefined'?null:new ResizeObserver(fit);obs?.observe(scroll);obs?.observe(label);if(dock)obs?.observe(dock);window.addEventListener('resize',fit);
  return()=>{cancelAnimationFrame(frame);obs?.disconnect();window.removeEventListener('resize',fit);scroll.style.removeProperty('--rep-body-dock-reserve')};
 },[view,scope,group,glb]);

 return <>
  <div className="pro-tabs rep-body-scope-tabs" style={{display:'grid',gridTemplateColumns:'repeat(3,minmax(0,1fr))',gap:4,width:'100%',minWidth:0,boxSizing:'border-box'}}>{[['full','Full body'],['upper','Upper body'],['lower','Lower body']].map(([v,n])=><button type="button" key={v} aria-pressed={scope===v} style={{padding:"10px 8px",borderRadius:999,width:'100%',minWidth:0,minHeight:44,whiteSpace:"normal",overflowWrap:"normal",boxSizing:"border-box",fontSize:"clamp(11px,3vw,12px)",lineHeight:1.2,textAlign:'center'}} onClick={()=>onScope(v)}>{n}</button>)}</div>
  <div ref={viewer} className="rep-body-model" data-viewer={glb?'glb':'svg'}>
   {!glb&&<AnatomySvg view={view} scope={scope} group={group} onSelect={onSelect}/>}
   <OptionalBodyGlb view={view} scope={scope} group={group} onSelect={onSelect} onReady={setGlb}/>
  </div>
  <small className="block text-center mb-3">{glb?'Drag to rotate · Tap a muscle':BODY_VIEW_GROUPS[view].includes(group)?'Tap a muscle · Anatomical illustration':group+' is not visible from this view · Change view'}</small>
  <div className="prism-line">{['front','side','back'].map(v=><button type="button" key={v} className="glass-soft" style={{minHeight:44}} aria-pressed={view===v} onClick={()=>onView(v)}>{v}</button>)}</div>
 </>;
}
