"""A raised ferry-house in the distance: the glazed bell is the single navigation anchor."""
X=4.715;Z=-13.31;Y=interp(X,Z)-.014
def at(x,y,z):return Vec((X+x,Y+y,Z+z))
base=Pen('House | dry stone stilts',at(0,0,0),3)
beacon=Pen('House | harbour bell',at(0,.609,.57),3)
roof=Pen('House | sloped slate and copper cap',at(0,2.67,0),3)
light=Pen('House | suspended paper lantern',at(0,1.741,.866),3)
base.lathe([(*at(0,y,0),r,r*.73) for y,r in [(-1.782,2.51),(-.126,2.196),(.177,1.931),(.287,1.861)]],[5,5,4],10,.04,.067)
plank(base,2,X-1.942,X+1.942,Z-1.341,Z+1.341,Y+.427,Y+.427,.142)
for s in [-1,1]:
 for t in [-1,1]:
  a=at(s*1.211,.329,t*1.012)
  beacon.lathe([(*at(s*1.211,y,t*1.012),r,r)for y,r in [(.287,.206),(.64,.172),(2.211,.12),(2.427,.167),(2.519,.17)]],[5,2,1,4],7)
  beacon.beam(at(s*1.211,1.861,t*1.012),at(s*.691,2.522,t*1.012),.071,.071,2)
  beacon.beam(at(s*1.211,2.101,t*1.012),at(s*1.67,2.542,t*1.012),.071,.071,1)
 for h in [.61,.91]:
  beacon.beam(at(-1.791,h,s*1.274),at(1.791,h,s*1.274),.051,.055,1)
  beacon.beam(at(s*1.747,h,-1.274),at(s*1.747,h,1.274),.056,.056,2)
 for k in range(6):
  x=-1.744+.696*k
  beacon.beam(at(x,.409,s*1.271),at(x,1.031,s*1.271),.054,.066,1)
 # Deliberately dark side shutters to separate the aperture from the surrounding fog.
 for k in range(7):
  x=s*(.815+.091*k);d=.079
  beacon.plate(1,at(x,.794,.85),at(x,2.371,.85),at(x+d,2.371,.85),at(x+d,.794,.85))
 beacon.fall(at(s*1.663,2.561,.984),.739,.221,2,1.33*s)
 for t in [-1,1]:
  base.beam(at(s*1.572,-1.11,t*1.303),at(s*1.572,.39,t*1.303),.145,.161,1)
  base.beam(at(s*1.531,-.61,t*1.302),at(s*.796,.31,t*1.302),.079,.062,1)
for h,c in [(2.324,2),(2.436,8),(2.537,2)]:
 plank(beacon,c,X-1.847,X+1.847,Z-1.305,Z+1.305,Y+h,Y+h,.096,1)
# A square bell roof with folded corners. Each seam is a narrow single ridge.
def tile(j,t,k):
 a=-1.+k/6.
 w=2.086-1.833*t;d=1.508-1.281*t
 b=2.49+.959*t*t+.144*t+.374*(1.-t)**2*a**4
 return at(w*a,b,-d) if j==0 else at(w,b,d*a) if j==1 else at(-w*a,b,d) if j==2 else at(-w,b,-d*a)
for j in range(4):
 for k in range(12):
  for v in range(4):
   a=v*.25;b=a+.25
   roof.plate(4 if (j+k)%5==0 else 14,tile(j,a,k),tile(j,b,k),tile(j,b,k+1),tile(j,a,k+1))
  roof.beam(tile(j,0,k),tile(j,0,k+1),.073,.078,4,4)
  if k%3==0:
   roof.arc([tile(j,t/5,k)+Vec((0,.026,0))for t in range(6)],[.036,.038,.048,.046,.044,.042],4 if k else 2,4)
roof.lathe([(*at(0,h,0),r,r)for h,r in [(3.532,.459),(3.71,.359),(3.752,.446),(3.916,.188),(4.132,.109),(4.344,.039)]],[8,4,5,2,2],8,.157)
roof.beam(at(0,4.082,0),at(0,4.744,0),.016,.046,1)
# A loop of lacquered hardwood hangs beyond the balcony.
light.ring(at(0,1.642,.991),.766,.057,2,steps=22)
light.beam(at(0,2.412,1.013),at(0,2.09,1.013),.039,.044,8)
lantern(light,X,Y+1.649,Z+1.095,.506,(1.,.547,.162),1.773,5.351)
light.fall(at(0,1.189,1.127),.224,.113,15,.192)
routeData['harbour']=[X,Y+1.649,Z+1.095]
# Low guide steps draw a diagonal pick-up line below the lamp without closing either flank.
for j in range(8):
 z=Z+1.358+j*.378;x=X-.117*j
 h=max(interp(x-.5,z),interp(x+.5,z))+.075
 plank(base,5,x-.571,x+.568,z-.225,z+.221,h,h-.011,.291,5)

