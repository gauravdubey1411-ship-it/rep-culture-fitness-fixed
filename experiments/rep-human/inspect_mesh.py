"""Inspect real reconstructed geometry; do not publish this unapproved draft."""
import sys,json
from pathlib import Path
import numpy as np
import trimesh
from PIL import Image
import pyrender
out=Path(sys.argv[1])
raw=trimesh.load(out/'0/mesh.glb',force='mesh',process=False)
if len(raw.vertices)<500 or len(raw.faces)<500 or not np.isfinite(raw.vertices).all():
    raise RuntimeError("Invalid reconstructed mesh")
# TripoSR uses X-back, Y-right, Z-up. REP uses Y-up, +Z front.
rotation=np.array([[0,-1,0,0],[0,0,1,0],[-1,0,0,0],[0,0,0,1]],dtype=float)
raw.apply_transform(rotation)
bounds=raw.bounds
height=bounds[1,1]-bounds[0,1]
if height<=0: raise RuntimeError("Invalid vertical bounds")
raw.apply_translation([-(bounds[0,0]+bounds[1,0])/2,-bounds[0,1],-(bounds[0,2]+bounds[1,2])/2])
raw.apply_scale(1.78/height)
raw.export(out/'rep-human-draft.glb')
(out/'mesh-report.json').write_text(json.dumps({'vertices':len(raw.vertices),'faces':len(raw.faces),'bounds':raw.bounds.tolist(),'visual_kind':raw.visual.kind,'status':'draft; requires visual and anatomical verification'},indent=2))
scene=pyrender.Scene(bg_color=[0.035,0.04,0.05,1],ambient_light=[0.6,0.6,0.6])
scene.add(pyrender.Mesh.from_trimesh(raw,smooth=True))
target=np.array([0,.89,0])
up=np.array([0,1,0])
def pose(eye):
    eye=np.array(eye,dtype=float); z=eye-target; z/=np.linalg.norm(z)
    x=np.cross(up,z); x/=np.linalg.norm(x); y=np.cross(z,x)
    a=np.eye(4);a[:3,:3]=np.column_stack([x,y,z]);a[:3,3]=eye;return a
camera=pyrender.OrthographicCamera(xmag=.75,ymag=1.04)
node=scene.add(camera,pose=pose([0,.89,4]))
light=scene.add(pyrender.DirectionalLight(color=[1,1,1],intensity=2.4),pose=pose([2,2.5,4]))
r=pyrender.OffscreenRenderer(720,1000)
try:
    for label,eye in [('front',[0,.89,4]),('side',[4,.89,0]),('back',[0,.89,-4]),('three-quarter',[2.8,.89,2.8])]:
        scene.set_pose(node,pose(eye))
        scene.set_pose(light,pose(np.array(eye)+[1,1.5,0]))
        color,depth=r.render(scene)
        if not (depth>0).any(): raise RuntimeError("Empty render: "+label)
        Image.fromarray(color).save(out/(label+'.png'))
finally: r.delete()
