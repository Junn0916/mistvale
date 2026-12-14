"""Veteran cedar banks, wild iris and paper-plume reeds. Free sightlines along the deck."""
# Keys of reed plumes catch narrow strips of moon behind the safe path and the two lower corners.
ribbon=Pen('Near | silvergrass with rain-bent tails',(1,0,7),5)
edge=Pen('Far | silvergrass by the hollow',(-8,0,-7),6)
iris=Pen('Middle | broken lilac borders',(5,0,-6),6)
floodplain=Pen('Near | shale shelf and streambed',(-2,0,7),5)
def frond(p,v,k,a,b):
 m=k.cross(Vec((.033,0,.613))).normalized()
 m.x=.82*m.x+.168
 m.z=.579*m.z+.072
 stem=v+k*.54+Vec((0,.06,-.04))
 axis=m*a
 p.plate(b,v,stem-axis,stem+axis,uv=[(.45,0),(0,.53),(1,.53)])
 p.plate(b,stem-axis,v+k,stem+axis,uv=[(0,.53),(.48,1),(1,.53)])
def tussock(p,x,z,h,offset):
 if spare(x,z)<.792:return
 if z>0:h*=.437+.179*smooth(6.71,11.26,z)
 for j in range(17):
  a=n(-.434,.434);b=n(-.28,.28)
  p0=Vec((x+a,interp(x+a,z+b)-.037,z+b))
  ht=h*n(.418,.881)
  k=Vec((ht*(.181+a*.729+n(-.5,.194)),ht,b*.48))
  frond(p,p0,k,n(.009,.042)*h,6 if j%3 else 7)
 for j in range(5):
  a=n(-.232,.27);b=n(-.145,.174)
  v=Vec((x+a,interp(x+a,z+b)-.024,z+b))
  ht=h*n(.785,1.281);lean=.19*ht+offset*.217
  stem=v+Vec((.17*lean,.636*ht,.04));head=v+Vec((lean,ht,.22*b));end=head+Vec((ht*n(.063,.187),ht*n(.105,.287),.003))
  r=Vec((.013*n(.61,1.437)*h,-.014,.008))
  p.plate(7,v-r,v+r,stem+r,stem-r)
  p.plate(7,stem-r,stem+r,head+r*.73,head-r*.73)
  f=head.lerp(end,.54)+Vec((-.011,.033,.02))
  p.plate(7,head-r*.48,f-r*2.34,end+r*.328,f+r*2.611,uv=[(.5,.07),(.03,.61),(.55,1),(.97,.62)])
for (x,z,h) in [(-10.97,7.64,.824),(-8.213,7.137,1.014),(-7.502,7.291,.862),(-7.08,7.962,.774),
 (-6.129,8.756,.821),(-5.373,7.387,.942),(-4.971,6.571,.871),(-3.981,7.397,.891),(-3.412,6.213,.782),
 (-3.712,10.071,1.541),(-5.074,9.698,1.455),(-5.782,10.314,1.419),(-8.941,10.143,1.339),(-9.842,11.141,1.362),
 (2.784,7.16,.769),(3.524,6.749,.685),(5.23,6.864,.933),(6.91,7.253,.873),(7.871,8.462,1.052),(8.357,8.032,.844),
 (9.557,7.324,.873),(9.841,10.333,1.63),(12.331,7.63,.819),
 (-10.34,-5.627,1.528),(-9.723,-5.807,1.029),(-7.5,-6.387,1.048),(-6.703,-5.107,.819),(-4.963,-5.521,.679),(-3.302,-5.111,.876),
 (2.646,-4.952,.625),(5.372,-6.472,.971),(8.078,-5.987,.929),(9.22,-5.776,.738),(11.211,-5.162,1.113)]:
 tussock(edge if z<0 else ribbon,x,z,h,1 if x<0 else -.089)
# Unmistakable orientation: the near bank is tufted, far shore is broken stone.
for j in range(192):
 x=n(-13.7,13.72);z=n(4.71,16.761)
 if abs(x)<2.041 or spare(x,z)<1.101:continue
 h=n(.222,.731)*(.529+.438*smooth(6.79,11.331,z))
 for k in range(5):
  a=x+n(-.437,.437);b=z+n(-.316,.339)
  frond(ribbon,Vec((a,interp(a,b)-.033,b)),Vec((n(-.316,.39)*h,h*n(.51,1.),.131)),n(.018,.043),6 if k%4 else 7)
# Folded cut shale in the lee of the bridge, on the bank but out of the actor plane.
for i in range(59):
 x=n(-9.7,10.8);z=n(7.48,14.7)
 if abs(x)<2.56:continue
 stone(floodplain,x,z,n(.233,.994),n(.43,1.161),n(.19,.671),i+53)
