"""Bridge and folded waymarks. Pegs and rails remain outside the walking width."""
bridge=Pen('Ferry crossing | split oak deck',(0,.16,0),1)
joints=Pen('Ferry crossing | black iron & lap joints',(0,.16,0),1)
lash=Pen('Ferry crossing | damp twisted rope',(0,.16,0),1)
ends=Pen('Ferry crossing | cedar piers',(0,.16,0),1)
N=23
for j in range(N):
 a=-3.145+j*6.29/N;b=a+6.29/N
 g=n(.003,.007);p=a+g;d=b-g
 u=-2.748+n(-.06,.04);v=2.731+n(-.047,.069)
 # Individual thick boards disappear into the slope at each abutment.
 plank(bridge,2,p,d,u,v,deck(p),deck(d),n(.16,.206))
 plank(bridge,1,a,b,-2.666,2.679,deck(a)-.061,deck(b)-.061,.164)
 for z in [-2.026,2.09]:
  f=(d+p)*.5
  column(joints,f,z,[ (deck(f)-.006,.035),(deck(f)+.014,.035),(deck(f)+.024,.027)],8,5)
 if j%4==1:
  h=deck(p);z=1.574
  bridge.plate(1,(p+.113,h+.004,z),(p+.132,h+.006,z+.62),(p+.161,h+.009,z+.753),(p+.145,h+.008,z+.122))
for s in [-1,1]:
 for j in range(7):
  x=-3.18+j*6.36/7;d=x+6.36/7
  z=s*2.48;dz=.122
  plank(bridge,1,x,d,z-dz,z+dz,deck(x)+.049,deck(d)+.049,.128,2)
  plank(ends,1,x,d,z-.157,z+.157,deck(x)-.183,deck(d)-.183,.26,1)
 # A low, open front edge keeps every passing lane above the silhouette of the rail.
 for i,f in enumerate([-2.856,2.856]):
  z=-2.546 if s<0 else 2.66;t=deck(f);h=t+(.982 if s<0 else .059)
  column(ends,f,z,[(-1.04,.191),(t-.32,.189),(t+(.084 if s<0 else -.064),.16),(h-.058,.158),(h,.181),(h+.081,.079)],[1,2,2,8,4],7,.37)
  for y in ([h-.137,h-.184,h-.235] if s<0 else [h-.129]):
   column(lash,f,z,[(y-.02,.167),(y+.018,.17)],2,7,.37)
  z2=z-s*.26
  oak(ends,(f-.094,-.639,z2),(f-.884*(1 if i else -1),.09,z2),.115,.111,1)
  if s<0:
   # Rear two lights are deliberately less bright than the high, far shore lantern.
   lantern(joints,f,h+.254,z,.19,(1.,.468,.126),.921 if i==0 else .583,3.91)
 if s<0:
  for k in [0,1]:
   line=[(-2.842+j*.35525,1.108-.258*k-.456*sin(pi*j/16),z)for j in range(17)]
   lash.arc(line,[.032 if not k else .021]*17,2,5)
 else:
  for f in [-1.71,1.76]:
   oak(ends,(f,-1.,z),(f,deck(f)+.081,z),.137,.107,1)
   oak(joints,(f,-.295,z+.046),(f+.602,.078,z+.062),.053,.047,2)
  lash.arc([(-2.836+j*.3545,deck(-2.836+j*.3545)+.086+.013*abs(j-8)/8,z) for j in range(17)],[.024]*17,2,4)
for s in [-1,1]:
 for i in range(3):
  f=s*(3.16+i*.276)
  for z in [-2.371,2.387]:
   a=f-.117;b=f+.148
   plank(ends,5,a,b,z-.314,z+.322,land(a,z)+.024,land(b,z)+.029,.22,5)
# A warm open gate on the safe bank; the route itself remains empty.
safe=Pen('Meadow | safe-lane markers',(-7,0,-4.88),2)
for i,(x,z,h) in enumerate([(-8.972,-5.539,1.818),(-5.364,-4.45,1.736)]):
 y=land(x,z);b=y+h;r=.096 if i else .073
 column(safe,x,z,[(y-.244,r*1.94),(y+.341,r*1.56),(b-.079,r),(b+.319,r*.94)],1,6,.42)
 safe.arc([(x-.144,b+.162,z),(x+.366,b+.217,z),(x+.619,b+.296,z)], [r,r*.69,r*.345],2,5)
 oak(safe,(x,b-.131,z),(x+.261,b+.209,z),.037,.052,2,4)
 oak(safe,(x+.42,b+.228,z),(x+.42,b+.057,z),.016,.021,8,4)
 lantern(safe,x+.42,b-.183,z,.222,(1,.563,.205),.886,4.616)
 safe.fall((x-.065,b+.061,z+.058),.385,.214,4,.013,.052)
# Right side is suggested as the direction to watch, never an active enemy or a game trigger.
warning=Pen('East gap | storm-torn warning pennon',(6.425,0,-5.45),2)
base=(6.439,-5.185)
x,z=base;y=land(x,z)
def post(t):return Vec((x+.79*t,y+2.588*t,z-.095*t))
warning.arc([post(t) for t in [-.26,.08,.63,1,1.041]],[.189,.159,.081,.072,.061],1,7)
for f in [.17,.23,.81,.935]:
 oak(warning,post(f),post(f+.034),.121,.121,2,7)
oak(warning,(x-.532,y-.13,z+.17),post(.367),.133,.092,1)
oak(warning,post(.933)+Vec((.17,0,0)),post(.932)+Vec((-1.284,.188,.023)),.087,.058,2)
warning.fall(post(.931)+Vec((-.661,.12,.083)),1.412,.823,3,2.92,.263)
warning.fall(post(.93)+Vec((-1.127,.139,.19)),.78,.144,10,3.76,.293)
warning.fall(post(.926)+Vec((-.182,.144,-.02)),1.668,.11,3,3.87,.205)
for i in range(4):
 a=8.109+i*.389;d=-5.631+i*.111;h=land(a,d)
 oak(warning,(a,h-.226,d),(a+n(.11,.63),h+n(.39,1.268),d+.13),.151,.097,1)
oak(warning,(8.226,y+.688,-5.57),(9.91,y+.217,-5.203),.079,.063,2)


# Weathered narrow planks from the stone hoof-path brace both ends of the deck.
for sign in [-1,1]:
 for j in range(2):
  f=sign*(3.194+.277*j)
  lo=f-.135;hi=f+.139;l=-2.131+.156*(j-.5);r=2.198-.063*j
  plank(bridge,2,lo,hi,l,r,interp(lo,0)+.031,interp(hi,0)+.034,.149)
 for k in range(4):
  x=sign*(3.827+k*.44);z=.21+.81*cos(k*2.23+sign)
  rx=.201*(1.+.22*sin(x));rz=.639*(1.143+.13*sin(k*1.7))
  path=[(x-rx*.97,z-rz*.673),(x-rx*.72,z+rz*.881),(x+.11*rx,z+rz),(x+rx*.751,z+rz*.649),(x+rx*.91,z-rz*.771),(x-.24*rx,z-rz*.986)]
  for n0 in range(6):
   x0,z0=path[n0];x1,z1=path[(n0+1)%6]
   ends.plate(5,(x,interp(x,z)+.021,z),(x0,interp(x0,z0)+.012,z0),(x1,interp(x1,z1)+.012,z1))
# A pale folded insignia in the vermilion bunting. It reads as a broken chevron; no text or borrowed motifs.
