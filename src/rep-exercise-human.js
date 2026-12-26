// Shared CC0 sculpted human surface from Body Lab, with exercise skinning.
// See REP-HUMAN-ASSET.md. Skin weights and joint calibration are provisional.
const decode=(s,Type)=>new Type(Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer)
export async function buildExerciseHuman(T,parent){
 const {default:d}=await import('./rep-human-data.json')
 const source=decode(d.positions,Float32Array),rawNormals=decode(d.normals,Int8Array)
 if(source.length!==d.vertexCount*3||rawNormals.length!==source.length)throw Error('Invalid human buffers')
 const indices=Object.fromEntries(Object.entries(d.indices).map(([k,s])=>[k,decode(s,Uint16Array)]))
 let min=Infinity,max=-Infinity
 for(const i of indices.body){min=Math.min(min,source[i*3+1]);max=Math.max(max,source[i*3+1])}
 const scale=1.78/(max-min),p=new Float32Array(source.length),n=Float32Array.from(rawNormals,v=>Math.max(-1,v/127))
 for(let i=0;i<p.length;i+=3){p[i]=source[i]*scale;p[i+1]=(source[i+1]-min)*scale;p[i+2]=source[i+2]*scale}
 const V=(x,y,z)=>new T.Vector3(x,y,z),origin=V(0,.975,.026)
 const root=new T.Group(),bones=[],rest=[],lookup={},geom=new T.BufferGeometry()
 parent.add(root)
 function add(name,a,b){const bone=new T.Bone();bone.name=name;bone.position.copy(a);root.add(bone);lookup[name]=bones.length;bones.push(bone);rest.push({a,b});return bone}
 add('body',origin,V(0,1.50,.026))
 for(const s of [-1,1]){
  const shoulder=V(s*.230,1.435,.025),elbow=V(s*.390,1.183,.018),wrist=V(s*.535,1.025,.235),hand=V(s*.587,.972,.353)
  const hip=V(s*.113,.944,.025),knee=V(s*.171,.473,.016),ankle=V(s*.206,.067,.011),toe=V(s*.209,.008,.156)
  add('upper'+s,shoulder,elbow);add('fore'+s,elbow,wrist);add('hand'+s,wrist,hand)
  add('thigh'+s,hip,knee);add('shin'+s,knee,ankle);add('foot'+s,ankle,toe)
 }
 const si=new Uint16Array(d.vertexCount*4),sw=new Float32Array(d.vertexCount*4)
 const smooth=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)}
 function along(point,a,b){const ab=b.clone().sub(a);return point.clone().sub(a).dot(ab)/ab.lengthSq()}
 for(let i=0;i<d.vertexCount;i++){
  const x=p[i*3],y=p[i*3+1],z=p[i*3+2],s=x<0?-1:1,ax=Math.abs(x),point=V(x,y,z)
  let weights=[['body',1]]
  if(y<.94&&ax<.33){
   const leg=1-smooth(.80,.99,y),shin=1-smooth(.415,.53,y),foot=1-smooth(.035,.13,y)
   weights=[['body',1-leg],['thigh'+s,leg*(1-shin)],['shin'+s,leg*shin*(1-foot)],['foot'+s,leg*shin*foot]]
  }else if(y>.80&&y<1.56&&ax>.17){
   // Shoulder transition follows the actual surface silhouette.
   const arm=smooth(.175,.305,ax),u=rest[lookup['upper'+s]],v=rest[lookup['fore'+s]]
   const fore=smooth(.75,1.18,along(point,u.a,u.b)),hand=smooth(.76,1.20,along(point,v.a,v.b))
   weights=[['body',1-arm],['upper'+s,arm*(1-fore)],['fore'+s,arm*fore*(1-hand)],['hand'+s,arm*fore*hand]]
  }
  const total=weights.reduce((a,w)=>a+w[1],0)||1
  weights.forEach(([name,w],j)=>{si[i*4+j]=lookup[name];sw[i*4+j]=w/total})
 }
 geom.setAttribute('position',new T.BufferAttribute(p,3));geom.setAttribute('normal',new T.BufferAttribute(n,3))
 geom.setAttribute('skinIndex',new T.BufferAttribute(si,4));geom.setAttribute('skinWeight',new T.BufferAttribute(sw,4))
 // Morph the actual hand surface around a cylindrical grip. No replacement
 // primitive fingers; the rest mesh is retained for unweighted exercises.
 const handAxes={},morphs=[];
 for(const side of [-1,1]){
  const w=rest[lookup['hand'+side]].a,forward=rest[lookup['hand'+side]].b.clone().sub(w).normalize();
  const width=V(side*-.540619,.652322,.531231);width.addScaledVector(forward,-width.dot(forward)).normalize();
  const palm=V(side*-.754066,-.655711,.037786);palm.addScaledVector(forward,-palm.dot(forward)).addScaledVector(width,-palm.dot(width)).normalize();
  handAxes[side]={forward,width,palm};
  const delta=new Float32Array(p.length);
  for(let i=0;i<d.vertexCount;i++){
   if(p[i*3]*side<.47||p[i*3+1]<.80||p[i*3+1]>1.18)continue;
   const v=V(p[i*3],p[i*3+1],p[i*3+2]).sub(w),u=v.dot(forward),a=v.dot(width),b=v.dot(palm);
   if(u<.027||u>.20||Math.abs(a)>.095||Math.abs(b)>.085)continue;
   const thumb=Math.abs(a)>.039&&u<.095,hinge=thumb?.042:.069,rad=thumb?.032:.028;
   const dist=Math.max(0,u-hinge),angle=Math.min(2.85,dist/rad);
   const amount=smooth(.023,.059,u);
   const target=w.clone().addScaledVector(forward,hinge+rad*Math.sin(angle)).addScaledVector(width,a*(1-.18*amount)).addScaledVector(palm,b+rad*(1-Math.cos(angle)));
   const original=v.add(w);if(u>hinge){target.sub(original).multiplyScalar(amount);delta[i*3]=target.x;delta[i*3+1]=target.y;delta[i*3+2]=target.z}
  }
  morphs.push(new T.BufferAttribute(delta,3));
 }
 geom.morphTargetsRelative=true;geom.morphAttributes.position=morphs;
 let soleY=Infinity;for(const i of indices.trainerSole||[]){soleY=Math.min(soleY,p[i*3+1])}
 const groundAnkle=.067-(Number.isFinite(soleY)?soleY:-.099);
 const surfaces=[['body',0x93969a],['eyes',0x53565b],['shorts',0x23252a],['shortsTrim',0x373a40],['trainerUpper',0x373b42],['trainerSole',0x24262a],['trainerTrim',0x46494d]]
 const all=[],materials=[]
 for(const [name,color] of surfaces){const a=indices[name];if(!a?.length)continue;geom.addGroup(all.length,a.length,materials.length);for(const i of a)all.push(i);materials.push(new T.MeshStandardMaterial({color,roughness:.86,metalness:0,side:T.DoubleSide}))}
 geom.setIndex(new T.BufferAttribute(new Uint16Array(all),1))
 const mesh=new T.SkinnedMesh(geom,materials);mesh.frustumCulled=false;root.add(mesh);root.updateMatrixWorld(true)
 const skeleton=new T.Skeleton(bones);mesh.bind(skeleton)
 const rotation=new T.Quaternion(),basis=new T.Matrix4()
 function body(base,X,Y,Z){basis.makeBasis(X,Y,Z);rotation.setFromRotationMatrix(basis);const b=bones[0];b.position.copy(base);b.quaternion.copy(rotation)}
 function aim(name,a,b){const i=lookup[name],bone=bones[i],r=rest[i];const old=r.b.clone().sub(r.a).normalize().applyQuaternion(rotation),next=b.clone().sub(a).normalize()
  bone.position.copy(a);bone.quaternion.setFromUnitVectors(old,next).multiply(rotation)
 }
 function limb(s,hip,knee,ankle,shoulder,elbow,wrist,footFollows=false,gripping=false,handleAxis=V(1,0,0),reverseGrip=false){
  aim('thigh'+s,hip,knee);aim('shin'+s,knee,ankle)
  const foot=bones[lookup['foot'+s]];foot.position.copy(ankle)
  if(footFollows)foot.quaternion.copy(bones[lookup['shin'+s]].quaternion);else foot.quaternion.identity()
  aim('upper'+s,shoulder,elbow);aim('fore'+s,elbow,wrist)
  const hand=bones[lookup['hand'+s]],axes=handAxes[s];hand.position.copy(wrist);
  const direction=wrist.clone().sub(elbow).normalize(),orient=new T.Quaternion().setFromUnitVectors(axes.forward,direction);
  const actualWidth=axes.width.clone().applyQuaternion(orient),wanted=handleAxis.clone().addScaledVector(direction,-handleAxis.dot(direction));
  if(wanted.lengthSq()>1e-6){wanted.normalize();if(wanted.dot(actualWidth)<0)wanted.negate();const twist=Math.atan2(direction.dot(actualWidth.clone().cross(wanted)),actualWidth.dot(wanted));orient.premultiply(new T.Quaternion().setFromAxisAngle(direction,twist))}
  if(gripping&&reverseGrip)orient.premultiply(new T.Quaternion().setFromAxisAngle(direction,Math.PI));
  hand.quaternion.copy(orient);
  mesh.morphTargetInfluences[s===-1?0:1]=gripping?1:0;
  const grip=wrist.clone().addScaledVector(direction,.072).addScaledVector(axes.palm.clone().applyQuaternion(orient),.028);
  return {center:grip,axis:axes.width.clone().applyQuaternion(orient).normalize()};
 }
 return {body,limb,groundAnkle,dispose(){skeleton.dispose();geom.dispose();materials.forEach(m=>m.dispose());parent.remove(root)}}
}
