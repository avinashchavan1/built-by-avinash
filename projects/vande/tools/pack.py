# blender -b -P pack.py -- <directory of Rocketbox facial FBX and TGA files> <output>
import bpy,sys,glob,os,json
src,dest=sys.argv[-2:]
for file in sorted(glob.glob(src+'/*_facial.fbx')):
 bpy.ops.wm.read_factory_settings(use_empty=True)
 bpy.ops.import_scene.fbx(filepath=os.path.abspath(file),use_anim=False)
 mesh=next(o for o in bpy.context.scene.objects if o.type=='MESH')
 arm=next(o for o in bpy.context.scene.objects if o.type=='ARMATURE')
 data=mesh.data;data.calc_loop_triangles()
 names=['Pelvis','Spine','Head']+[side+' '+b for side in 'LR' for b in ['UpperArm','Forearm','Hand','Thigh','Calf','Foot']]
 def xyz(v):return [round(a,5) for a in (v.x,v.z,-v.y)]
 joints={n:xyz(arm.matrix_world@arm.data.bones['Bip01 '+n].head_local) for n in names}
 def joint(n):
  b=arm.data.bones.get(n)
  while b and b.name[6:] not in names:b=b.parent
  return names.index(b.name[6:]) if b else 0
 weights=[]
 for v in data.vertices:
  w={}
  for g in v.groups:
   k=joint(mesh.vertex_groups[g.group].name);w[k]=w.get(k,0)+g.weight
  top=sorted(w.items(),key=lambda x:-x[1])[:4]
  weights.append((top+[(0,0)]*4)[:4])
 verts=[];ids=[];uv=[];normal=[];skin=[];weight=[];groups=[];seen={}
 for m,mat in enumerate(data.materials):
  start=len(ids)
  for tri in data.loop_triangles:
   if tri.material_index!=m:continue
   for l in tri.loops:
    i=data.loops[l].vertex_index
    coord=tuple(round(t,5) for t in data.uv_layers.active.data[l].uv)
    key=(i,coord)
    if key not in seen:
     seen[key]=len(seen);v=data.vertices[i];verts.extend(xyz(mesh.matrix_world@v.co));uv.extend(coord)
     normal.extend(xyz((mesh.matrix_world.to_3x3()@v.normal).normalized()))
     for k,w in weights[i]:skin.append(k);weight.append(round(w,4))
    ids.append(seen[key])
  groups.append([start,len(ids)-start,mat.name])
 name=os.path.basename(file).replace('_facial.fbx','')
 print('PACKED',name,groups,min(verts[1::3]),max(verts[1::3]))
 json.dump(dict(joints=joints,p=verts,n=normal,uv=uv,i=ids,b=skin,w=weight,g=groups),open(os.path.join(dest,name+'.json'),'w'),separators=(',',':'))