# Small pinched flowers nest in a few sheltered clumps on the edge.
for x,z in [(-12.8,-1.9),(-8.15,-4.86),(-5.884,-4.269),(-3.547,-3.16),(3.86,-3.725),(5.298,-4.336),(6.649,-4.834),(8.819,-5.603),(10.843,-3.939)]:
 for j in range(7):
  a=x+n(-.491,.394);b=z+n(-.245,.284)
  if spare(a,b)<.388:continue
  h=n(.182,.559)
  v=Vec((a,interp(a,b)-.041,b))
  frond(iris,v,Vec((-.088*h,h,.065)),.021,7)
  bud=v+Vec((-.088*h,h,.065))
  iris.plate(15,bud+Vec((-.047,.091,.02)),bud,bud+Vec((.037,.062,.004)),bud+Vec((-.004,.035,.027)))
  for side in [-1,1]:frond(iris,v,Vec((.108*side,.174,-.024)),.029,6)
# A low cluster interrupts the rear wedge: upper stream disappears behind staggered outcrops.
for j,(x,z,w,h,d)in enumerate([(-1.42,-11.658,.962,.613,1.942),(-1.312,-12.41,.913,.451,1.911),
 (.61,-14.667,.731,.817,1.837),(1.724,-11.068,.618,.616,.636),(-1.718,-8.125,.819,.467,1.742),(1.119,-9.034,.281,.536,1.024)]):
 stone(rear,x,z,w,d,h,j+314)
# Ragged crest clusters. The canopy disappears away from the lit expanse behind the station.
newtips=Pen('Wood | upper foliage and wind breaks',(-1,8,-10),7)
for x,z,top,wide in [(-11.18,-7.947,11.291,2.94),(-9.61,-8.869,12.648,1.95),(-7.631,-8.548,11.992,2.17),(-5.429,-11.62,12.416,1.899),
 (-1.616,-14.292,9.225,1.422),(7.84,-10.721,13.19,2.469),(10.947,-9.78,12.121,2.533),(11.184,-6.763,15.26,3.196),(14.74,-5.446,11.758,1.991)]:
 for i in range(4):
  xx=x+n(-.53,.476);y=interp(xx,z)+top-i*1.249;r=wide*(.386+.146*i);k=n(.91,1.121)
  newtips.lathe([(xx,y-r*.624,z,r,.754*r),(xx+.119,y-r*.326,z,r*.946,.77*r),(xx-.019,y+r*.34,z,.61*r,.56*r),(xx+.056,y+k*r*.826,z,r*.116,r*.071)],[14,14,14],7,n(.32,1.33),.341)
# A last, broken treeline in the blue haze prevents unmotivated pale gaps over the stream.
for i in range(29):
 x=n(-24,22);z=n(-32.7,-24.1);r=n(.8,2.504);ht=n(5.92,12.742)
 hills.lathe([(x,.31,z,.47*r,.461*r),(x+.41,.279*ht,z,r,r*.795),(x-.207,ht*.739,z,.55*r,.48*r),(x+.043,ht,z,.061*r,.032*r)],14,5,i,.16)


for x,z,h in [(-9.233,12.04,1.731),(-8.63,12.21,1.76),(-8.714,13.33,2.37),(-6.739,12.74,2.11),(-5.12,13.16,2.064),(-4.63,13.426,2.271),(-3.137,12.6,2.242),(-2.886,14.25,2.722),(3.332,13.94,1.696),(4.46,12.93,1.324),(7.296,13.575,1.412),(9.322,12.16,2.153)]:
 tussock(ribbon,x,z,h,.234)

# Independent of any actor: cap only the extreme ends of the marsh-grass blades and silhouettes.
# The height bound slopes away from the usable shoulder to keep all 3 lanes exposed from the main lens.
def lip(x,z):
 west=smooth(-5.9,-8.301,x)
 return .583 +.324*(z-5.)+.592*smooth(9.17,10.91,x) -west*(.487-.039*max(0,z-5.)) +.141*smooth(-6.631,-4.6,x)*smooth(1.286,-1.11,x)
# Chest-high objects remain beyond the outboard x limit; the near ridge has a few horizontally swept tufts.
for xx,zz,kk in [(-9.44,6.321,.381),(-8.05,6.317,.51),(-7.161,6.382,.466),(-6.627,6.747,.641),
 (-5.434,6.866,.781),(-4.342,6.112,.616),(-3.692,6.487,.711),(3.629,6.461,.481),(4.11,6.81,.486),
 (5.932,7.089,.572),(7.967,6.342,.579),(9.316,6.783,.575)]:
 for j in range(17):
  x=xx+n(-.514,.439);z=zz+n(-.307,.241)
  at0=Vec((x,interp(x,z)-.023,z));tip=Vec((n(-.09,.428),kk*n(.309,.962),n(-.187,.141)))
  frond(ribbon,at0,tip,n(.009,.032),7 if j%7==0 else 6)

for layer in parts:
 if layer.layer!=5:continue
 for v in layer.pts:
  x,y,z=v
  if z<2.84:continue
  base=interp(x,z)
  allowed=lip(x,z)
  if spare(x,z)<.227:allowed=min(allowed,base+.003)
  h=max(.001,allowed-base)
  if y>base+.7*h:
   delta=y-base-.7*h
   v.y=base+h*(.7+.3*(1-exp(-delta/(.3*h))))
