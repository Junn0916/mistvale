"""Self-contained master file. The two packed assets keep the web coordinates and transform.
The editable wire guides record the live route, not a second navigation system."""
import bpy,math,json,hashlib
from pathlib import Path
from mathutils import Vector
from math import sin,cos,pi
root=Path(__file__).resolve().parent.parent
out=root/'deliverable'
bpy.ops.wm.read_factory_settings(use_empty=True);bpy.context.preferences.filepaths.save_version=0
sc=bpy.context.scene;sc.name='Mistgate / Rime Trail'
sc.unit_settings.system='METRIC';sc.render.engine='BLENDER_EEVEE_NEXT'
sc.render.resolution_x=1152;sc.render.resolution_y=648;sc.render.resolution_percentage=100
sc.world=bpy.data.worlds.new('Inspect | cold sky');sc.world.use_nodes=True
sc.view_settings.view_transform='Standard'
bg=sc.world.node_tree.nodes.get('Background');bg.inputs[0].default_value=(.23,.31,.396,1);bg.inputs[1].default_value=1.14
def collection(n):
 c=bpy.data.collections.new(n);sc.collection.children.link(c);return c
def load(file,count,label):
 g=collection(label)
 with bpy.data.libraries.load(str(out/(file+'.blend')),link=False) as (src,dst):
  dst.collections=sorted([n for n in src.collections if n[:1] in 'ABCDEF' and 'light' not in n.lower()])
 for c in dst.collections:g.children.link(c)
 assert len([o for o in g.all_objects if o.type=='MESH'])==count
 assert not any(o.type!='MESH' for o in g.all_objects)
 return g
bank=load('RillBank',17,'I • Rill Bank   |  苔石坡')
station=load('RimeSignal',19,'II • Rime Signal   |  晴雨台')
guide=collection('III • PATH   |  only editable guides, ignored by exporter')
guide.hide_render=True
def way(x):return .78*sin(.36*x+.3)-.5*cos(.213*x-.19)-.24
def xyz(x,y,z):return (x,-z,y)
def route(name,data):
 d=bpy.data.curves.new(name,'CURVE');d.dimensions='3D';d.resolution_u=1
 spline=d.splines.new('POLY');spline.points.add(len(data)-1)
 for k,q in enumerate(data):spline.points[k].co=(*q,1.)
 o=bpy.data.objects.new(name,d);guide.objects.link(o);o.hide_render=True;o.hide_select=True;o.show_in_front=False
for i,label in enumerate(['Rear pass','Lane centre','Near pass']):
 path=[]
 for j in range(87):
  x=-.95+25.65*j/86;z=way(x)+(i-1)*2.84
  path.append(xyz(x,.001,z))
 route(label,path)
for x,z,h in [(2.32,-3.68,1.43),(10.6,-4.24,1.59),(15.07,-3.86,1.74),(20.29,-3.56,1.51),(24.88,-3.84,2.93)]:
 route('Lantern peg / '+str(x),[xyz(x,0,z),xyz(x,h,z),xyz(x+.55,h,z),xyz(x+.39,h-.33,z)])
guide.hide_viewport=True
g=collection('IV • Studio lights & starting viewpoint')
def look(name,obj,loc,to):
 o=bpy.data.objects.new(name,obj);g.objects.link(o);o.location=loc
 o.rotation_euler=(Vector(to)-o.location).to_track_quat('-Z','Y').to_euler();return o
camera=bpy.data.cameras.new('Horizontal 16:9 / 36° vertical');camera.sensor_fit='VERTICAL';camera.sensor_height=24;camera.lens=12/math.tan(pi*.1)
D=17.62;rise=3.15+.091*way(0);A=.075+.035*sin(.3)
sc.camera=look('Web / first view',camera,xyz(1.98-A*D,rise,D+.48*way(0)),xyz(1.98,rise+.63,.48*way(0)))
s=bpy.data.lights.new('Sun','SUN');s.energy=2.36;s.angle=.206;s.color=(1,.872,.731)
look('Warm rim',s,xyz(-4,6,-4),xyz(0,0,0))
t=bpy.data.lights.new('Sky','AREA');t.energy=814;t.color=(.694,.801,1);t.size=8.56
look('Cold fill',t,xyz(4,7,8),xyz(4,2,-8))
for area in bpy.context.screen.areas if bpy.context.screen else []:
 if area.type=='VIEW_3D':
  a=area.spaces.active;a.region_3d.view_distance=25
  a.region_3d.view_location=xyz(4.97,4.47,-3.31)
  a.region_3d.view_rotation=(Vector(xyz(4.97,4.47,-3.31))-Vector(xyz(14,10,23))).to_track_quat('-Z','Y')
  a.shading.type='SOLID';a.shading.color_type='TEXTURE'
  a.overlay.show_floor=False;a.overlay.show_axis_x=False;a.overlay.show_axis_y=False;a.overlay.show_extras=False
for image in bpy.data.images:
 if image.type=='IMAGE':
  assert image.packed_file is not None
  image.filepath='//'+image.name
read=bpy.data.texts.new('READ FIRST  •  雾林入口')
read.write('霜帆径 / Windbell • Original field art\n\nI: the foreground bank. II: old cypresses, twin copper vanes and beacon.\nIII: optional hidden wire guides for movement; IV: editor lighting only.\nArtwork ready for offline editing. All pigment folios are embedded. No generated actors or source footage.\nThe live road, sedges, fog, signs, secondary woods and the player are not baked into this asset set.\nThe browser handles them at run time. Do not apply a second layer of fog to the assets.\n\nBlender: X along path, Z height, -Y toward the viewer. GLB after glTF Y-up conversion: X path, Y height, Z toward viewer.\n')
dst=out/'MistgateSet.blend'
bpy.ops.wm.save_as_mainfile(filepath=str(dst),compress=True)
bpy.ops.wm.open_mainfile(filepath=str(dst))
assert len([o for o in bpy.context.scene.objects if o.type=='MESH'])==36
assert len([i for i in bpy.data.images if i.type=='IMAGE' and i.packed_file])==2
assert not any(o.library for o in bpy.context.scene.objects)
report={'source':dst.name,'sha256':hashlib.sha256(dst.read_bytes()).hexdigest(),'objects':36,'packed':[q.name for q in bpy.data.images if q.type=='IMAGE'],'blender':bpy.app.version_string}
(root/'review/layout.json').write_text(json.dumps(report,ensure_ascii=False,indent=2))
print('Opened editable layout',report)

