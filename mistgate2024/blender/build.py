"""Pack the Blender bank into the private web version without changing any checkpoint."""
from pathlib import Path
import hashlib,base64,struct,json,subprocess
from ast import literal_eval
here=Path(__file__).resolve().parent;root=here.parent;project=root.parent
sha=lambda b:hashlib.sha256(b).hexdigest()
folder=root/'src';author=here/'src';artifact=here/'deliverable'/'RillBank.glb'
lib=project/'three.min.js';actor=project/'recast-snow/pair-art10gqr/snow.js'
lic=literal_eval((project/'mist-run2020/build.py').read_text().split('lic=',1)[1].split('parts=',1)[0].strip())
assert sha(lib.read_bytes())=='170c6789f43217c96b3170f4b42fafe135de7f7cd48497a4218f9757ee1d49fa'
assert sha(actor.read_bytes())=='1dbcd8f116d57f11bf2b42d770efc6b7718951718749097776bf3e089b308117'
assert sha((folder/'walk.json').read_bytes())=='dc53dcb1a2861406ee752d35a2cde2cf50bf4e3f3350b7d3ba857e08c6bb20ac'
assert sha((root/'checkpoint/private/index.html').read_bytes())=='e8b49fcc9f8c385b01d02259dfd04ee659ba5262a69275aea0b4cadaef17a05e'
signal=here/'deliverable'/'RimeSignal.glb'
def check(f):
 b=f.read_bytes();m=json.loads(b[20:20+struct.unpack_from('<I',b,12)[0]])
 assert not any(k in m for k in ('animations','skins','extensionsRequired','cameras'))
 assert m['images'][0]['mimeType']=='image/png' and not any('uri' in row for row in m['images']+m['buffers'])
 assert len(m['nodes'])==len(m['meshes'])==len(m['materials'])==1
 assert set(m['nodes'][0])=={'mesh','name'} and m['nodes'][0]['mesh']==0
 assert set(m['meshes'][0]['primitives'][0]['attributes'])=={'POSITION','TEXCOORD_0','NORMAL'}
 return base64.b64encode(b).decode("ascii")
inputs=['common.js','forms.js','woods.js','view.js','soft.js','drive.js']
code=[(folder/f).read_text() for f in inputs]
def once(s,a,b):
 assert s.count(a)==1,a
 return s.replace(a,b)
runtime=once((author/'runtime.js').read_text(),'/* GLB64 */',check(artifact))
runtime=once(runtime,'/* SIGNAL64 */',check(signal))
code[2]=once(code[2],"if(v[1]<=0)timber(q,v,i)", "if(v[1]<=0&&i!==1&&i!==4)timber(q,v,i)")
code[2]+="\n group('gatewoods',q=>{timber(q,trees[1],1);timber(q,trees[4],4)});\n" 
code[2]+='\n'+runtime
code[3]=once(code[3],'return {kind:renderer','return {loaded,kind:renderer')
code[3]=once(code[3],'dispose(){renderer.dispose()}','dispose(){pigmentResources.forEach(x=>x.dispose());renderer.dispose()}')
code[5]=once(code[5],"$('waiting').classList.add('ready');","Promise.resolve(backend.loaded).then(()=>$('waiting').classList.add('ready'));")
payload='\n'.join(['(()=>{"use strict";const T=THREE;',actor.read_text(),'const steps='+(folder/'walk.json').read_text()+';',*code,'})();'])
subprocess.run(['node','--check'],input=payload,text=True,check=True)
template=folder/'shell.html';html=once(once(template.read_text(),'/* GLR */',lic+lib.read_text()),'/* WALK */',payload)
for key in ('review/ref','reference-source','/workspace','Little Devil','Despite-All','.mp4','fetch(','XMLHttpRequest('):
 if key not in lib.read_text():assert key not in html,key
dst=here/'private/index.html';dst.write_text(html)
receipt={str(f.relative_to(project)):sha(f.read_bytes()) for f in [lib,actor,folder/'walk.json',template,*[folder/n for n in inputs],artifact,signal,author/'runtime.js',Path(__file__).resolve()]}
receipt['html']=sha(dst.read_bytes());(here/'review/build.json').write_text(json.dumps(receipt,indent=2))
print(receipt['html'])

