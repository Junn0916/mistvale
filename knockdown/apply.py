#!/usr/bin/env python3
"""Add a non-lethal heavy-hit reaction to a V6-text/HTML copy; never overwrite its source."""
from pathlib import Path
import sys
here=Path(__file__).resolve().parent
def apply(s):
    def one(a,b):
        nonlocal s
        if s.count(a)!=1:
            raise ValueError(f'Expected one {a!r}; got {s.count(a)}.')
        s=s.replace(a,b)
    if 'function startSpill(' in s:
        raise ValueError('Knockdown already installed')
    one('function resetWorld(){Object.assign(P,{','function resetWorld(){Object.assign(P,{spill:null,')
    # When the optional charge layer exists, a player on the ground cannot
    # start accumulating a charge or release a previously cancelled hold.
    if 'function attackDown(' in s:
        one("if(P.action==='ouch'||P.action==='roll'||P.action==='down'||P.action==='guard')return false;", "if(P.action==='spill'||P.action==='ouch'||P.action==='roll'||P.action==='down'||P.action==='guard')return false;")
        one("||P.action==='ouch'||P.action==='roll'||P.action==='guard'){","||P.action==='spill'||P.action==='ouch'||P.action==='roll'||P.action==='guard'){")
    one('function enemyStrike(){',(here/'kinetic.js').read_text()+'\nfunction enemyStrike(){')
    one('P.skid=null;P.hp=max(0,P.hp-1);',"""const heavyBlow=(around||rush)&&P.action!=='guard'&&P.hp>1;
 P.spill=null;P.skid=null;P.hp=max(0,P.hp-1);""")
    one("P.knock=toward(B,P);pAct('ouch',.48);","P.knock=toward(B,P);if(heavyBlow)startSpill(rush);else pAct('ouch',.48);")
    one("&&P.time>=P.span)pAct('idle',1);","""&&P.time>=P.span){
  if(P.action==='spill')P.spill=null;
  pAct('idle',1)
 }""")
    one("else if(P.action==='ouch'){walk(P,P.knock,dt*(1-u)*5.8)}","""else if(P.action==='ouch'){walk(P,P.knock,dt*(1-u)*5.8)}
 else if(P.action==='spill'){slideSpill()}""")
    one("if(lenB<1.46&&P.action!=='roll'&&B.phase!=='lunge')","if(lenB<1.46&&P.action!=='roll'&&P.action!=='spill'&&B.phase!=='lunge')")
    one("hero.updateWorldMatrix(true,true);\n // A rolling helmet","""if(id==='spill'&&P.spill)poseSpill(a,dt);
 hero.updateWorldMatrix(true,true);
 // A rolling helmet""")
    one("if(roll||dead){\n  let y=","""if(id==='spill')footingSpill();
 if(roll||dead){
  let y=""")
    trim='conformTrim(worn,roll||dead||strike||!!lowEase||!!force'
    if trim in s:one(trim,trim+"||id==='spill'")
    return s
def main():
    if len(sys.argv)==3: pairs=[tuple(map(Path,sys.argv[1:]))]
    elif len(sys.argv)==1:
        base=here.parent/'tumble'
        pairs=[(base/'prototype.txt',here/'prototype.txt'),(base/'release/index.html',here/'index.html'),(base/'release/index.html',here/'release/index.html')]
    else:raise SystemExit('usage: python3 apply.py [source.txt destination.txt]')
    for src,dst in pairs:
        if src.resolve()==dst.resolve():raise ValueError('Provide a separate destination.')
        s=apply(src.read_text())
        dst.parent.mkdir(parents=True,exist_ok=True)
        dst.write_text(s)
        print(f'{dst.name}: {len(s)} chars')
if __name__=='__main__':main()
