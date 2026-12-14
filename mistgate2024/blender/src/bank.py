"""Build the editable Mistgate foreground in Blender. No source pixels, external assets or plug-ins."""
import bpy, sys, os, json, math, random, struct, zlib, hashlib, pathlib
import numpy as np
from mathutils import Vector
from math import sin,cos,pi,tau,hypot,exp
root=pathlib.Path(__file__).resolve().parent.parent
out=root/'deliverable'
out.mkdir(exist_ok=True)
R=random.Random(61431)
n=R.uniform
def sat(x): return min(max(0,x),1)
def ramp(a,b,x):
 t=sat((x-a)/(b-a));return t*t*(3-2*t)
def lift(x,z):
 return ramp(3.8,9.1,abs(z))*(.32+.145*sin(.64*x+.23*z)+.12*cos(1.15*z-.13*x))
def into(p):return (float(p[0]),-float(p[2]),float(p[1]))
def lower(x,z):return -.053+lift(x,z)
def bank(x,z):
 a,r=(x-3.415)*.342,(z-5.732)*.49
 t=a*a+r*r
 return lower(x,z)+ramp(1.03,.138,t)*(.26+.08*sin(2*x+.42*z)+.04*cos(z*4.17-x+.36*sin(x*3.8))+.025*cos(x*7.74+z*5.31))
S=512
def uv(tile,t,s):
 x,y,w,h=tile
 return ((x+2.75+(w-5.5)*t)/S,(y+2.75+(h-5.5)*s)/S)
class Piece:
 def __init__(self,name,origin,tile,kind):
  self.name=name;self.origin=origin;self.kind=kind;self.tile=tile
  self.points=[];self.uv=[];self.extras=[];self.faces=[];pieces.append(self)
 def p(self,point,t,s,attr):
  i=len(self.points);self.points.append(tuple(point));self.uv.append(uv(self.tile,t,s));self.extras.append(attr);return i
 def face(self,*f):
  if len(f)==3:self.faces.append(tuple(f));return
  a,b,c,d=f
  if n(0,1)<.5:self.faces.extend([(a,b,c),(c,d,a)])
  else:self.faces.extend([(b,c,d),(d,a,b)])
pieces=[]
# An irregular shelving face and three low shoulders follow the camber of the real-time ground.
shelf=Piece('01 - weathered bank',(3.41,0,5.66),(0,268,360,244),'loam')
nx,nz=20,12
grid=[]
for j in range(nz+1):
 row=[]
 for i in range(nx+1):
  t=(i+(n(-.27,.27) if i and i<nx else 0))/nx
  u=(j+(n(-.27,.27) if j and j<nz else 0))/nz
  x=.13+t*6.51;z=3.38+u*4.87;y=bank(x,z)
  if i==0 or j==0 or i==nx or j==nz:y-=.12
  row.append(shelf.p((x,y,z),t,u,(y,0,0)))
 grid.append(row)
for j in range(nz):
 for i in range(nx):shelf.face(grid[j][i],grid[j+1][i],grid[j+1][i+1],grid[j][i+1])
# Front faces are hand-set, not a cloud of displaced spheres. Five main plates share 
# an inclined bedding plane, and the strata part around a dark V-shaped fracture.
outline=[(-.76,-.87),(-.23,-1.01),(.54,-.91),(.88,-.66),(1,-.23),(.964,.39),(.64,.77),(.47,.898),(.22,.79),(.135,.903),(-.33,.94),(-.77,.735),(-.99,.37),(-1,-.29)]
def rock(name,x,z,rx,rz,H,slant,spin,tile,major=True,style=0,idx=0):
 base=bank(x,z)-.142
 piece=Piece(name,(x,base,z),tile,'rock')
 defs=[(-.24,1,.99),(.08,1.051,.878),(.34,1.,.719),(.72,.931,.521),(.892,.838,.381),(1,.648,.228)]
 if not major:defs=[(-.55,1,.99),(.1,1.035,.837),(.74,.86,.47),(.96,.57,.25)]
 shape=outline[:] if major else [(cos(tau*i/8-pi*.65),sin(tau*i/8-pi*.65)) for i in range(8)]
 if style==1:shape=[(-u,-v) for u,v in shape]
 count=len(shape);rings=[]
 phase=n(-3,3)
 dent=[n(.923,1.09) for _ in shape]
 for k,(height,rr,ur) in enumerate(defs):
  row=[]
  for j,(u,v) in enumerate(shape):
   f=(j+.62)*tau/count+phase
   nick=(1 if (style==0 and j==8) or (style==1 and j==3) else 0)*(.15 if k==3 else .072 if k==4 else 0)
   r=(rr-nick)*dent[j]*n(.97,1.021)
   t=height+n(-.032,.034)+.023*sin(f*2.341+.43*k)-nick*.236
   a=rx*(u*r-.132*t);b=rz*(v*r-.081*t)
   xx=x+a*cos(spin)-b*sin(spin);zz=z+a*sin(spin)+b*cos(spin)
   yy=base+H*(t+slant*u-.052*v)
   if k==0:yy=min(yy,lower(xx,zz)-.121)
   row.append(piece.p((xx,yy,zz),.5+.462*ur*cos(f),.5+.462*ur*sin(f),(t,style,idx)))
  rings.append(row)
 for a,b in zip(rings,rings[1:]):
  for j in range(count):
   k=(j+1)%count;piece.face(a[j],b[j],b[k],a[k])
 center=piece.p((x-rx*.157,base+H*1.034,z-rz*.078),.5,.5,(1.04,style,idx))
 for j in range(count):piece.face(center,rings[-1][(j+1)%count],rings[-1][j])
 return piece
