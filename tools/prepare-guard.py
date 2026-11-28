# Run with Blender --background --python tools/prepare-guard.py -- /path/to/male_base.blend
import bpy,sys,json,math
from pathlib import Path
from mathutils import Vector
src=sys.argv[sys.argv.index('--')+1]
bpy.ops.wm.open_mainfile(filepath=src)
items=[]
for o in list(bpy.data.objects):
 if o.type!='MESH':continue
 target=5650 if o.name=='body_male_realistic' else 100
 m=o.modifiers.new('Mobile budget','DECIMATE');m.ratio=target/sum(len(p.vertices)-2 for p in o.data.polygons)
 bpy.context.view_layer.objects.active=o;bpy.ops.object.modifier_apply(modifier=m.name)
 o.data.calc_loop_triangles()
 for t in o.data.loop_triangles:
  tri=[]
  for i in t.vertices:
   v=o.data.vertices[i];x,y,z=v.co.x,v.co.z,-v.co.y
   arm=abs(x)>(.20+max(0,1.3-y)*.16) and .69<y<1.42
   side=1 if x>0 else -1
   if arm:
    a=-side*.35;dx=x-side*.19;dy=y-1.37
    x=side*.19+math.cos(a)*dx-math.sin(a)*dy;y=1.37+math.sin(a)*dx+math.cos(a)*dy
   # Slightly loose shirt and trousers, with covered boots.
   clothing=(arm and y>1.0) or (not arm and .12<y<1.38)
   if clothing:z*=1.08;x*=1.025
   if arm:
    w=max(0,min(1,(y-.99)/.12));bones=[3 if side<0 else 5,4 if side<0 else 6];weights=[w,1-w]
   elif y<.86:
    w=max(0,min(1,(y-.4)/.1));bones=[7 if side<0 else 9,8 if side<0 else 10];weights=[w,1-w]
   else:
    w=max(0,min(1,(y-1.39)/.10));bones=[0,1];weights=[1-w,w]
   material=1 if clothing else 0
   if y<.14 and not arm:material=2
   # Face image is projected onto the anatomical front, not a separate face plate.
   uv=[-1,-1]
   if not arm and y>1.45 and z>.025 and abs(x)<.105:
    uv=[max(0,min(1,.5+x/.19)),max(0,min(1,(1.69-y)/.25))]
   elif clothing:uv=[2+(x*.8+.5)%1,(y*1.3)%1]
   tri.append([*[round(a*1.1,6) for a in (x,y,z)],material,*uv,*bones,*[round(w,4) for w in weights]])
  items.extend(tri)
data={'source':'Blender Studio Human Base Meshes v1.4.1 / Dan Ulrich / CC0','triangles':len(items)//3,'vertices':items}
p=Path(__file__).resolve().parents[1]/'dist/assets/guard-body.js'
p.write_text('(function(r){const m='+json.dumps(data,separators=(',',':'))+';if(typeof module==="object"&&module.exports)module.exports=m;else r.PrisonGuardBody=m})(typeof window!=="undefined"?window:globalThis);\n')
print('EXPORTED',data['triangles'],p.stat().st_size)
