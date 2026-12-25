// REP HUMAN 3D: asset contract, selection and material preparation.
// The final GLB is intentionally local/offline. No remote model or image fallback.
export const REP_HUMAN_GROUPS=['Chest','Back','Shoulders','Biceps','Triceps','Quads','Hamstrings','Glutes','Calves','Abs'];
export function regionOf(mesh){
 const extras=mesh.userData||{};
 const parts=String(mesh.name||'').split('__');
 const group=extras.repMuscleGroup||parts[0];
 if(!REP_HUMAN_GROUPS.includes(group))return null;
 const id=String(extras.repRegion||parts.slice(1).join('__')||'').trim();
 return id?{group,id,label:id.replace(/[_-]+/g,' ')}:null;
}
export function disposeHuman(root){
 const geometries=new Set(),materials=new Set(),textures=new Set();
 root.traverse(o=>{
  if(o.geometry)geometries.add(o.geometry);
  for(const m of (Array.isArray(o.material)?o.material:o.material?[o.material]:[])){
   materials.add(m);
   for(const v of Object.values(m))if(v?.isTexture)textures.add(v);
  }
 });
 geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());textures.forEach(t=>t.dispose());
}
export async function loadRepHuman(T){
 const {GLTFLoader}=await import('three/addons/loaders/GLTFLoader.js');
 const model=(await new GLTFLoader().loadAsync(import.meta.env.BASE_URL+'rep-human/body.glb')).scene;
 const root=new T.Group();
 root.add(model);
 try{
  const bounds=new T.Box3().setFromObject(model),size=bounds.getSize(new T.Vector3());
  if(!Number.isFinite(size.y)||size.y<=0||size.x/size.y<.15||size.x/size.y>1.1)throw new Error('Invalid standing human model');
  const scale=178/size.y, center=bounds.getCenter(new T.Vector3());
  root.scale.setScalar(scale);root.position.set(-center.x*scale,-bounds.min.y*scale,-center.z*scale);
  root.updateMatrixWorld(true);
  const meshes=[],regions=[],groups=new Set(),ids=new Set();
  model.traverse(o=>{
   if(!o.isMesh)return;
   meshes.push(o);
   const region=regionOf(o);if(!region)return;
   groups.add(region.group);ids.add(region.group+':'+region.id);
   regions.push({mesh:o,...region});
  });
  // Do not silently substitute an unsegmented or poorly mapped stock model.
  if(groups.size!==REP_HUMAN_GROUPS.length||ids.size<40)throw new Error('Human GLB must contain 40+ named visible muscle regions across all 10 groups');
  // Apply graphite/pearl-neutral surface to mapped skin while retaining geometry and normal details.
  // Garment, hair, eyes and other unselectable meshes retain their authored materials.
  const oldMaterials=new Set();
  for(const entry of regions){
   const original=Array.isArray(entry.mesh.material)?entry.mesh.material:[entry.mesh.material];
   const adapted=original.map(m=>{
    oldMaterials.add(m);
    return new T.MeshPhysicalMaterial({
     color:0x777980,metalness:.12,roughness:.48,clearcoat:.16,clearcoatRoughness:.45,
     normalMap:m.normalMap||null,normalScale:m.normalScale?.clone()||new T.Vector2(1,1),
     roughnessMap:m.roughnessMap||null,side:m.side
    });
   });
   entry.mesh.material=Array.isArray(entry.mesh.material)?adapted:adapted[0];
  }
  // Original materials can be shared with nonselectable meshes.
  const retained=new Set(),retainedTextures=new Set();
  root.traverse(o=>{for(const m of (Array.isArray(o.material)?o.material:o.material?[o.material]:[])){
   retained.add(m);for(const v of Object.values(m))if(v?.isTexture)retainedTextures.add(v);
  }});
  oldMaterials.forEach(m=>{if(!retained.has(m)){
   for(const v of Object.values(m))if(v?.isTexture&&!retainedTextures.has(v))v.dispose();
   m.dispose();
  }});
  return {root,meshes,regions,regionByMesh:new Map(regions.map(r=>[r.mesh,r]))};
 }catch(error){disposeHuman(root);throw error;}
}
