"""Rainford / original outdoor diorama. Run with Blender 4.3.2 in background mode."""
import bpy, pathlib, random, json, zlib, struct, hashlib, bisect
from math import sin,cos,pi,tau,hypot,exp,sqrt,atan2,ceil
from mathutils import Vector as Vec
import numpy as np
root=pathlib.Path(__file__).resolve().parent.parent
out=root/'art';out.mkdir(exist_ok=True)
def run(name): exec(compile((root/'src'/name).read_bytes(),str(root/'src'/name),'exec'),globals(),globals())
run('pigment.py');run('timber.py')
def smooth(a,b,t):
 f=clamp((t-a)/(b-a));return f*f*(3-2*f)
def gauss(t):return exp(-t*t)
def berm(x,z):
 a=abs(x)
 close=abs(z);e=.654*sin(1.042*x+.357*z)+.571*cos(.282*x-.361*z)
 shore=.139-1.476*smooth(min(3.091,2.94+.139*sin(z*.88)+.29*sin(z*.46+x*.135)),1.418,a)
 move=smooth(3.12,6.13,a)
 grade=(.404 if x<0 else .978)*smooth(3.12,12.332,a)
 slope=.996*smooth(4.224,9.572,close)+2.48*smooth(9.178,19.51,-z)
 s=slope*(.947+.228*cos(.479*x+.316*z)+.175*sin(.873*z-.281*x))
 tilt=move*(.085*e+.068*cos(z*1.12+x*.54)+.053*sin(x*1.21+.173*z))+.17*smooth(7.,11.7,close)*e
 # The near stream runs out of frame rather than rising into a background hill.
 s*=smooth(1.66,4.56,a) if z>0 else smooth(1.36,3.92,a)+.47*smooth(9,12.8,-z)*(1.-smooth(1.36,3.92,a))
 # The upper creek bends toward the near bank behind the western pine.
 bend=smooth(6.37,11.6,-z)*(.377+.409*sin((z+12.46)*.943))
 shim=sin(.79*z+.63*x)*.137*smooth(2.77,4.51,close)
 flood=lerp(0.,-.738*smooth(8.6,18.,-z),smooth(3.,1.18,a))
 # Near lip stays below the stage: shoulders drain into a shallow open bog.
 runoff=smooth(4.424,7.82,z)
 s*=1.-.744*runoff
 lowbank=.199*runoff+.319*smooth(-5.2,-7.616,x)*smooth(4.35,5.47,z)
 return shore+s+grade+tilt+flood-lowbank+(bend*(1. if x>0 else -1.)+shim)*smooth(1.,1.91,a)*smooth(3.62,2.112,a)
gridX=[.84,1.34,1.78,2.091,2.435,2.741]+[round(3.12+i*.39,4) for i in range(38)]+[19.305,21.35,24.72,29.65,34.5,44.8,55.7,68.4]
gridZ=[-44,-36,-29,-24,-20,-18,-16.5,-15.6,-14.5,-13.6,-12.41,-11.35,-10.7]+[round(-10+.4*i,4) for i in range(51)]+[11.54,14.1,18.2,24.7]
banks={};gY={}
for s,label in [(-1,'West | retreat meadow'),(1,'East | listening bank')]:
 bank=Pen(label,(s*5,0,0),0);banks[s]=bank
 heights=[[round(berm(x*s,z),6)for x in gridX] for z in gridZ];gY[s]=heights
 for j,z in enumerate(gridZ[:-1]):
  for i,x in enumerate(gridX[:-1]):
   p=(s*x,heights[j][i],z);q=(s*x,heights[j+1][i],gridZ[j+1])
   r0=(s*gridX[i+1],heights[j+1][i+1],gridZ[j+1]);r1=(s*gridX[i+1],heights[j][i+1],z)
   color=0 if abs(z)<3.17 else 4 if abs(z)<9.24 else 14
   if s>0:bank.plate(color,p,q,r0);bank.plate(color,r0,r1,p)
   else:bank.plate(color,p,r0,q);bank.plate(color,r0,p,r1)
def interp(x,z):
 A=abs(x);y=gY[-1 if x<0 else 1]
 i=max(0,min(len(gridX)-2,bisect.bisect_right(gridX,A)-1))
 j=max(0,min(len(gridZ)-2,bisect.bisect_right(gridZ,z)-1))
 u=clamp((A-gridX[i])/(gridX[i+1]-gridX[i]));v=clamp((z-gridZ[j])/(gridZ[j+1]-gridZ[j]))
 return (1-max(u,v))*y[j][i]+min(u,v)*y[j+1][i+1]+max(0,u-v)*y[j][i+1]+max(0,v-u)*y[j+1][i]
def deck(x):return .139+.436*(1-clamp(abs(x)/3.12)**2)
def land(x,z):
 if abs(x)<3.12 and abs(z)<2.7:return deck(x)
 return interp(x,z)
def lane(u):
 return 2.081+1.991*smooth(3.26,6.82,abs(u))+.142*smooth(6.82,9.21,abs(u))
def route(x):
 return (.44*sin(x*.54)+.152*sin(x*1.167))*smooth(3.23,6.82,abs(x))
def spare(x,z):return abs(z-route(x))-lane(x)
routeData={'surfaceX':gridX,'surfaceZ':gridZ,'heights':[gY[-1],gY[1]],'bridge':[-3.12,3.12,2.681],'travel':[-9.531,10.08],'water':-.683,'lamps':[]}
def place(x,y,z):return Vec((x,y,z))
def plank(q,ink,x0,x1,z0,z1,h0,h1,d,side=1):
 a=Vec((x0,h0,z0));b=Vec((x0,h0,z1));c=Vec((x1,h1,z1));e=Vec((x1,h1,z0));r=Vec((0,d,0))
 q.plate(ink,a,b,c,e,uv=[(0,0),(0,1),(1,1),(1,0)])
 q.plate(side,a-r,b-r,b,a);q.plate(side,b-r,c-r,c,b);q.plate(side,c-r,e-r,e,c);q.plate(side,e-r,a-r,a,e)
 q.plate(1,a-r,e-r,c-r,b-r)
def oak(q,a,b,r,d,col=1,sides=7):q.beam(Vec(a),Vec(b),r,d,col,sides)
def column(q,x,z,pairs,color,k=7,phase=0):
 q.lathe([(x,y,z,r,r) for y,r in pairs],color,k,phase)
def bell(p,a,r,flame=11):
 x,y,z=a
 column(p,x,z,[(y+r*t,r*v)for t,v in [(-1.04,.237),(-.815,.78),(-.692,.698),(-.412,.917),(.249,.948),(.687,.741),(.772,1.071),(1.117,.194)]],
        [2,8,9,flame,9,8,4],8,.391)
 for j in range(5):
  t=j*tau/5+.283;u=.839*r*cos(t);v=.839*r*sin(t)
  oak(p,(x+u*.765,y-.804*r,z+v*.765),(x+u,y+.734*r,z+v),.052*r,.061*r,8,4)
def lantern(p,x,y,z,r,hue,light,reach):
 bell(p,(x,y,z),r)
 routeData['lamps'].append([x,y,z,r,*hue,light,reach])
run('bridge.py');run('pavilion.py');run('brush.py');run('bloom.py');run('scene.py')

