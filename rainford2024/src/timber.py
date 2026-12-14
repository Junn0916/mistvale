"""Original pen and woodworking helpers, shared conventions with the standalone Mistgate art."""
def clamp(t,a=0,b=1):return min(b,max(t,a))
def xyz(p):return (p[0],-p[2],p[1])
def lerp(a,b,t):return a+(b-a)*t
R=random.Random(17426);n=R.uniform
def pigment(ink,u,v):return ((ink%4+.046+.908*u)/4,(ink//4+.046+.908*v)/4)
parts=[]
class Pen:
 def __init__(self,name,origin,layer):
  self.name=name;self.origin=Vec(origin);self.layer=layer;self.pts=[];self.uv=[];self.faces=[];self.index={};self.seen=set()
  parts.append(self)
 def plate(self,color,*p,uv=None):
  if uv is None:uv=[(0,0),(1,0),(1,1),(0,1)][:len(p)]
  face=[]
  for P,U in zip(p,uv):
   key=tuple(round(a,7) for a in P)
   if key not in self.index:self.index[key]=len(self.pts);self.pts.append(Vec(P))
   face.append(self.index[key]);self.uv.append(pigment(color,*U))
  assert len(face)==len(set(face)),self.name
  key=tuple(sorted(face))
  if key in self.seen:
   del self.uv[-len(face):];return
  self.seen.add(key);self.faces.append(face)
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
