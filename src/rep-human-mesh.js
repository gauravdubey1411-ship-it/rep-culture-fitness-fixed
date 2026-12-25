// Sculpted MakeHuman/FormLab CC0 asset; source and license in REP-HUMAN-ASSET.md.
// Imported only when BodyLab opens. All geometry and masks are bundled offline.
export const GROUPS={chest:'Chest',core:'Abs',back:'Back',traps:'Back',lowerBack:'Back',shoulders:'Shoulders',biceps:'Biceps',triceps:'Triceps',quads:'Quads',hamstrings:'Hamstrings',glutes:'Glutes',calves:'Calves'};
const decode=(s,Type)=>{const b=atob(s),bytes=Uint8Array.from(b,c=>c.charCodeAt(0));return new Type(bytes.buffer)};
export function splitSides(indices,positions){
 const result=[[],[]];
 for(let i=0;i<indices.length;i+=3){
  const a=indices[i],b=indices[i+1],c=indices[i+2];
  result[positions[a*3]+positions[b*3]+positions[c*3]>=0?0:1].push(a,b,c);
 }
 return result.map(a=>new Uint16Array(a));
}
export async function buildHuman(T,group){
 const {default:data}=await import('./rep-human-data.json');
 const positions=decode(data.positions,Float32Array),normalBytes=decode(data.normals,Int8Array);
 if(positions.length!==data.vertexCount*3||normalBytes.length!==positions.length)throw Error('Invalid human vertex buffers');
 const normals=Float32Array.from(normalBytes,v=>Math.max(-1,v/127));
 const indices=Object.fromEntries(Object.entries(data.indices).map(([k,s])=>[k,decode(s,Uint16Array)]));
 let minY=Infinity,maxY=-Infinity;
 for(const i of indices.body){minY=Math.min(minY,positions[i*3+1]);maxY=Math.max(maxY,positions[i*3+1])}
 const scale=178/(maxY-minY);
 if(!Number.isFinite(scale)||scale<=0)throw Error('Invalid human bounds');
 const positionFor=offset=>{
  const p=new Float32Array(positions.length);
  for(let i=0;i<p.length;i+=3){
   p[i]=(positions[i]+normals[i]*offset)*scale;
   p[i+1]=(positions[i+1]-minY+normals[i+1]*offset)*scale;
   p[i+2]=(positions[i+2]+normals[i+2]*offset)*scale;
  }return new T.BufferAttribute(p,3)
 };
 const attrs=new Map(),norm=new T.BufferAttribute(normals,3),meshes=[],regions=[],occluders=[];
 function part(list,color,offset,region=null){
  if(!list?.length)return;
  if(!attrs.has(offset))attrs.set(offset,positionFor(offset));
  const geo=new T.BufferGeometry();geo.setAttribute('position',attrs.get(offset));geo.setAttribute('normal',norm);geo.setIndex(new T.BufferAttribute(list,1));
  geo.computeBoundingSphere();
  const mat=new T.MeshPhysicalMaterial({color,side:T.DoubleSide,roughness:region?.group==='Glutes'?.72:.46,metalness:.07,clearcoat:.18,clearcoatRoughness:.5,transparent:!!region,opacity:region?0:1,depthWrite:!region});
  const mesh=new T.Mesh(geo,mat);mesh.renderOrder=region?2:0;
  if(region){mesh.name=region.group;mesh.userData.region=region;regions.push(mesh)}else occluders.push(mesh);
  meshes.push(mesh);group.add(mesh);
 }
 // No shirt. Shorts and shoes are the original authored fitted garment surfaces.
 part(indices.body,0x777b83,0);part(indices.eyes,0x686c73,.001);
 part(indices.shorts,0x15171c,.006);part(indices.shortsTrim,0x23252b,.008);
 part(indices.trainerSole,0x25272d,.001);part(indices.trainerUpper,0x32353a,.002);part(indices.trainerTrim,0x3b3e44,.003);
 for(const k of data.groupOrder){
  if(!GROUPS[k])continue;
  const sides=splitSides(indices[k],positions);
  for(let side=0;side<2;side++){
   const label=(side===0?'Left ':'Right ')+({core:'abs',lowerBack:'lower back',traps:'traps'}[k]||k);
   part(sides[side],0x777b83,k==='glutes'?.009:.0035,{group:GROUPS[k],id:k+'-'+side,label});
  }
 }
 if(regions.length<12)throw Error('Missing human muscle masks');
 return {meshes,regions,occluders,dispose(){for(const m of meshes){m.geometry.dispose();m.material.dispose();group.remove(m)}}};
}
