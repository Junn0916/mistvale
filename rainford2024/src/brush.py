"""Hand-placed silhouettes, dry-stacked rock, a low reed curtain and broken evergreen crowns."""
def stone(p,x,z,r,depth,h,seed,front=False):
 y=interp(x,z)
 rr=random.Random(30263+seed*73+int(x*1721)+int(z*327))
 # Broken sloping caps and uneven southwest edges: no concentric top rings.
 sides=rr.randint(5,8)
 rings=[[],[],[],[]];tilt=rr.uniform(-.39,.39);shear=rr.uniform(-.31,.21)
 for j in range(sides):
  t=(j+rr.uniform(-.17,.17))*tau/sides+.391*seed
  taper=rr.uniform(.83,1.106);a=cos(t);b=sin(t)
  vv=rr.uniform(.399,.761);br=rr.uniform(.56,.964);edge=a*tilt+b*shear
  for idx,(scale,dh,offset) in enumerate([(.868,-.89,0),(1.091,.124+rr.uniform(-.081,.079),0),(vv*1.231,.711+edge*.793,tilt*.612),(br*.652,.943+edge*.517,tilt*1.106)]):
   rings[idx].append(Vec((x+(a*scale*taper+offset)*r,y+dh*h,z+(b*scale*taper+shear*idx*.246)*depth)))
 if r>.671 and seed%3!=2:
  hue=[5,5,12 if seed%3==0 else 4]
 else:hue=[5,5,5]
 p.hull(rings,hue)
 cap=rings[3];middle=sum(cap,Vec())/sides+Vec((-.076*r,.056*h,.093*depth))
 # Planar local UVs let the stone grain run across the crown.
 def topUV(v):return (clamp(.5+(v.x-x)/r*.346),clamp(.5+(v.z-z)/depth*.346))
 for i in range(sides):
  a=cap[i];b=cap[(i+1)%sides]
  p.plate(hue[-1],middle,b,a,uv=[topUV(v) for v in [middle,b,a]])
 if r>.473 and seed%3!=2:
  for i in range(sides):
   a=cap[i];b=cap[(i+1)%sides]
   if rr.random()<.491:continue
   u=rr.uniform(.119,.592);v=rr.uniform(.643,.93)
   brow=a.lerp(b,u);tip=a.lerp(b,v);lifting=Vec((0,.022,.006))
   p.plate(12,brow+lifting,tip+lifting,tip.lerp(middle,.52)+lifting,brow.lerp(middle,.371)+lifting)
   for k in range(2):
    vi=u+(v-u)*rr.uniform(.02,.68);vp=vi+rr.uniform(.044,.151)
    e=a.lerp(b,vi);g=a.lerp(b,vp)
    wet=rings[2][i].lerp(rings[2][(i+1)%sides],vi)
    p.plate(12,e+lifting,g+lifting,wet.lerp(e,.116)+lifting)
rear=Pen('Far | weathered embankments',(-7,.518,-7.86),4)
near=Pen('Near | dark shelves in the two margins',(-7,.461,6.26),5)
for i,(x,z,r,d,h) in enumerate([(-12.59,-5.78,1.92,1.66,1.451),(-8.35,-6.6,1.331,1.17,1.1),(-6.103,-6.78,1.183,1.112,.654),(-4.456,-6.322,.941,.751,.983),(-2.719,-6.031,.739,.871,.642),(2.591,-6.45,.924,1.144,.663),(4.113,-6.66,1.22,.86,1.27),(7.876,-7.16,1.156,1.017,.788),(10.271,-7.01,1.613,1.325,1.705),(12.91,-3.619,1.97,1.753,1.82),(-11.061,6.611,1.041,1.026,.617),(-8.374,6.719,.814,.792,.364),(-6.113,6.882,1.196,.847,.636),(-4.931,6.327,.693,.76,.239),(-3.051,5.741,.714,.923,.281),(3.129,5.93,1.09,1.223,.455),(6.392,6.158,1.428,.821,.479),(10.571,7.26,1.119,.718,.541),(12.191,6.73,1.331,1.064,.622)]):
 p=near if z>0 else rear;stone(p,x,z,r,d,h,i)
 for j in range(3):
  a=n(-1.12,1.141);b=n(-.85,.91);xx=x+a*r;zz=z+d*b
  if spare(xx,zz)>1.148:stone(p,xx,zz,r*n(.14,.41),d*n(.219,.436),h*n(.21,.593),i+j+1)
