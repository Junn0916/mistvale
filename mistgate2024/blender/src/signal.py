"""Rime Signal • a static, original waymark; every piece is authored here, no imported art."""
from math import sin,cos,pi,tau,hypot,exp,sqrt
import bpy,bmesh,struct,zlib,random,hashlib,json
from pathlib import Path
from mathutils import Vector as Vec
import numpy as np
root=Path(__file__).resolve().parent.parent
out=root/'deliverable'
def run(name):exec(compile((root/'src'/name).read_bytes(),str(root/'src'/name),'exec'),globals(),globals())
run('folio.py')
def clamp(t,a=0,b=1):return min(b,max(a,t))
def ramp(a,b,t):
 t=clamp((t-a)/(b-a));return t*t*(3-2*t)
def lift(x,z):
 return ramp(3.8,9.1,abs(z))*(.32+.145*sin(.64*x+.23*z)+.12*cos(1.15*z-.13*x))+ramp(6.2,21,-z)*(1.15+.46*sin(.33*x-.45*z)+.56*cos(.22*x+.71*z))
def xyz(p):return (p[0],-p[2],p[1])
def lerp(a,b,t):return a+(b-a)*t
R=random.Random(17426);n=R.uniform
def pigment(ink,u,v):return ((ink%4+.046+.908*u)/4,(ink//4+.046+.908*v)/4)
parts=[]
class Pen:
 def __init__(self,name,origin,layer):
  self.name=name;self.origin=Vec(origin);self.layer=layer;self.pts=[];self.uv=[];self.faces=[];self.index={}
  parts.append(self)
 def plate(self,color,*p,uv=None):
  if uv is None:uv=[(0,0),(1,0),(1,1),(0,1)][:len(p)]
  face=[]
  for P,U in zip(p,uv):
   key=tuple(round(a,7) for a in P)
   if key not in self.index:self.index[key]=len(self.pts);self.pts.append(Vec(P))
   face.append(self.index[key]);self.uv.append(pigment(color,*U))
  assert len(face)==len(set(face)),self.name
  self.faces.append(face)
 def hull(self,rows,color,close=False):
  M=len(rows[0]);N=len(rows)
  for j in range(1,N):
   for i in range(M):
    k=(i+1)%M
    ink=color if type(color)==int else color[(j-1)%len(color)]
    self.plate(ink,rows[j-1][i],rows[j][i],rows[j][k],rows[j-1][k],
     uv=[(i/M,(j-1)/(N-1)),(i/M,j/(N-1)),((i+1)/M,j/(N-1)),((i+1)/M,(j-1)/(N-1))])
  if close:
   ink=color if type(color)==int else color[-1];ring=rows[-1];center=sum(ring,Vec())/M
   for i in range(M):self.plate(ink,center,ring[(i+1)%M],ring[i],uv=[(.5,.5),(.5+.44*cos(tau*(i+1)/M),.5+.44*sin(tau*(i+1)/M)),(.5+.44*cos(tau*i/M),.5+.44*sin(tau*i/M))])
 def lathe(self,rows,ink,m=8,phase=0,rough=0):
  rings=[]
  distortion=[1+n(-rough,rough) for j in range(m)]
  for x,y,z,r,d in rows:
   ring=[]
   for j in range(m):
    a=j*tau/m+phase;f=distortion[j]*(1+n(-rough*.51,rough*.62))
    ring.append(Vec((x+cos(a)*r*f,y+r*n(-rough,rough)*.22,z+sin(a)*d*f)))
   rings.append(ring)
  self.hull(rings,ink,True)
 def arc(self,coords,radii,ink,m=6,close=False):
  path=list(map(Vec,coords));rings=[]
  trans=Vec((0,0,1))
  for j,v in enumerate(path):
   tangent=(path[min(len(path)-1,j+1)]-path[max(0,j-1)]).normalized()
   if abs(tangent.dot(trans))>.97:trans=Vec((1,0,0))
   s=tangent.cross(trans).normalized();trans=s.cross(tangent).normalized()
   ring=[v+(s*cos(tau*k/m)+trans*sin(tau*k/m))*radii[j] for k in range(m)]
   rings.append(ring)
  self.hull(rings,ink,close)
 def beam(self,a,b,r,d,ink,m=6):self.arc([a,b],[r,d],ink,m,True)
 def ring(self,origin,r,w,color,frm=0,to=tau,steps=24):
  a=Vec(origin);self.arc([a+Vec((r*cos(lerp(frm,to,j/steps)),r*sin(lerp(frm,to,j/steps)),0)) for j in range(steps+1)],[w]*(steps+1),color,5)
 def fall(self,origin,length,width,ink,gap,scroll=.12):
  a=Vec(origin);p=[]
  for j in range(6):
   t=j/5;q=a+Vec((scroll*sin(t*3.72+gap)*t+.09*t,-length*t,-.18*sin(t*3.26+gap)*t))
   d=width*.5*(1-.12*t)
   p.append([q+Vec((-d,.071*t,0)),q+Vec((d,-.06*t,d*.34))])
  for j in range(5):
   self.plate(ink,p[j][0],p[j+1][0],p[j+1][1],p[j][1],uv=[(0,1-j/5),(0,1-(j+1)/5),(1,1-(j+1)/5),(1,1-j/5)])
  self.plate(ink,p[-1][0],p[-1][0]+Vec((.05,-.18,.01)),p[-1][0].lerp(p[-1][1],.5))
  self.plate(ink,p[-1][1],p[-1][1]+Vec((.041,-.23,.03)),p[-1][0].lerp(p[-1][1],.6))
X=5.15;Z=-11.3;Y=lift(X,Z)+.08
def o(x,y,z=0):return Vec((X+x,Y+y,Z+z))
# A footing of layered slate, sawn oak, iron ties, and a narrow tapered daymark.
foot=Pen('01 | Canted stone footing',o(0,0),0)
foot.lathe([(*o(0,y),r,r*.718) for y,r in [(-.66,2.12),(.093,2.17),(.316,1.885),(.365,1.749)]],[0,0,12],10,.41,.136)
for s in [-1,1]:
 foot.lathe([(*o(s*1.218,y,.535),r,r*.63) for y,r in [(-.446,.81),(.031,.764),(.273,.645),(.324,.596)]],[0,0,12],7,.138,.096)
foot.lathe([(*o(0,y),r,r*.751) for y,r in [(.286,1.46),(.472,1.46),(.539,1.357)]],[2,6],10,.164)
wood=Pen('02 | Split oak trestle',o(0,.5),0)
for s in [-1,1]:
 wood.beam(o(s*1.13,.44,.299),o(s*.332,2.363,.17),.144,.107,2,7)
 wood.beam(o(s*1.13,.44,-.398),o(s*.332,2.363,-.192),.144,.107,1,7)
 wood.beam(o(s*1.064,.747,.328),o(s*.754,.825,-.431),.109,.114,6,6)
 wood.beam(o(.11*s,.718,.414),o(s*2.87,2.931,-.62),.097,.061,2,5)
 wood.beam(o(-.91*s,.725,.348),o(.81*s,1.258,.343),.069,.056,3 if s==1 else 2,5)
for y,w,k in [(.635,1.59,2),(1.307,1.153,1),(1.484,1.29,2),(1.597,1.017,6)]:
 wood.beam(o(-w,y,.36),o(w,y,.36),.087,.087,k,5)
for s in (-1,1):
 wood.fall(o(s*1.176,1.496,.468),.546,.192,3,.971*s)
wood.lathe([(*o(0,y,-.2),r,r) for y,r in [(.4,.22),(1.741,.166),(3.474,.125),(4.277,.059)]],2,7)
mast=Pen('03 | Wind tail',o(0,3.67),0)
for a,b in zip([0,.219,.606,1.,1.442],[.219,.606,1.,1.442,1.912]):
 def f(t,h):return o(t,4.14+.117*sin(t*3.7)-t*.125-h*(.342-.131*t),.21*sin(t*3.8)-.17)
 mast.plate(10,f(a,0),f(a,1),f(b,1),f(b,0))
mast.lathe([(*o(0,y,-.2),r,r) for y,r in [(4.23,.039),(4.327,.101),(4.438,.021)]],7,7)
# The vanes are pivoting signboards in fiction. All elements in this asset are stationary.
for side in [-1,1]:
 ix=1 if side<0 else 2
 wing=Pen(('04 | West' if side<0 else '07 | East')+' • verdigris vanes',o(0,1.7),ix)
 frame=Pen(('05 | West' if side<0 else '08 | East')+' • timber and brass',o(0,1.7),ix)
 charms=Pen(('06 | West' if side<0 else '09 | East')+' • tide knots',o(0,1.7),ix)
 def hull(t,row):
  x=.393+4.33*t
  top=2.316+1.524*t+.483*sin(1.063*pi*t)+side*(.131*t-.09*sin(pi*t))
  z=-.176-.85*sin(pi*t)+.383*t+.097*sin(3.*pi*t)*side
  h=.49*(1-t)+1.116*(max(0,sin(pi*t))**.71)
  return o(side*(x-.253*row*(1-t)),top-h*row,z+.19*row-.37*sin(row*pi)*sin(t*pi))
 for row,size,kind in [(0,.094,2),(.077,.046,6),(.748,.032,8),(1,.063,6)]:
  frame.arc([hull(j/18,row) for j in range(19)],[lerp(size,.021,j/18) for j in range(19)],kind,5)
 for j in range(10):
  aa=(j+.023)/10;b=(j+.978)/10
  # Front/back edge warps make each sail panel catch the same live main light differently.
  for band in range(4):
   u=band*.25;v=(band+1)*.25
   k=4 if j%4 in (0,1) else 5
   a=hull(aa,u);p=hull(aa,v);q=hull(b,v);r=hull(b,u)
   shift=Vec((0,-.07-.085*(j%3),.052))
   if band==3:q+=shift
   if band==0:r+=Vec((0,.072 if j in (3,8) else 0,.037))
   wing.plate(k,a,p,q,r,uv=[(0,1-u),(0,1-v),(1,1-v),(1,1-u)])
  if j>0:
   frame.arc([hull(j/10,h)+Vec((0,0,.069)) for h in [0,.256,.51,.83,1]],[.049,.045,.034,.032,.027],6 if j%3==0 else 2,5)
   bottom=hull(aa,1)
   frame.plate(3,bottom,hull(b,1)+shift,hull(b,1)+shift+Vec((0,-.082,.041)),bottom+Vec((0,-.086,.04)))
  if j in [2,5,7]:
   origin=hull(aa,1)+Vec((0,-.033,.056));length=[.55,.124,.347][[2,5,7].index(j)]+.047*side
   p=origin+Vec((.031,-length,.095))
   charms.beam(origin,p,.023,.019,2,4)
   charms.lathe([(*(p+Vec((0,f,0))),r,r) for f,r in [(0,.044),(-.109,.109),(-.172,.124),(-.196,.069)]],[7,6,7],7)
   charms.fall(p+Vec((0,-.176,.01)),.223+.226*(1 if j==5 else 0),.122,10,side*4.03+j)
 frame.arc([o(side*.78,1.285),o(side*1.63,1.738,-.43),o(side*2.29,2.196,-.611),hull(.646,.79)],[.092,.073,.052,.021],1,6)
 frame.arc([hull(t,0)+Vec((0,.076,0)) for t in [.37,.49,.61,.71,.81,.91,1]],[.084,.126,.118,.093,.074,.053,.008],4,6)
 frame.arc([hull(.91,.3),hull(.972,.072)+Vec((0,.018,.026)),hull(1,0)+Vec((side*.15,.186,-.074))],[.054,.061,.01],6,5)
# A layered, open bronze belfry around the one warm point in the mist.
cage=Pen('10 | Patinated crown',o(0,2.52,.45),3)
for d in [-.306,.506]:
 cage.ring(o(0,2.57,d),.99,.123,1,steps=30)
 cage.ring(o(0,2.57,d+.087),.953,.05,6,steps=30)
for s in [-1,1]:
 cage.beam(o(s*.871,1.481,.59),o(s*.884,2.593,.56),.115,.092,3,6)
 cage.beam(o(s*.932,1.573,.621),o(s*.97,1.573,-.361),.079,.056,6)
 for a in (0,.72,1.227):
  p=o(s*cos(a),2.57+sin(a),.52);q=o(s*cos(a),2.57+sin(a),-.381)
  cage.beam(p,q,.083,.079,2,6)
  cage.beam(p,p+Vec((0,.026,.185)),.106,.07,7,7)
for hi,r,k in [(1.54,1.067,2),(1.673,.88,6),(3.384,1.022,4),(3.515,.764,6),(3.711,.299,5)]:
 cage.lathe([(*o(0,hi-.03,.167),r,r*.712),(*o(0,hi+.071,.167),r*.85,r*.639),(*o(0,hi+.163,.167),r*.578,r*.51)],k,10,pi/10)
lantern=Pen('11 | North lamp and crown wire',o(0,2.49,.621),3)
lantern.ring(o(0,2.51,.569),.736,.033,7,steps=26)
lantern.beam(o(0,3.473,.592),o(0,2.85,.592),.039,.043,8)
lantern.lathe([(*o(0,h,.633),r,r*.806) for h,r in [(1.881,.093),(1.972,.346),(2.02,.271),(2.185,.358),(2.59,.417),(2.76,.38),(2.839,.48),(2.91,.282),(3.037,.091)]],[6,7,9,11,9,7,4,6],10,pi/10)
for j in range(8):
 a=tau*j/8
 lantern.arc([o(r*cos(a),h,.633+.814*r*sin(a)) for h,r in [(1.976,.28),(2.175,.369),(2.59,.427),(2.826,.393)]],[.026,.019,.021,.035],6 if j%2 else 8,4)
lantern.fall(o(0,1.955,.654),.398,.115,10,.081)
run('wayroots.py')
run('capsule.py')

