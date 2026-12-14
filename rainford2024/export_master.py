"""Export a *copy* of the user-edited Rainford stage. No file is saved back into the input.
blender -b --factory-startup --disable-autoexec Edited.blend --python-exit-code 3 --python export_master.py -- ./fresh
"""
import bpy,sys,struct,json,hashlib
from pathlib import Path
root=Path(__file__).resolve().parent
argv=sys.argv[sys.argv.index('--')+1:] if '--'in sys.argv else []
if len(argv)!=1 or not bpy.data.filepath:raise SystemExit('Open Edited.blend first, then give an unused directory after --')
dst=Path(argv[0]).resolve()
if dst.exists() and any(dst.iterdir()):raise FileExistsError('Use a new empty directory')
dst.mkdir(parents=True,exist_ok=True)
file=Path(bpy.data.filepath)
def digest(path):return hashlib.sha256(path.read_bytes()).hexdigest()
sc=bpy.context.scene
template=json.loads((root/'art/Terrain.json').read_text())
base=json.loads((root/'review/art.json').read_text())
ordered=base['collections']
if ordered!=['Banks','Bridge','Trail','House','Stone','Screen','Rush','Cypress','Distance']:raise ValueError('Unexpected groups')
if digest(root/'art/Terrain.json')!=base['sha256']['Terrain.json']:raise ValueError('Original terrain required')
source={'version':bpy.app.version_string,'input':digest(file),'collections':ordered,'pieces':[],'sha256':{}}
def xyz(v):return v.x,v.z,-v.y
bpy.ops.object.select_all(action='DESELECT')
def rebuild(k,label):
 candidates=[v for v in sc.collection.children if v.name.startswith(f'{k:02} · '+label)]
 if len(candidates)!=1:raise ValueError('Expected one collection numbered '+str(k)+' for '+label)
 selected=[item for item in candidates[0].all_objects if item.type=='MESH' and not item.hide_render]
 if not selected:raise ValueError('Empty layer: '+label)
 verts=[];polys=[];uv=[];smooth=[];mats=set()
 for ob in selected:
  source['pieces'].append(ob.name)
  me=ob.data;M=ob.matrix_world
  if ob.modifiers or me.shape_keys:raise ValueError('Apply modifiers on a separate copy before exporting '+ob.name)
  if not me.uv_layers.active:raise ValueError('UV atlas is required for '+ob.name)
  offset=len(verts);data=me.uv_layers.active.data
  verts.extend([tuple(M@v.co)for v in me.vertices])
  neg=M.to_3x3().determinant()<0
  for poly in me.polygons:
   mats.add(me.materials[poly.material_index])
   ids=list(poly.loop_indices)
   if neg:ids.reverse()
   polys.append([offset+me.loops[i].vertex_index for i in ids])
   uv.extend([tuple(data[i].uv) for i in ids])
   smooth.append(poly.use_smooth)
 if len(mats)!=1 or None in mats:raise ValueError('Use a single shared packed PNG atlas for all groups')
 if k==1:
  # Heights only. The bank topology and the two abutment edges must not move in plan view.
  rows={}
  for vx,vy,vz in verts:
   key=round(vx,4),round(-vy,4)
   if key in rows:raise ValueError('Duplicate terrain grid point')
   rows[key]=round(vz,6)
  if len(rows)!=len(template['surfaceX'])*len(template['surfaceZ'])*2:raise ValueError('Do not remesh terrain')
  template['heights']=[[[rows[(round(s*x,4),round(z,4))]for x in template['surfaceX']]for z in template['surfaceZ']]for s in [-1,1]]
  xidx=template['surfaceX'].index(3.12)
  for i,z in enumerate(template['surfaceZ']):
   if abs(z)<=2.41 and max(abs(side[i][xidx]-.139) for side in template['heights'])>.004:raise ValueError('Keep the bridge mouth connected')
 m=bpy.data.meshes.new(label+' | combined')
 m.from_pydata(verts,[],polys);m.update()
 if m.validate() or len(m.loops)!=len(uv):raise ValueError('Invalid geometry or UV in '+label)
 layer=m.uv_layers.new(name='Pigments')
 for i,v in enumerate(uv):layer.data[i].uv=v
 for poly,flag in zip(m.polygons,smooth):poly.use_smooth=flag
 m.materials.append(next(iter(mats)))
 tmp=bpy.data.objects.new(label,m)
 if tmp.name!=label:raise ValueError('Names of layers are reserved: '+label)
 sc.collection.objects.link(tmp);tmp.select_set(True);bpy.context.view_layer.objects.active=tmp
for k,label in enumerate(ordered,1):rebuild(k,label)
for i,light in enumerate(template['lamps']):
 marker=sc.objects.get('Lamp '+str(i+1))
 if marker is None or marker.type!='LIGHT':raise ValueError('Move the matching light in collection 11 with each lantern')
 x,h,z=xyz(marker.matrix_world.translation)
 light[:3]=[round(x,5),round(h,6),round(z-light[3],5)]
template['harbour']=template['lamps'][-1][:3]
glb=dst/'Rainford.glb'
bpy.ops.export_scene.gltf(filepath=str(glb),export_format='GLB',use_selection=True,export_skins=False,
 export_animations=False,export_yup=True,export_lights=False,export_cameras=False,export_image_format='AUTO',
 export_normals=True,export_texcoords=True,export_materials='EXPORT',export_extras=False,export_tangents=False,
 export_draco_mesh_compression_enable=False,export_copyright='Windbell / original Rainford field')
raw=glb.read_bytes();d=json.loads(raw[20:20+struct.unpack_from('<I',raw,12)[0]])
assert len(d['nodes'])==len(ordered)and sorted(v['name']for v in d['nodes'])==sorted(ordered)
assert all(set(v)=={'mesh','name'} for v in d['nodes'])
assert len(d['materials'])==len(d['images'])==1
assert d['images'][0].get('mimeType')=='image/png' and 'uri'not in d['images'][0]
assert all(len(m['primitives'])==1 and d['accessors'][m['primitives'][0]['indices']]['componentType']==5123 for m in d['meshes'])
surface=dst/'Terrain.json';surface.write_text(json.dumps(template,separators=(',',':')))
for f in [glb,surface]:source['sha256'][f.name]=digest(f)
assert digest(file)==source['input']
(dst/'export.json').write_text(json.dumps(source,indent=2,ensure_ascii=False))
print('Re-exported 9 objects, no write to original:',source['sha256'])