for j in range(42):
 s=1 if j%2 else -1;x=s*n(1.624,2.127);z=n(-11.461,10.748)
 if abs(z)<2.838:continue
 p=near if z>0 else rear;stone(p,x,z,n(.185,.443),n(.343,.793),n(.316,.853),j)
# Small blades, grouped in bands rather than evenly distributed noisy confetti.
grassF=Pen('Near | wind-pressed marsh grass',(-7,.01,6.51),5)
grassM=Pen('Middle | low grass and rut lips',(-7,.01,-.73),6)
grassB=Pen('Far | half-submerged tussocks',(-7,.01,-7.04),6)
for j in range(2716):
 s=-1 if j%2 else 1
 x=n(1.91,15.8)*s;z=n(-10.803,8.92);q=spare(x,z)
 if abs(x)<3.491 and abs(z)<2.838:continue
 if q<-.29:
  if abs(z-route(x))<2.11 or n(0,1)<.75:continue
 density=.541+.291*sin(1.367*x-.96*z)+.127*sin(.559*x+2.07*z)+.081*cos(1.71*x-1.271*z)
 if density<.357 and n(0,1)<.793:continue
 tall=q>.631 and abs(z)>3.039
 p=grassF if z>3.178 else grassB if z< -5.709 else grassM
 h=n(.207,.521)*(.671+density*.529) if tall else n(.049,.14)
 if z>3.177:h*=(.441+.337*smooth(4.821,7.61,z))*(.54+.46*smooth(-8.26,-5.221,x))
 if q<0:h*=.671
 count=4 if tall else 3;tilt=n(.03,.488)
 for k in range(count):
  a=n(-.18,.18);b=n(-.131,.133);xx=x+a;zz=z+b
  if zz>2.64:zz+=max(0,.46-spare(xx,zz))
  y=interp(xx,zz)-.041;g=h*n(.69,1.183);d=n(-.47,.523)+tilt
  w=n(.018,.061) if tall else n(.024,.044)
  col=(7 if k==0 and n(0,1)<.42 else 6) if j%7 else 12
  p.plate(col,(xx-w,y,zz),(xx+w,y,zz+.024),(xx+g*d,y+g,zz+.033),uv=[(0,0),(1,0),(.51,1)])
  if tall and k==0 and j%4==0:
   p.plate(7,(xx+g*d-.039,y+g-.06,zz+.025),(xx+g*d+.029,y+g-.046,zz+.015),(xx+g*d+.07,y+g+.124,zz+.06),uv=[(.19,.83),(.81,.785),(.47,1)])
