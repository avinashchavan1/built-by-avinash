"""Run with blender -b -P tools/bake_occlusion.py after packing the rigs."""
from pathlib import Path
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from math import sqrt, cos, sin
import json

def triples(values):
    return list(zip(*[iter(values)]*3))

for path in sorted(Path("public/people").glob("*.json")):
    rig=json.loads(path.read_text())
    points=triples(rig["p"])
    # Hair fringes use cutout UVs. Exclude them from the solid occluders.
    limit=next((start for start,_,key in rig["g"] if key.endswith("opacity")),len(rig["i"]))
    tree=BVHTree.FromPolygons(points,triples(rig["i"][:limit]),all_triangles=True)
    weights=[]
    for vertex,normal in zip(points,triples(rig["n"])):
        n=Vector(normal).normalized()
        tangent=n.orthogonal().normalized()
        up=n.cross(tangent)
        origin=Vector(vertex)+n*.002
        shade=0
        for j in range(36):
            r=sqrt((j+.5)/36)
            d=n*sqrt(1-r*r)+r*(cos(j*2.4)*tangent+sin(j*2.4)*up)
            distance=tree.ray_cast(origin,d,.18)[3]
            if distance is not None:
                shade+=1-distance/.18
        weights.append(round(255*(1-.79*shade/36)))
    rig["ao"]=weights
    path.write_text(json.dumps(rig,separators=(',',':')))
    print(path, min(weights), max(weights))
