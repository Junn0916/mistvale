"""Re-export an edited MistgateSet.blend without overwriting the source or its original assets.

Blender 4.3.2:
  blender --background --factory-startup --disable-autoexec Edited.blend --python-exit-code 3 --python export_master.py -- ./fresh
Only the first two collection groups are read. No changes are saved to the opened .blend.
"""
from pathlib import Path
import bpy, json, struct, sys, hashlib
argv=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
if len(argv)!=1 or not bpy.data.filepath:raise SystemExit('Open MistgateSet.blend and give one empty export directory after --')
out=Path(argv[0]).resolve()
if out.exists() and any(out.iterdir()):raise FileExistsError('Use a new or empty directory')
out.mkdir(exist_ok=True,parents=True)
def digest(path):return hashlib.sha256(path.read_bytes()).hexdigest()
sc=bpy.context.scene

ctx={'blender':bpy.app.version_string,'source':digest(Path(bpy.data.filepath)),'outputs':{}}
def export(prefix,label):
 collections=[c for c in sc.collection.children if c.name.startswith(prefix)]
 if len(collections)!=1:raise ValueError('Missing master collection: '+prefix)
 objects=[o for o in collections[0].all_objects if o.type=='MESH' and not o.hide_render]
 if not objects:raise ValueError(label+' is empty')
 verts=[];faces=[];smooth=[];uvs=[];materials=set()
 for item in objects:
  if item.modifiers or item.data.shape_keys:raise ValueError('Apply modifiers to a duplicate before exporting '+item.name)
  mesh=item.data;obj=item
  if not mesh.uv_layers.active:raise ValueError('Missing UV map: '+item.name)
  uv=mesh.uv_layers.active.data;W=obj.matrix_world
  reversed_winding=W.to_3x3().determinant()<0
  base=len(verts);verts.extend([tuple(W@v.co) for v in mesh.vertices])
  for p in mesh.polygons:
   materials.add(mesh.materials[p.material_index])
   ids=list(p.loop_indices)
   if reversed_winding:ids.reverse()
   faces.append([base+mesh.loops[i].vertex_index for i in ids])
   smooth.append(bool(p.use_smooth));uvs.extend([tuple(uv[i].uv) for i in ids])
 if len(materials)!=1 or None in materials:raise ValueError('One pigment sheet required for each delivery group')
 mat=next(iter(materials))
 model=bpy.data.meshes.new(label+' | combined')
 model.from_pydata(verts,[],faces);model.update()
 if model.validate() or len(model.loops)!=len(uvs):raise ValueError('Invalid polygon or UV data in '+label)
 lay=model.uv_layers.new(name='UVMap')
 for i,v in enumerate(uvs):lay.data[i].uv=v
 for p,g in zip(model.polygons,smooth):p.use_smooth=g
 model.materials.append(mat);temp=bpy.data.objects.new(label,model);sc.collection.objects.link(temp)
 bpy.ops.object.select_all(action='DESELECT')
 bpy.context.view_layer.objects.active=temp;temp.select_set(True)
 target=out/(label+'.glb')
 try:
  bpy.ops.export_scene.gltf(filepath=str(target),export_format='GLB',use_selection=True,export_skins=False,
    export_animations=False,export_yup=True,export_lights=False,export_cameras=False,export_image_format='AUTO',
    export_normals=True,export_texcoords=True,export_materials='EXPORT',export_extras=False,export_tangents=False,
    export_draco_mesh_compression_enable=False,export_copyright='Original / Windbell '+label)
 finally:
  temp.select_set(False)
 data=target.read_bytes();doc=json.loads(data[20:20+struct.unpack_from('<I',data,12)[0]])
 if len(doc['nodes'])!=1 or len(doc['meshes'][0]['primitives'])!=1:raise ValueError(label+' should give one mesh')
 prim=doc['meshes'][0]['primitives'][0]
 if doc['accessors'][prim['indices']]['componentType']!=5123:raise ValueError('Keep vertex count within unsigned short range')
 if len(doc['images'])!=1 or doc['images'][0].get('mimeType')!='image/png' or 'uri' in doc['images'][0]:raise ValueError('Pack one PNG per group')
 ctx['outputs'][label]={'sha':digest(target),'components':[o.name for o in objects]}
for mark,name in [('I •','RillBank'),('II •','RimeSignal')]:export(mark,name)
(out/'export.json').write_text(json.dumps(ctx,indent=2,ensure_ascii=False))
print('OK | Left input untouched; wrote GLBs to',out)

