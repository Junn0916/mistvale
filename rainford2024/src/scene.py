"""Openable, self-contained DCC source plus grouped GLB for live rain lighting."""
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.preferences.filepaths.save_version=0
sc=bpy.context.scene;sc.name='Windbell / Rainford • 听雨汀';sc.unit_settings.system='METRIC'
sc.render.engine='BLENDER_EEVEE_NEXT';sc.render.resolution_x=1280;sc.render.resolution_y=720;sc.render.resolution_percentage=100
sc.view_settings.view_transform='Standard';sc.world=bpy.data.worlds.new('Wet blue');sc.world.use_nodes=True
bg=sc.world.node_tree.nodes.get('Background');bg.inputs[0].default_value=(.09,.219,.371,1);bg.inputs[1].default_value=.868
def group(label):
 c=bpy.data.collections.new(label);sc.collection.children.link(c);return c
labels=['Banks','Bridge','Trail','House','Stone','Screen','Rush','Cypress','Distance']
sections=['湿草坡','木桥','灯与红幡','远眺亭','溪石','前景','芒草','古松','远山']
groups=[group(f'{i+1:02} · '+k+' | '+sections[i]) for i,k in enumerate(labels)]
markers=group('10 · Guide lines | 不参与导出');rig=group('11 · Inspection rig | 不参与导出')
mat=bpy.data.materials.new('Aged cedar, reed & slate atlas');mat.use_nodes=True
nodes=mat.node_tree.nodes;links=mat.node_tree.links
bs=nodes.get('Principled BSDF');bs.inputs['Roughness'].default_value=.664
tex=nodes.new('ShaderNodeTexImage');tex.name='Rain pigment';tex.location=(-558,246)
tex.image=bpy.data.images.load(str(texpath));tex.image.pack();tex.image.filepath='//'+texpath.name
links.new(tex.outputs['Color'],bs.inputs['Base Color'])
coord=nodes.new('ShaderNodeTexCoord');coord.location=(-846,260);links.new(coord.outputs['UV'],tex.inputs['Vector'])
def mesh(name,pts,faces,uvs,origin,co,smooth0=False):
 me=bpy.data.meshes.new(name+' · original');me.from_pydata([xyz(v-origin) for v in pts],[],faces);me.update()
 if me.validate() or len(me.loops)!=len(uvs):raise ValueError(name+' — face data')
 if smooth0:
  for p in me.polygons:p.use_smooth=True
 uv=me.uv_layers.new(name='Pigments')
 for i,v in enumerate(uvs):uv.data[i].uv=v
 ob=bpy.data.objects.new(name,me);co.objects.link(ob);ob.location=xyz(origin);ob.data.materials.append(mat)
 return ob
for t in parts:t.obj=mesh(t.name,t.pts,t.faces,t.uv,t.origin,groups[t.layer],t.layer==0)
def wire(label,points):
 cu=bpy.data.curves.new(label,'CURVE');cu.dimensions='3D';s=cu.splines.new('POLY');s.points.add(len(points)-1)
 for i,p in enumerate(points):s.points[i].co=(*xyz(p),1)
 o=bpy.data.objects.new(label,cu);markers.objects.link(o);o.hide_render=True;o.hide_select=True
for j in [-1,0,1]:
 pts=[]
 for i in range(96):
  x=lerp(routeData['travel'][0],routeData['travel'][1],i/95);z=route(x)+lane(x)*j
  pts.append((x,land(x,z)+.02,z))
 wire(['Left edge','Route','Right edge'][j+1],pts)
wire('Water level',[(-1.8,-.683,-13.4),(1.8,-.683,-13.4),(1.8,-.683,8.),(-1.8,-.683,8.),(-1.8,-.683,-13.4)])
markers.hide_viewport=True;markers.hide_render=True
def frame(label,data,p,t):
 obj=bpy.data.objects.new(label,data);rig.objects.link(obj);obj.location=xyz(p)
 obj.rotation_euler=(Vec(xyz(t))-obj.location).to_track_quat('-Z','Y').to_euler();return obj
