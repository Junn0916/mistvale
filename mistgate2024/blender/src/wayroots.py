"""Two flanking old cypresses with sculpted roots and broken boughs. Not live creatures."""
for side in [-1,1]:
 x,z,h,r=(-3.226,-5.188,15.82,.632) if side<0 else (10.886,-6.919,14.638,.707)
 y=lift(x,z);p=Vec((x,y,z));index=4 if side<0 else 5
 tag='West' if side<0 else 'East'
 body=Pen(tag+' | black cypress',p,index);roots=Pen(tag+' | toe roots and creepers',p,index)
 bough=Pen(tag+' | wind shears',p,index);leaves=Pen(tag+' | last needles',p,index)
 def origin(t):
  return p+Vec((side*(-.16+.961*sin(t*4.7)+.119*sin(t*17.2)),h*t,.441*sin(t*6.27+.126)))
 def radius(t):
  return r*(.954-.657*clamp(t)+.848*exp(-max(0,t)*36.4))
 def here(t,a,d=1):
  return origin(t)+Vec((cos(a)*radius(t)*d,0,sin(a)*radius(t)*d*.907))
 times=[-.027,.016,.047,.081,.131,.217,.287,.394,.449,.567,.698,.743,.877,.953,1]
 body.lathe([(*origin(t),radius(t),radius(t)*.908) for t in times],1,11,.184,.078)
 for j in range(10):
  a=tau*j/10+.262;L=n(1.12,2.17);d=Vec((cos(a),0,sin(a)))
  end=origin(0)+d*L;end.y=lift(end.x,end.z)-.086
  q=origin(.013)+d*L*.658+Vec((-.14,-.023,.109))
  r0=radius(.077)
  knuckle=here(n(.037,.072),a,.952)
  v=[here(n(.077,.161),a,.538),knuckle,q,end]
  roots.arc(v,[r0*.541,r0*.49,r0*.241,.043],1,7)
  fork=q.lerp(end,.56)+Vec((.28*cos(a+.758),-.087,.35*sin(a+.758)))
  roots.beam(q,fork,.111,.039,13,5)
  if j%2:
   roots.arc([knuckle+Vec((0,.119,.153)),q+Vec((0,.138,.056)),end],[.096,.071,.011],12,4)
 # Torn cambium strips, tapering around a seam, also distinguish trunk from flat poles.
 for j in range(21):
  a=n(-.48,pi+.31);start=n(.02,.47);length=n(.049,.229);m=n(.024,.145)
  for k in range(3):
   t=start+length*k/3;s=start+length*(k+1)/3
   a1=a+.227*sin(5.14*t);a2=a+.227*sin(5.14*s)
   body.plate(13 if j%4 else 8,here(t,a1,1.019),here(t,a1+m,1.029),here(s,a2+m*.6,1.022),here(s,a2,1.008))
 def shed(t,angle,forked=True):
  for k in range(4):
   a=angle+n(-.67,.76);end=t+Vec((cos(a)*n(.14,.388),sin(a)*n(.164,.357),n(-.229,.24)))
   mid=t.lerp(end,.514)+Vec((0,n(-.063,.053),.018))
   w=Vec((-sin(a),cos(a),.2))*n(.041,.103)
   col=15 if n(0,1)<.148 else 14
   leaves.plate(col,t,mid+w,end,mid-w)
   if forked and n(0,1)<.32:
    e=end+Vec((.17*cos(a),.147*sin(a),.04))
    leaves.plate(14,mid,end+w*.514,e,end-w*.51)
 def twig(a,angle,dz,l,w,count):
  s=1 if cos(angle)>0 else -1
  k=a+Vec((l*.488*cos(angle),l*.397*sin(angle)-.119*l,dz*l*.627))
  c=a+Vec((l*.886*cos(angle),l*.95*sin(angle),dz*l))
  d=c+Vec((.106*l*cos(angle+s*.41),l*.216*sin(angle+s*.361),l*dz*.11))
  if count>=1:
   bough.arc([a,k,c,d],[w,w*.737,w*.36,w*.147],1 if count>1 else 13,6 if count>1 else 4)
   twig(k,angle-s*n(.338,1.082),dz*.65+n(-.29,.27),l*n(.338,.601),w*.349,count-1)
   twig(c,angle+s*n(.162,.726),dz*.861+n(-.38,.23),l*n(.476,.704),w*.431,count-1)
   if count>=2:
    twig(k.lerp(c,.61),angle+s*n(.476,1.122),dz*.44,l*n(.314,.761),w*.308,count-1)
    if n(0,1)>.368:
     # Transparent gaps between ribbons keep the branch skyline readable.
     for j in range(2):
      f=k.lerp(c,n(.024,.935));L=n(.537,1.579)
      tail=f+Vec((.097,-L,.126));u=f.lerp(tail,.46)+Vec((-.116,.08,-.094))
      bough.arc([f,u,tail],[.032,.019,.006],13,3)
      if j:shed(f.lerp(u,.74),-1.42,False)
  else:
   v=Vec((-sin(angle),cos(angle),.241))*w
   bough.plate(13,a-v,a+v,d)
   if n(0,1)<.519:shed(c,angle)
 for j in range(11):
  t=n(.266,.718)
  a=n(.227,1.108)
  if j==0:t,a=.294,.143 if side<0 else pi-.268
  elif j==1:t,a=.443,.367 if side>0 else pi-.426
  elif (j%2):a=pi-a
  twig(origin(t),a,n(-.42,.55),n(1.88,3.23),radius(t)*n(.23,.473),2 if j<6 else 1)
 # A broken limb with one bright weathered edge.
 for t in (.192,.367,.622):
  a=n(.01,3.01);k=here(t,a,1.137)+Vec((0,.11,0));e=here(t+.017,a,1.953)
  body.arc([origin(t),k,e],[.202,.127,.084],[1,2],6,True)
 # Winding woody runners, with moss and dry leaves at the root line.
 for j in range(5):
  route=[];phi=n(.12,3.17);d=n(.056,.279)
  for k in range(18):
   t=d*(k/17)
   a=phi+.524*sin(k*.311)+.736*cos(k*.424+side)
   v=here(t,a,1.037)+Vec((0,.029,0))
   route.append(v)
   if k%4==2 and t<.094:shed(v,a+.26,False)
  roots.arc(route,[lerp(.043,.014,t/17) for t in range(18)],12 if j%2 else 13,4)

