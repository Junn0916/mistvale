"""Replace exactly two embedded GLBs in the private walking sample. Does not accept other web files."""
import argparse,hashlib,base64,struct,json
from pathlib import Path
ap=argparse.ArgumentParser(description=__doc__)
ap.add_argument('exported',type=Path);ap.add_argument('new_page',type=Path)
args=ap.parse_args()
frame=Path(__file__).absolute().parent/'private/index.html'
manifest=json.loads((args.exported/'export.json').read_text('utf8'))
def checked(ok,detail):
 if not ok:raise SystemExit(detail)
sha=lambda raw:hashlib.sha256(raw).hexdigest()
source=frame.read_bytes()
checked(sha(source)=='de1b54681493383ed611ba6b44e2ad2efe5e4adf13789eb35b33692f7595d2d1','Unexpected base page')
doc=source.decode('utf8')
for tag,name in [('bank','RillBank'),('signal','RimeSignal')]:
 b=(args.exported/(name+'.glb')).read_bytes()
 checked(sha(b)==manifest['outputs'][name]['sha'],'Unexpected GLB: '+name)
 magic,ver,size,count,q=struct.unpack_from('<4sIII4s',b,0)
 checked(magic==b'glTF' and ver==2 and size==len(b) and q==b'JSON','GLB 2.0 only')
 gl=json.loads(b[20:20+count])
 checked(not any(k in gl for k in ['extensionsRequired','animations','skins','cameras']),'Static art only')
 checked(all(len(gl[k])==1 for k in ('meshes','nodes','materials','images','buffers','textures')),'Use one atlas per layer')
 checked(set(gl['nodes'][0])=={'mesh','name'} and gl['nodes'][0]['mesh']==0,'Object transforms must be applied')
 checked(gl['images'][0]['mimeType']=='image/png' and not any('uri' in row for row in gl['images']+gl['buffers']),'Only packed PNGs')
 rows=gl['meshes'][0]['primitives'];checked(len(rows)==1 and rows[0].get('mode',4)==4,'One triangle mesh expected')
 p=rows[0];checked(set(p['attributes'])=={'POSITION','NORMAL','TEXCOORD_0'},'Unexpected mesh attributes')
 for j,k,width,ty in [(p['indices'],5123,2,'SCALAR'),(p['attributes']['POSITION'],5126,12,'VEC3'),(p['attributes']['NORMAL'],5126,12,'VEC3'),(p['attributes']['TEXCOORD_0'],5126,8,'VEC2')]:
  a=gl['accessors'][j];v=gl['bufferViews'][a['bufferView']]
  checked(a['componentType']==k and a['type']==ty and 'sparse' not in a and 'byteStride' not in v,'Unsupported vertex layout')
  checked(a.get('byteOffset',0)+a['count']*width<=v['byteLength'] and v.get('byteOffset',0)+v['byteLength']+28+count<=len(b),'Invalid GLB bounds')
 s="fieldAsset('"+tag+"','";checked(doc.count(s)==1,'Bad anchor')
 start=doc.index(s)+len(s);end=doc.index("'",start)
 doc=doc[:start]+base64.b64encode(b).decode('ascii')+doc[end:]
with args.new_page.open('xb') as h:h.write(doc.encode('utf8'))
print('Offline copy sealed',sha(args.new_page.read_bytes()))