# The far river follows an open notch. Thick pitch silhouettes are grouped at the edges.
wood=Pen('Wood | crooked border trunks',(-8,1,-7),7)
crowns=Pen('Wood | broken rain canopy',(13,3,-8),7)
close=Pen('Near | outboard driftwood',(-11,1,6),5)
def cedar(x,z,w,h,j,detail=1):
 y=interp(x,z)-.241;phase=n(0,tau);lean=n(-1.416,1.412)
 def O(f):return Vec((x+lean*f+.375*sin(f*6.06+phase)-.37*sin(phase),y+h*f,z+.586*sin(f*4.96)))
 if detail:
  wood.lathe([(*O(t),w*r,w*r*.76)for t,r in [(0,1.69),(.061,1.109),(.186,.881),(.318,.798),(.545,.614),(.826,.315),(1,.061)]],13,7,phase,.075)
  for k in range(5):
   a=phase+k*tau/5;t=O(.104);u=x+w*2.997*cos(a);v=z+w*2.876*sin(a);end=Vec((u,interp(u,v)-.081,v))
   wood.arc([t,Vec((x+w*1.29*cos(a),y+.324,z+w*1.31*sin(a))),end],[w*.353,w*.371,.071],13,5)
 else:wood.beam(O(.007),O(.94),.331,.047,13,4)
 for k in range(7 if detail else 4):
  f=.298+.61*k/(7 if detail else 4)+n(-.06,.051)
  o=O(f)
  s=1 if (k+j)%2 else -1;d=h*n(.17,.31)*(1.161-f*.661)
  hi=Vec((s*d,n(.091,.419)*d,n(-.445,.292)*d))
  root=o+hi*.417+Vec((0,-.236,0));tip=o+hi
  if detail:
   wood.arc([o,root,tip],[w*.265,w*.131,.016],13,4)
   twig=root+Vec((s*.263*d,.432*d,.186*d))
   wood.plate(13,root+Vec((.072,0,0)),root+Vec((-.063,0,0)),twig)
   wood.plate(13,tip+Vec((.048,0,.04)),tip+Vec((-.051,0,0)),tip+Vec((s*.29,.444,-.1)))
  if n(0,1)<.147 and detail:continue
  # Torn, downward angled planes and a dark back plate read as clustered foliage.
  for b in range(3 if detail else 1):
   q=tip.lerp(root,n(.013,.691))+Vec((0,n(-.29,.331),n(-.45,.377)))
   r=d*n(.51,.811);v=r*n(.24,.541)
   e=Vec((r,0,-.061*r));u=Vec((0,v,0));a=Vec((0,0,.491*r));mark=14 if b!=2 else 13
   crowns.plate(mark,q-e-u*.261,q+u,q+e-u*.32,q+a-u*.11)
   crowns.plate(14,q-e-u*.261,q-a,q+e-u*.319,q+u)
   if detail:
    for g in range(5):
     t=n(-.854,.871);pt=q+e*t-u*.07
     crowns.plate(14,pt-e*.36,pt+u*.71,pt+e*.296,pt+u*n(-.671,-.201)+a*.436+e*.183)
for j,(x,z,w,h) in enumerate([(-14.1,-4.53,.72,14.1),(-11.41,-7.77,.711,11.312),(-9.77,-8.93,.291,13.16),
 (-6.81,-8.878,.413,12.42),(-4.4,-11.39,.29,12.61),(-1.17,-14.541,.153,9.733),
 (8.922,-10.528,.514,13.319),(10.27,-9.27,.344,12.624),(11.539,-6.83,.611,15.91),(13.634,-5.493,.448,11.88),(16.34,-8.38,.78,17.65)]):
 cedar(x,z,w,h,j)
for j in range(39):
 x=-36+1.916*j+n(-.414,.45);z=n(-25.8,-17.7)
 if -3.01<x<7.35:continue
 cedar(x,z,n(.211,.417),n(7.71,16.75),j,0)
# The near edge is contained below the player's feet from all walkable lines.
for j,(x,z,a) in enumerate([(-13.022,7.331,.141),(-11.317,8.62,.139),(11.947,6.371,-.29),(13.794,7.81,-.27)]):
 q=interp(x,z)
 close.arc([(x,q-.78,z),(x+.11,q+.351,z+.09),(x+a,q+1.43,z-.11),(x+a*2.16,q+2.18,z-.27)],[.43,.389,.267,.178],13,7,True)
 close.beam((x,q+.417,z),(x+2*a,q+.85,z-.67),.292,.093,1,5)
# Distant serrated knolls are solid pieces, not painted backdrops.
hills=Pen('Skyline | layered slate spurs',(0,0,-35),8)
for i in range(26):
 x=-64+(i%13)*10.646+n(-2.,2.1);z=-32-(i//13)*16.+n(-4,4.)
 h=11.79+3.61*sin(x*.16)+n(-2.31,3.18)+3.176*(i//13);r=n(7.88,14.54)
 hills.lathe([(x,-1.316,z,r*1.321,r*.613),(x-.243*r,h*.62,z,r*.781,r*.376),(x+.12*r,h*.91,z+.761,r*.56,r*.292),(x+.161*r,h,z+1.482,r*.103,r*.075)],5,7,n(-1,1),.193)

