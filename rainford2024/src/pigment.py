"""Small hand-directed paint swatches, all generated in the Blend recipe itself."""
S=512;W=S//4
arr=np.empty((S,S,3),dtype=float)
r=np.random.default_rng(16239)
layer=r.random((256,256))
def wash(x,y):
 ix=np.floor(x).astype(int);iy=np.floor(y).astype(int)
 u=x-ix;v=y-iy;u*=u*(3-2*u);v*=v*(3-2*v)
 return (1-u)*(1-v)*layer[iy&255,ix&255]+(1-u)*v*layer[(iy+1)&255,ix&255]+u*(1-v)*layer[iy&255,(ix+1)&255]+u*v*layer[(iy+1)&255,(ix+1)&255]
def fade(x):return np.maximum(0,np.minimum(1,x))
def combine(A,B,p):
 A=np.array(A,dtype=float);B=np.array(B,dtype=float)
 return A+(B-A)*fade(p)[:,:,None]
v,u=np.mgrid[0:W,0:W]/(W-1)
for i,(lo,hi) in enumerate([
 ((54,64,72),(143,148,145)),((25,27,35),(85,75,63)),((46,37,37),(189,123,66)),((106,24,22),(235,67,42)),
 ((27,43,51),(91,139,116)),((22,32,49),(107,126,131)),((24,55,63),(94,133,97)),((58,89,61),(144,161,111)),
 ((12,14,20),(49,47,48)),((218,64,19),(255,212,84)),((96,26,22),(224,79,24)),((254,183,74),(255,247,189)),
 ((30,49,55),(116,133,90)),((22,25,29),(68,53,44)),((15,31,44),(41,71,72)),((62,40,37),(201,109,60))
]):
 x=u+i*3.62;y=v+i*1.58
 a=wash(x*3.,y*3.3);b=wash(x*11,y*18);c=wash(x*41,y*39);d=wash(x*79,y*95)
 pig=(a*.28+b*.34+c*.24+d*.14)
 if i in (0,12):
  gr=wash(x*3.16,(y+x*.24+.019*c)*27.)
  hue=combine(lo,hi,pig*.81+gr*.34-.21+.27*v)
  hue=combine(hue,(136,120,84),fade((b*.32+c*.47+d*.21-.75)*12)*.69*v)
 elif i in (1,2,8,13):
  grain=wash(x*8.14+.66*a+.19*d,y*2.94)
  knot=wash(x*27.06+a*.86+.42*c,y*5.34)
  slit=wash(x*57.+.49*b,.69+y*5.8)
  f=.69*pig+.28*grain+.3*knot+.22*slit-.39
  if i==1:f*=.42+.58*v
  hue=combine(lo,hi,f)
  hue=combine(hue,(95,86,68),fade((.58*slit+.42*grain-.742)*11)*fade((knot-.512)*7)*.67)
  if i==1:hue=combine(hue,(49,56,43),fade((.44*a+.36*c+.2*knot-.12-v)*5)*.71)
 elif i in (4,5,6,7):
  streak=wash(x*6.72+.27*c,y*1.78+.47*b)
  p=fade(.135+.39*pig+.45*streak+.28*v-.21)
  hue=combine(lo,hi,p)
  light=(93,129,116) if i in (4,5) else (141,147,91)
  hue=combine(hue,light,fade((pig*.37+streak*.49+.14*c-.64)*6.)*.61)
  hue=combine(hue,(73,47,34),fade((.42*a+.23*c+.35*b-.76)*7)*.72)
  hue=combine(hue,(20,16,22),fade((.051-np.minimum(u,1-u))*18)*.41)
  hue=combine(hue,light,fade((.08-(1-v))*14.)*.45)
 elif i in (9,11):
  hue=combine(lo,hi,.77+.21*pig-.65*((u-.5)**2+(v-.51)**2))
 elif i in (14,15):
  hue=combine(lo,hi,pig*.45+.69*v-.072)
  hue=combine(hue,(136,107,66),fade((a*.32+.43*c+.25*d-.72)*8)*.51)
 else:
  hue=combine(lo,hi,pig*.68+v*.41-.03)
  hue=combine(hue,(231,169,78),fade((.103-v)*9)*.71)
 if i==3:
  # Two interrupted folds, designed to read in silhouette even under reduced colour perception.
  drape=.371+.359*u+.34*a
  hue*=drape[:,:,None]
  knot=(np.abs(v-.674+np.abs(u-.493)*.502))
  band=fade((.051-knot)*75)*fade((.354-np.abs(u-.497))*63.)
  knot=np.abs(v-.515+np.abs(u-.497)*.502)
  hue=combine(hue,(249,166,92),(.72*band+.641*fade((.042-knot)*67)*fade((.221-np.abs(u-.497))*63.))*drape)
 if i==7:
  hue=combine(hue,(205,207,166),fade((v-.513)*2.35)*fade((.337-np.abs(u-.551))*9.))
 j=i%4;k=i//4
 arr[k*W:(k+1)*W,j*W:(j+1)*W]=hue
rgb=np.uint8(np.clip(np.round(arr*.5)*2,0,255))[::-1]
def chunk(tag,raw):return struct.pack('>I',len(raw))+tag+raw+struct.pack('>I',zlib.crc32(tag+raw)&0xffffffff)
texpath=out/'Rainford_BaseColor.png'
buf=b''.join([b'\0'+row.tobytes() for row in rgb])
texpath.write_bytes(b'\x89PNG\r\n\x1a\n'+chunk(b'IHDR',struct.pack('>2I5B',S,S,8,2,0,0,0))+chunk(b'sRGB',b'\0')+chunk(b'IDAT',zlib.compress(buf,9))+chunk(b'IEND',b''))

