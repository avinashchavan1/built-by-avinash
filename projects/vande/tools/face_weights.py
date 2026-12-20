"""blender -b -P tools/face_weights.py -- /path/to/Rocketbox-sources"""
import bpy,sys,json
from pathlib import Path
for f in Path(sys.argv[-1]).glob('*_facial.fbx'):
 bpy.ops.wm.read_factory_settings(use_empty=True)
 bpy.ops.import_scene.fbx(filepath=str(f),use_anim=False)
 mesh=next(o for o in bpy.context.scene.objects if o.type=='MESH')
 path=Path('public/people')/(f.stem.replace('_facial','')+'.json')
 rig=json.loads(path.read_text())
 lookup={}
 for v in mesh.data.vertices:
  x,y,z=mesh.matrix_world@v.co
  lookup[round(x,5),round(z,5),round(-y,5)]=v
 face=[]
 for i,p in enumerate(zip(*[iter(rig['p'])]*3)):
  v=lookup[p]
  w={mesh.vertex_groups[g.group].name[7:]:g.weight for g in v.groups}
  def weight(name):
   return sum(a for n,a in w.items() if name in n)
  lid=weight('EyeBlinkBottom')*.0035-weight('EyeBlinkTop')*.011
  brow=weight('Eyebrow')*.0022
  mouth=weight('MouthCorner')*.0018
  if abs(lid)+brow+mouth>.00004:face.append([i,round(lid,6),round(brow,6),round(mouth,6)])
 rig['face']=face
 path.write_text(json.dumps(rig,separators=(',',':')))
 print('FACE',f.name,len(face))
