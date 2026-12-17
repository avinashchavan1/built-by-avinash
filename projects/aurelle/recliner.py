"""Run with blender -b --factory-startup -P recliner.py to regenerate chair.json."""
import bpy, math, json, os
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from math import cos,sin,pi,sqrt,exp
bpy.ops.wm.read_factory_settings(use_empty=True)
verts=[]; faces=[]; uv=[]; tint=[]
def sp(x,p):return math.copysign(abs(x)**p,x)
def pad(name,x,y,z,w,h,d,tilt=0,power=.36,shade=1,kind='',N=32,M=16):
    start=len(verts); first=len(faces)
    for j in range(M+1):
        lat=(j/M-.5)*pi
        v=sp(sin(lat),power); scale=sp(cos(lat),power)
        for i in range(N):
            ang=2*pi*i/N
            u=sp(cos(ang),power); f=sp(sin(ang),power)
            X=u*scale*w*.5; Y=v*h*.5; Z=f*scale*d*.5
            seam=0
            if kind=='back':
                X*=1-.055*(1-v); Z+=.036*u*u-.021*(1-v*v)
                seam=exp(-((v-.44)/.029)**2)+.4*exp(-((v+.46)/.025)**2)
                Z-=seam*.007*f
            if kind in ('head','lumbar'):
                Z-=.041*u*u*(1-v*v)
                edge=abs(u)**8
                Z+=.005*edge*sin(v*29+4*u)*f
            if kind=='base':Y-=.019*(1-u*u)*(1-f*f)
            if kind=='wing':X+=.042*v*(1 if x>0 else -1)
            if kind=='foot':Z-=.011*(1-v*v)
            verts.append((x+X,y+Y*cos(tilt)-Z*sin(tilt),z+Z*cos(tilt)+Y*sin(tilt)))
            uv.append((.5+X/w,.5+(.82*Y/h+.18*Z/d if kind!='base' else .85*Z/d+.15*Y/h)))
            tint.append(shade*(1-.36*seam))
            if j<M:
                a=start+j*N+i;b=start+j*N+(i+1)%N
                faces.append((a,a+N,b+N,b))
    mesh=bpy.data.meshes.new(name)
    mesh.from_pydata([(a,-c,b) for a,b,c in verts[start:]],[],[tuple(i-start for i in f) for f in faces[first:]])
    mesh.update()
    ob=bpy.data.objects.new(name,mesh);bpy.context.collection.objects.link(ob)
    mesh.materials.append(espresso if shade<.5 else tan)
    for f in mesh.polygons:f.use_smooth=True
def material(name,color):
    m=bpy.data.materials.new(name);m.diffuse_color=(*color,1);m.roughness=.47;return m
tan=material('Cognac',(.51,.282,.168));espresso=material('Espresso',(.052,.022,.018))
pad('Motor plinth',0,.216,0,.8,.398,.94,power=.22,shade=.19,N=20,M=10)
pad('Ottoman',0,.248,-.471,.716,.37,.186,-.09,.4,.85,'foot')
pad('Seat cushion',0,.477,-.089,.758,.212,.898,-.05,.38,1,'base')
pad('Curved shell',0,.812,.365,.883,1.032,.246,.14,.285,.86,'back',48,32)
pad('Lumbar roll',0,.758,.145,.61,.395,.176,.18,.54,1,'lumbar')
pad('Shoulder cradle',0,.953,.19,.684,.254,.17,.13,.4)
pad('Headrest',0,1.19,.222,.799,.284,.26,.145,.43,1,'head',44,24)
for side in [-1,1]:
    pad('Side bolster',side*.318,.829,.129,.14,.51,.223,.18,.58,1,'wing')
    pad('Armature',side*.455,.355,0,.178,.684,1.032,0,.23,.18,N=16,M=10)
    pad('Arm pad',side*.455,.715,0,.192,.107,1.055,0,.35,.36,N=24,M=12)
tree=BVHTree.FromPolygons(verts,faces)
normals=[Vector((0,0,0)) for v in verts]; indices=[]
for a,b,c,d in faces:
    n=(Vector(verts[b])-Vector(verts[a])).cross(Vector(verts[d])-Vector(verts[a])).normalized()
    for k in [a,b,c,d]:normals[k]+=n
    indices.extend((a,b,d,b,c,d))
rays=[]
for i in range(48):
    u=(i+.5)/48;angle=2.399963*i
    rays.append(Vector((cos(angle)*sqrt(u),sin(angle)*sqrt(u),sqrt(1-u))))
colors=[]
for i,pt in enumerate(verts):
    n=normals[i].normalized()
    if n.length<.01:n=Vector((0,1,0))
    rot=n.to_track_quat('Z','Y')
    origin=Vector(pt)+n*.002
    blocked=0
    for ray in rays:
        hit=tree.ray_cast(origin,rot@ray,.34)[3]
        if hit!=None:blocked+=(1-hit/.34)**2
    value=tint[i]*(1-.94*blocked/len(rays))**1.65
    colors.extend((value,value,value))
def flat(rows):return [round(v,5) for row in rows for v in row]
with open('chair.json','w') as file:json.dump(dict(position=flat(verts),normal=flat([n.normalized() for n in normals]),uv=flat(uv),color=[round(c,3) for c in colors],index=indices),file,separators=(',',':'))
bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath('Aurelle.blend'),compress=True)
print(len(verts),'vertices',len(indices)//3,'triangles')