camera=bpy.data.cameras.new('Crossing view');camera.sensor_fit='VERTICAL';camera.sensor_height=24;camera.lens=12/np.tan(33*pi/360)
sc.camera=frame('Bridge approach',camera,(-4.487,6.893,16.597),(-1.406,1.44,-.61))
sun=bpy.data.lights.new('Back light','SUN');sun.energy=2.63;sun.angle=.243;sun.color=(.54,.847,1)
frame('Cool edge',sun,(4.61,8.04,-8),(0,0,0))
for i,(x,y,z,r,a,b,c,power,reach) in enumerate(routeData['lamps']):
 bulb=bpy.data.lights.new('Lantern '+str(i+1),'POINT');bulb.energy=71*power;bulb.color=(a,b,c);bulb.shadow_soft_size=r
 frame('Lamp '+str(i+1),bulb,(x,y,z+r),(x,y-1,z))
for a in bpy.context.screen.areas if bpy.context.screen else []:
 if a.type=='VIEW_3D':
  q=a.spaces.active;q.region_3d.view_location=xyz((0,1.23,-.49));q.region_3d.view_distance=26
  q.region_3d.view_rotation=(Vec(xyz((0,1,0)))-Vec(xyz((-4.4,10.62,20.22)))).to_track_quat('-Z','Y')
  q.shading.type='SOLID';q.shading.color_type='TEXTURE'
  q.overlay.show_extras=False;q.overlay.show_floor=False;q.overlay.show_axis_x=False;q.overlay.show_axis_y=False
read=bpy.data.texts.new('读我 | Rainford')
read.write('RAIN FORD  ·  听雨汀\n01 wet shoulders   02 timber bridge   03 light on the retreat / torn warning flag\n04 far shore lantern   05 ridge stone   06 near banks   07 reeds   08 black pines   09 far hills\n10 optional crossing guide curves. 11 inspection lighting and viewport. No outside files required.\nWorld axes: +X along route, +Z elevation, -Y towards player. Route width varies at the abutments.\nLive water, haze, rain, surface reflections and actor are not baked into the asset.\n')
bpy.context.view_layer.objects.active=bridge.obj
dst=out/'Rainford.blend';bpy.ops.wm.save_as_mainfile(filepath=str(dst),compress=True)
bpy.ops.object.select_all(action='DESELECT')
to=group('Web only | grouped static meshes')
for index,label in enumerate(labels):
 pts=[];faces=[];uvs=[]
 for t in parts:
  if t.layer!=index:continue
  offset=len(pts);pts.extend(t.pts);uvs.extend(t.uv);faces.extend([tuple(k+offset for k in f) for f in t.faces])
 obj=mesh(label,pts,faces,uvs,Vec(),to,index==0)
 obj.select_set(True);bpy.context.view_layer.objects.active=obj
glb=out/'Rainford.glb'
bpy.ops.export_scene.gltf(filepath=str(glb),export_format='GLB',use_selection=True,export_skins=False,export_animations=False,
 export_yup=True,export_normals=True,export_texcoords=True,export_cameras=False,export_lights=False,export_draco_mesh_compression_enable=False,
 export_image_format='AUTO',export_materials='EXPORT',export_extras=False,export_copyright='Windbell / original Rainford field')
raw=glb.read_bytes();d=json.loads(raw[20:20+struct.unpack_from('<I',raw,12)[0]])
assert len(d['images'])==1 and len(d['nodes'])==len(labels) and len(d['meshes'])==len(labels)
assert all(set(nd)=={'name','mesh'} for nd in d['nodes'])
assert all(len(m['primitives'])==1 for m in d['meshes'])
assert all(d['accessors'][m['primitives'][0]['indices']]['componentType']==5123 for m in d['meshes'])
routepath=out/'Terrain.json';routepath.write_text(json.dumps(routeData,separators=(',',':')))
bpy.ops.wm.open_mainfile(filepath=str(dst))
assert len([o for o in bpy.context.scene.objects if o.type=='MESH'])==len(parts)
assert len([t for t in bpy.data.images if t.type=='IMAGE' and t.packed_file])==1
metadata={'version':bpy.app.version_string,'collections':labels,'pieces':[p.name for p in parts],'packed':True,'sha256':{f.name:hashlib.sha256(f.read_bytes()).hexdigest()for f in [dst,glb,texpath,routepath]}}
(root/'review/art.json').write_text(json.dumps(metadata,ensure_ascii=False,indent=2))
(root/'review/structure.json').write_text(json.dumps(d,indent=2))
print('Saved + reopened',metadata['sha256'])