rock('02 - split crown',3.145,5.168,1.228,1.158,1.211,-.159,-.107,(0,0,263,262))
rock('03 - righthand ledge',4.69,5.64,1.027,1.033,.739,-.131,.181,(264,0,149,158),True,1,1)
rock('04 - forechip',2.055,5.984,.77,.741,.472,.051,.098,(264,160,122,106),True,0,2)
rock('05 - pale flake',3.83,6.372,.644,.44,.401,-.093,.057,(414,0,98,106),False,0,3)
rock('06 - inturned spur',5.561,5.763,.534,.66,.482,-.122,-.532,(414,107,98,80),False,1,4)
rock('07 - low slab',1.784,5.262,.568,.618,.685,.076,-.68,(387,188,125,79),False,1,5)
chips=[(1.243,5.96,.32,.35,.272), (2.554,6.653,.427,.216,.215),(4.388,6.68,.289,.357,.238),
       (1.793,6.71,.301,.244,.177),(3.024,6.464,.341,.358,.398),(5.83,6.41,.283,.249,.221),
       (3.46,6.746,.318,.277,.172),(5.178,6.68,.286,.318,.172),(1.165,5.323,.368,.285,.302)]
for j,(x,z,rx,rz,h) in enumerate(chips):
 rock(f'{j+8:02} - scree',x,z,rx,rz,h,n(-.195,.123),n(-.8,.75),(361+j%3*50,269+j//3*49,50,49),False,j%2,9+j)
# Small clumps of bog myrtle are part of this bank, not a second vegetation system.
sprigs=Piece('17 - trailing myrtle',(3.64,0,6.59),(361,418,151,93),'sedge')
for j,(x,y,z,b,r) in enumerate([
 (1.46,bank(1.46,6.393),6.393,.176,.21),(4.15,bank(4.15,6.682),6.682,.182,.19),
 (5.493,bank(5.493,6.524),6.524,.194,.31),(2.975,bank(2.975,6.87),6.87,.104,.16),
 (4.205,.768,5.951,.194,.151), (1.999,.739,5.167,.117,.19),(3.262,1.246,5.424,.094,.112)]):
 for k in range(11):
  a=n(-pi,pi);xx=x+n(-b,b);zz=z+n(-b,b);yy=y-.046
  d=r*n(.55,1.42);u=xx+cos(a)*d*.69;v=zz+sin(a)*d*.59
  width=n(.022,.054);ht=d*n(.51,1.35);hue=n(.09,.913)
  p=sprigs.p((xx,yy,zz),hue,.03,(0,0,0));l=sprigs.p(((xx+u)*.5-width,yy+ht*.56,(zz+v)*.5),hue-.07,.48,(0,0,0))
  rr=sprigs.p(((xx+u)*.5+width,yy+ht*.61,(zz+v)*.506),hue+.07,.61,(0,0,0))
  q=sprigs.p((u,yy+ht,v),hue,.971,(0,0,0));sprigs.face(p,rr,q,l)
exec(compile((root/'src/quarry.py').read_bytes(),str(root/'src/quarry.py'),'exec'))
exec(compile((root/'src/author.py').read_bytes(),str(root/'src/author.py'),'exec'))

