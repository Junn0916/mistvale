"""Save editable signal house and its framing trees; flatten a throwaway duplicate only for GLB."""
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene;sc.name='Windbell / Rime Signal';sc.unit_settings.system='METRIC'
bpy.context.preferences.filepaths.save_version=0
sc.render.engine='BLENDER_EEVEE_NEXT';sc.render.resolution_x=1440;sc.render.resolution_y=900;sc.render.resolution_percentage=100
sc.view_settings.view_transform='Standard'
sc.world=bpy.data.worlds.new('Overcast blue');sc.world.use_nodes=True
bg=sc.world.node_tree.nodes.get('Background');bg.inputs[0].default_value=(.291,.38,.436,1);bg.inputs[1].default_value=.989
def group(name):
 g=bpy.data.collections.new(name);sc.collection.children.link(g);return g
groups=list(map(group,['A • Timber frame','B • West sail','C • East sail','D • Lantern','E • West cypress','F • East cypress','G • Edit lights']))
mat=bpy.data.materials.new('Rime Signal / dusk folio');mat.use_nodes=True
nodes=mat.node_tree.nodes;links=mat.node_tree.links
bs=nodes.get('Principled BSDF');bs.inputs['Roughness'].default_value=.83
tex=nodes.new('ShaderNodeTexImage');tex.name='Folio / oxidised copper and wet bark';tex.location=(-576,256)
tex.image=bpy.data.images.load(str(texpath));tex.image.pack();tex.image.filepath='//'+texpath.name
links.new(tex.outputs['Color'],bs.inputs['Base Color'])
coords=nodes.new('ShaderNodeTexCoord');coords.location=(-868,246);links.new(coords.outputs['UV'],tex.inputs['Vector'])
def dataset(label,pts,faces,uvs,origin,collection):
 me=bpy.data.meshes.new(label);me.from_pydata([xyz(v-origin) for v in pts],[],faces);me.update()
 assert len(me.loops)==len(uvs)
 if me.validate():raise ValueError(label+' invalid')
 texlayer=me.uv_layers.new(name='Folio')
 for j,p in enumerate(uvs):texlayer.data[j].uv=p
 ob=bpy.data.objects.new(label,me);collection.objects.link(ob);ob.location=xyz(origin);ob.data.materials.append(mat)
 return ob
for item in parts:item.ob=dataset(item.name,item.pts,item.faces,item.uv,item.origin,groups[item.layer])
def pose(name,l,pos,target):
 ob=bpy.data.objects.new(name,l);groups[6].objects.link(ob)
 ob.location=xyz(pos);ob.rotation_euler=(Vec(xyz(target))-ob.location).to_track_quat('-Z','Y').to_euler();return ob
cd=bpy.data.cameras.new('Pavilion');cd.lens=55
sc.camera=pose('Inspection camera',cd,o(2.23,4.91,18.77),o(0,2.16,.06))
sun=bpy.data.lights.new('Winter sun','SUN');sun.energy=2.51;sun.angle=.156;sun.color=(1,.876,.69)
pose('Side key',sun,o(-5,9,-5),o(0,1.55,.48))
fill=bpy.data.lights.new('Window','AREA');fill.energy=417;fill.shape='DISK';fill.size=7.2;fill.color=(.67,.779,1)
pose('Cool fill',fill,o(3,5.1,5.16),o(0,2,.32))
for area in bpy.context.screen.areas if bpy.context.screen else []:
 if area.type=='VIEW_3D':
  a=area.spaces.active;a.region_3d.view_distance=14
  a.region_3d.view_location=xyz(o(0,2.1,.137));a.region_3d.view_rotation=sc.camera.rotation_euler.to_quaternion()
  a.shading.type='SOLID';a.shading.color_type='TEXTURE'
  a.overlay.show_floor=False;a.overlay.show_axis_x=False;a.overlay.show_axis_y=False;a.overlay.show_extras=False
readme=bpy.data.texts.new('Notes • Rime Signal')
readme.write('Rime Signal | 静止风标与左右古树  •  Mistgate / Windbell\nA–D: finger-jointed frame, brass arcs, notched vanes and lantern.\nE–F: flanking winter cypresses, roots, broken limbs, runners.\nG: inspection only. All assets here are static scenery, with the pigment image packed into this file.\nGround is a separate surface. Short intersecting members and below-ground roots are intentional.\n')
bpy.context.view_layer.objects.active=parts[0].ob
target=out/'RimeSignal.blend'
bpy.ops.wm.save_as_mainfile(filepath=str(target),compress=True)
# No alterations following the save affect the editable scene.
g=group('Delivery clone');pts=[];fac=[];uvs=[]
for p in parts:
 k=len(pts);pts.extend(p.pts);uvs.extend(p.uv);fac.extend([tuple(j+k for j in t) for t in p.faces])
ob=dataset('RimeSignal',pts,fac,uvs,Vec(),g)
bpy.ops.object.select_all(action='DESELECT');ob.select_set(True);bpy.context.view_layer.objects.active=ob
glb=out/'RimeSignal.glb'
bpy.ops.export_scene.gltf(filepath=str(glb),export_format='GLB',use_selection=True,export_skins=False,export_animations=False,
 export_yup=True,export_normals=True,export_texcoords=True,export_cameras=False,export_lights=False,export_draco_mesh_compression_enable=False,
 export_image_format='AUTO',export_materials='EXPORT',export_extras=False,export_copyright='Original / Windbell Rime Signal')
raw=glb.read_bytes();d=json.loads(raw[20:20+struct.unpack_from('<I',raw,12)[0]])
assert len(d['images'])==len(d['meshes'])==len(d['nodes'])==len(d['meshes'][0]['primitives'])==1 and 'uri' not in d['images'][0]
meta={'blender':bpy.app.version_string,'pieces':[p.name for p in parts],
'hashes':{f.name:hashlib.sha256(f.read_bytes()).hexdigest() for f in [target,glb,texpath]}}
(root/'review/signal.json').write_text(json.dumps(meta,indent=2,ensure_ascii=False));(root/'review/signal-glb.json').write_text(json.dumps(d,indent=2))
print('Signal exported and editable',meta['hashes'])

