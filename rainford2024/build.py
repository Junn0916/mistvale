"""Create the independent private walking scene. No network, game rules or movie files."""
from pathlib import Path
import hashlib,json,struct,base64,subprocess,sys
root=Path(__file__).resolve().parent;game=root/'vendor'
lib=game/'three.min.js';avatar=game/'snow.js'
src=root/'src';art=root/'art';out=root/'private/index.html'
(root/'review').mkdir(exist_ok=True)
(root/'private').mkdir(exist_ok=True)
manual=len(sys.argv)>1
if manual:
 if len(sys.argv)!=3:raise SystemExit('Usage: python3 build.py [new-export-folder new.html]')
 art=Path(sys.argv[1]);out=Path(sys.argv[2])
 if out.exists():raise FileExistsError('Use a new output filename')
digest=lambda f:hashlib.sha256(f.read_bytes()).hexdigest()
assert digest(lib)=='170c6789f43217c96b3170f4b42fafe135de7f7cd48497a4218f9757ee1d49fa'
assert digest(avatar)=='1dbcd8f116d57f11bf2b42d770efc6b7718951718749097776bf3e089b308117'
assert digest(src/'walk.json')=='dc53dcb1a2861406ee752d35a2cde2cf50bf4e3f3350b7d3ba857e08c6bb20ac'
lic=(game/'three-license.txt').read_text()
record=json.loads((art/'export.json' if manual else root/'review/art.json').read_text())
for k,v in record['sha256'].items():assert digest(art/k)==v,k
b=(art/'Rainford.glb').read_bytes();count=struct.unpack_from('<I',b,12)[0];d=json.loads(b[20:20+count])
assert all('uri' not in row for row in d['images']+d['buffers'])
assert not any(k in d for k in ['skins','animations','cameras','extensionsRequired'])
assert len(d['images'])==1 and d['images'][0]['mimeType']=='image/png'
assert sorted(row['name'] for row in d['nodes'])==sorted(record['collections'])
assert all(set(node)=={'name','mesh'} for node in d['nodes'])
assert len(d['materials'])==1 and len(d['buffers'])==1
for mesh in d['meshes']:
 assert len(mesh['primitives'])==1
 prim=mesh['primitives'][0]
 assert prim.get('mode',4)==4
 attrs=prim['attributes'];assert set(attrs)=={'POSITION','NORMAL','TEXCOORD_0'}
 for idx,ty,comp,width in [(prim['indices'],'SCALAR',5123,2),(attrs['POSITION'],'VEC3',5126,12),(attrs['NORMAL'],'VEC3',5126,12),(attrs['TEXCOORD_0'],'VEC2',5126,8)]:
  a=d['accessors'][idx];v=d['bufferViews'][a['bufferView']]
  assert a['componentType']==comp and a['type']==ty and 'sparse' not in a and 'byteStride' not in v
  assert v['buffer']==0 and v.get('byteOffset',0)+v['byteLength']+28+count<=len(b)
  assert a.get('byteOffset',0)+a['count']*width<=v['byteLength']
files=[src/(f+'.js') for f in ('world','gl','walker','weather','soft','drive')]
content='\n'.join(['(()=>{"use strict";const T=THREE;',avatar.read_text(),'const steps='+(src/'walk.json').read_text()+';','const ford='+(art/'Terrain.json').read_text()+';',*[f.read_text() for f in files],'})();'])
assert content.count('/* FORDGLB */')==1
content=content.replace('/* FORDGLB */',base64.b64encode(b).decode('ascii'))
subprocess.run(['node','--check'],input=content,text=True,check=True)
for marker in ('reference-source','/workspace','Little Devil','Despite-All','.mp4','fetch(','XMLHttpRequest('):
 assert marker not in content,marker
html=(src/'shell.html').read_text().replace('/* GLR */',lic+lib.read_text()).replace('/* WALK */',content)
dst=out
with dst.open('x' if manual else 'w',encoding='utf-8') as h:h.write(html)
seal={'page':digest(dst),'model':digest(avatar),'stride':digest(src/'walk.json'),'sources':{f.name:digest(f) for f in files+[src/'shell.html']},'art':record['sha256']}
(dst.with_suffix('.build.json') if manual else root/'review/build.json').write_text(json.dumps(seal,indent=2))
print(digest(dst))

