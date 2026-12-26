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
 const surfaces=[['body',0xb9b9bc],['eyes',0x828288],['shorts',0x1b1c20],['shortsTrim',0x282a30],['trainerUpper',0x25272b],['trainerSole',0x94969a],['trainerTrim',0x3d4045]]
 const all=[],materials=[]
 for(const [name,color] of surfaces){const a=indices[name];if(!a?.length)continue;geom.addGroup(all.length,a.length,materials.length);for(const i of a)all.push(i);materials.push(new T.MeshPhysicalMaterial({color,roughness:name==='body'?.72:name.startsWith('shorts')?.9:.77,metalness:0,clearcoat:name==='body'?.055:0,clearcoatRoughness:.72,side:T.DoubleSide}))}
 geom.setIndex(new T.BufferAttribute(new Uint16Array(all),1))
 const mesh=new T.SkinnedMesh(geom,materials);mesh.frustumCulled=false;root.add(mesh);root.updateMatrixWorld(true)
 const skeleton=new T.Skeleton(bones);mesh.bind(skeleton)
 const rotation=new T.Quaternion(),basis=new T.Matrix4()
 function body(base,X,Y,Z){basis.makeBasis(X,Y,Z);rotation.setFromRotationMatrix(basis);const b=bones[0];b.position.copy(base);b.quaternion.copy(rotation)}
 function aim(name,a,b){const i=lookup[name],bone=bones[i],r=rest[i];const old=r.b.clone().sub(r.a).normalize().applyQuaternion(rotation),next=b.clone().sub(a).normalize()
  bone.position.copy(a);bone.quaternion.setFromUnitVectors(old,next).multiply(rotation)
 }
 function limb(s,hip,knee,ankle,shoulder,elbow,wrist,footFollows=false){
  aim('thigh'+s,hip,knee);aim('shin'+s,knee,ankle)
  const foot=bones[lookup['foot'+s]];foot.position.copy(ankle)
  if(footFollows)foot.quaternion.copy(bones[lookup['shin'+s]].quaternion);else foot.quaternion.identity()
  aim('upper'+s,shoulder,elbow);aim('fore'+s,elbow,wrist)
  const hand=bones[lookup['hand'+s]];hand.position.copy(wrist);hand.quaternion.copy(bones[lookup['fore'+s]].quaternion)
 }
 // Local palm attachment follows the same hand bone as the skinned mesh.
 // The present hand geometry still lacks independent finger joints.
 const gripAnchors=new Map()
 for(const side of [-1,1]){
  const index=lookup['hand'+side],bone=bones[index],r=rest[index]
  const palm=r.b.clone().sub(r.a).multiplyScalar(.52)
  const along=r.b.clone().sub(r.a).normalize()
  const across=V(1,0,0).addScaledVector(along,-along.x).normalize()
  const anchor=new T.Group();anchor.name='dumbbell-grip-'+side
  anchor.position.copy(palm);anchor.quaternion.setFromUnitVectors(V(1,0,0),across)
  bone.add(anchor);gripAnchors.set(side,anchor)
 }
 return {body,limb,handGrip:side=>gripAnchors.get(side),dispose(){skeleton.dispose();geom.dispose();materials.forEach(m=>m.dispose());parent.remove(root)}}
}
