"""Build the hand-editable pieces and flatten only a duplicate for the web asset."""
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene
bpy.context.preferences.filepaths.save_version=0
sc.name='Windbell | Rill Bank'
sc.unit_settings.system='METRIC';sc.unit_settings.scale_length=1
sc.render.resolution_x=1152;sc.render.resolution_y=648;sc.render.resolution_percentage=100
sc.render.engine='BLENDER_EEVEE_NEXT';sc.view_settings.view_transform='Standard'
world=bpy.data.worlds.new('Mist-blue dome | authoring only');sc.world=world
world.use_nodes=True
world.node_tree.nodes.get('Background').inputs[0].default_value=(.31,.398,.477,1)
world.node_tree.nodes.get('Background').inputs[1].default_value=.986
def collection(title):
 co=bpy.data.collections.new(title);sc.collection.children.link(co);return co
main=collection('A • Crown & stepping shale');surround=collection('B • Slope & scree')
foliage=collection('C • Bog myrtle');preview=collection('D • Authoring lights, not exported')
mat=bpy.data.materials.new('Rill Bank • lichen on shale')
mat.use_nodes=True
nodes=mat.node_tree.nodes;links=mat.node_tree.links;bs=nodes.get('Principled BSDF')
bs.inputs['Roughness'].default_value=.894
tex=nodes.new('ShaderNodeTexImage');tex.name='Folio • moss & loam';tex.location=(-550,292)
tex.image=bpy.data.images.load(str(texpath));tex.image.colorspace_settings.name='sRGB';tex.image.pack()
tex.image.filepath='//'+texpath.name
links.new(tex.outputs['Color'],bs.inputs['Base Color'])
uvnode=nodes.new('ShaderNodeTexCoord');uvnode.location=(-830,276)
links.new(uvnode.outputs['UV'],tex.inputs[0])
objlist=[]
def make_mesh(name,pts,faces,uvs,pivot,parent,smooth=False):
 me=bpy.data.meshes.new(name+' | editable triangles')
 me.from_pydata([Vector(into(p))-Vector(into(pivot)) for p in pts],[],faces);me.update()
 if me.validate():raise ValueError(name+' invalid')
 layer=me.uv_layers.new(name='Stone Channel 0')
 for loop in me.loops:layer.data[loop.index].uv=uvs[loop.vertex_index]
 if smooth:
  for p in me.polygons:p.use_smooth=True
 obj=bpy.data.objects.new(name,me);parent.objects.link(obj)
 obj.location=into(pivot);obj.data.materials.append(mat)
 return obj
for j,t in enumerate(pieces):
 layer=foliage if t.kind=='sedge' else main if 0<j<7 else surround
 obj=make_mesh(t.name,t.points,t.faces,t.uv,t.origin,layer,t.kind=='loam')
 objlist.append(obj)
# A 3/4 asset-inspection camera and neutral lights; only the mesh is exported.
def at(name,obj,where,target):
 o=bpy.data.objects.new(name,obj);preview.objects.link(o);o.location=into(where)
 o.rotation_euler=(Vector(into(target))-o.location).to_track_quat('-Z','Y').to_euler();return o
cd=bpy.data.cameras.new('Bank | edit camera');cd.lens=54
sc.camera=at('Edit camera',cd,(5.8,3.61,15.52),(3.396,.57,5.50))
sd=bpy.data.lights.new('Warm through firs','SUN');sd.energy=2.46;sd.angle=.196;sd.color=(1,.83,.66)
at('Raking light',sd,(-1.9,8.51,.31),(3.39,.62,5.5))
ad=bpy.data.lights.new('Sky fill','AREA');ad.shape='DISK';ad.size=5.3;ad.energy=215;ad.color=(.72,.786,1.)
at('Soft sky',ad,(5.36,4.5,9.05),(3.27,.45,5.54))
for area in bpy.context.screen.areas if bpy.context.screen else []:
 if area.type=='VIEW_3D':
  a=area.spaces.active
  a.region_3d.view_distance=6.4;a.region_3d.view_location=into((3.39,.58,5.52))
  a.region_3d.view_rotation=sc.camera.rotation_euler.to_quaternion()
  a.shading.type='SOLID';a.shading.color_type='TEXTURE'
  a.overlay.show_floor=False;a.overlay.show_axis_x=False;a.overlay.show_axis_y=False;a.overlay.show_extras=False
txt=bpy.data.texts.new('Notes • Rill Bank')
txt.write('RILL BANK / Original set dressing for Mistgate • 霜帆径\n\nThe rough slate and charcoal strata are indexed by one sRGB paint folio packed inside the file.\nThe soil apron and the skirts deliberately continue beneath the path. Keep the below-ground skirt open.\n17 editable pieces share a material, no bake script or outside file is needed. UVs are stable.\nLights and camera are for inspecting the bank only. The front view in the game is lit and fogged by the live scene.\n')
bpy.context.view_layer.objects.active=objlist[1]
bpy.ops.wm.save_as_mainfile(filepath=str(out/'RillBank.blend'),compress=True)
# The browser single-mesh clone is never saved back over the authoring document.
bpy.ops.object.select_all(action='DESELECT')
flat=collection('One draw web clone')
vertices=[];facets=[];uvs=[]
for t in pieces:
 offset=len(vertices)
 facets.extend([tuple(i+offset for i in row) for row in t.faces])
 vertices.extend(t.points);uvs.extend(t.uv)
mesh=make_mesh('RillBank',vertices,facets,uvs,(0,0,0),flat)
for p in mesh.data.polygons[:len(pieces[0].faces)]:p.use_smooth=True
bpy.context.view_layer.objects.active=mesh;mesh.select_set(True)
name=out/'RillBank.glb'
bpy.ops.export_scene.gltf(filepath=str(name),export_format='GLB',use_selection=True,export_skins=False,
 export_animations=False,export_yup=True,export_lights=False,export_cameras=False,export_image_format='AUTO',
 export_normals=True,export_texcoords=True,export_materials='EXPORT',export_extras=False,export_tangents=False,
 export_draco_mesh_compression_enable=False,export_copyright='Original / Windbell Rill Bank')
b=name.read_bytes();length=struct.unpack_from('<I',b,12)[0];doc=json.loads(b[20:20+length])
assert len(doc['meshes'])==1 and len(doc['images'])==1 and len(doc['meshes'][0]['primitives'])==1
assert not any(k in doc for k in ('animations','skins','cameras'))
assert 'uri' not in doc['images'][0]
rec={'blender':bpy.app.version_string,'components':[t.name for t in pieces],'triangles':len(facets),'vertices':len(vertices),
 'hashes':{f.name:hashlib.sha256(f.read_bytes()).hexdigest() for f in (out/'RillBank.blend',out/'RillBank.glb',texpath)}}
(root/'review/asset.json').write_text(json.dumps(rec,ensure_ascii=False,indent=2))
(root/'review/gltf-structure.json').write_text(json.dumps(doc,indent=2))
print('RILL BANK ASSET',rec)

