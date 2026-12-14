"""Build a new private preview; never edit the source or another candidate."""
from pathlib import Path
import hashlib,subprocess,sys
D=Path(__file__).resolve().parent
source=D/'source/index.html';h=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
assert h(source)=='f470a3b200df248a6d622cddfabaecaf2dcb2b802f646bdfe2b487b10ef0c932'
html=source.read_text()
def replace(a,b):
 global html
 assert html.count(a)==1, a
 html=html.replace(a,b)
tag=sys.argv[1];assert tag.isalnum()
p=D/'archive'/tag;assert p.is_dir()
j=p/'index.html';assert not j.exists()
approach=(p/'walk.js').read_text() if (p/'walk.js').is_file() else "const walkActor={beat(){},reset(){}};"
pressure=(p/'pressure.js').read_text()
replace('function actors(dt){',approach+'\n'+pressure+'\nfunction actors(dt){')
replace('function resetWorld(){reedDance.clear();','function resetWorld(){walkActor.reset();stanceActor.reset();reedDance.clear();')
replace('reedDance.beat(dt);snowView.update();','reedDance.beat(dt);walkActor.beat(dt);stanceActor.beat(dt);snowView.update();')
for chunk in html.split('<script>')[1:]:
 subprocess.run(['node','--check','-'],input=chunk.split('</script>')[0].encode(),check=True)
j.write_text(html);print(tag,h(j),flush=True)
