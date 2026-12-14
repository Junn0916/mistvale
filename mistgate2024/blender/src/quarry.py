"""Paint the stone, lichen and loam in rest-space into one UV folio."""
g=np.random.default_rng(29314)
noise_grid=g.random((256,256)).astype(np.float32)
def clamp(x,a=0,b=1):return np.clip(x,a,b)
def mix(a,b,k):return a+(b-a)*k
def ease(a,b,x):
 t=clamp((x-a)/(b-a));return t*t*(3-2*t)
def dust(x,y):
 ix=np.floor(x).astype(int);iy=np.floor(y).astype(int)
 dx=x-ix;dy=y-iy
 dx=dx*dx*(3-2*dx);dy=dy*dy*(3-2*dy)
 return mix(mix(noise_grid[iy&255,ix&255],noise_grid[iy&255,(ix+1)&255],dx),
            mix(noise_grid[(iy+1)&255,ix&255],noise_grid[(iy+1)&255,(ix+1)&255],dx),dy)
rgb=np.zeros((S,S,3),dtype=float);blank=np.ones((S,S),dtype=bool)
def deposit(row,col,attrs,kind):
 x,y,z,t,b,s=attrs.T
 def colr(*k):return np.array(k,dtype=float)[None,:]
 def blend(a,b,f):return a+(b-a)*f[:,None]
 def mul(a,f):return a*f[:,None]
 a=x+z*.198-y*.242;b=y+z*.618+.146*x
 coarse=dust(a*1.72,b*1.62)
 med=dust(a*5.23,b*6.83)
 grain=dust(a*19.21+coarse,b*20.4+med)
 tooth=dust(a*46.27,b*55.94)
 if kind=='loam':
  v=.5*(dust(x*1.63,z*2.67)+dust(x*3.65,z*4.0))
  c=blend(colr(37,26,30),colr(116,61,39),v)
  c=blend(c,colr(74,68,48),ease(.46,.66,.55*v+.28*grain+.17*tooth))
  # Soft, object-shaped foot shadows follow the authored contact not the screen.
  ao=np.ones_like(x)
  for u,w,r,d,level in [(3.1,5.1,1.45,1.18,.89),(4.74,5.67,1.08,1.06,.82),(2.11,5.94,.89,.76,.78),
    (3.87,6.39,.71,.46,.76),(5.56,5.76,.57,.68,.63),(1.78,5.26,.63,.63,.69)]+[(x,z,r,d,.52) for x,z,r,d,h in chips]:
   ao*=1.-level*np.exp(-.96*((x-u-.02)/r)**2-1.24*((z-w-.107)/d)**2)
  c=mul(c,(.93+.22*(grain-.5)+.18*(tooth-.5))*clamp(ao+.1,.24,1))
  leaves=ease(.74,.84,.49*med+.33*grain+.18*tooth)
  c=blend(c,colr(134,75,39),leaves*.55)
  c=blend(c,colr(48,30,28),.56*ease(6.21,7.4,z))
 elif kind=='sedge':
  c=blend(colr(49,42,34),colr(128,110,56),ease(.22,.78,y+.14*med))
 else:
  # Sedimentary seams, chipped edges and pale mica from one interrupted bedding plane.
  layer=(y+.186*x+.047*z+.083*(coarse-.5)+.044*(med-.5)+.019*(grain-.5))
  drift=dust(a*1.028,layer*17.752)
  albedo=clamp(.39*coarse+.38*drift+.12*med+.11*grain)
  c=blend(colr(30,31,38),colr(85,88,90),albedo)
  c=blend(c,colr(97,75,61),ease(.52,.81,.6*coarse+.31*med+.09*grain)*.62)
  thin=dust(x*1.46+z,layer*31.28)
  c=mul(c,1.+.18*(grain-.5)+.142*(tooth-.5)+.13*(thin-.5))
  c=mul(c,1.-.34*ease(.738,.875,drift))
  slip=((layer-.052)*3.7+.1*med)%1
  c=blend(c,colr(137,129,108),.395*ease(.067,.026,abs(slip-.194))*ease(.28,.61,med))
  c=mul(c,1.-.34*ease(.101,.015,abs(slip-.28))*ease(.24,.77,coarse))
  # A few branching fine fissures running obliquely through slabs.
  crack=abs(((x+.316*y+.299*z+.12*(med-.5)+.179*(coarse-.5))*.86+.4)%1-.5)
  c=mul(c,1.-.569*ease(.023,.006,crack)*ease(.18,.58,drift))
  strata=.29+.73*ease(-.084,.57,t)
  c=mul(c,strata)
  # Distinct moss interrupted by bare stone, leaving uneven overhangs and dead patches.
  mossgrain=.41*coarse+.277*med+.217*grain+.096*tooth
  gully=dust((x+.14*y)*6.96,(y+z)*1.65)
  cap=t+.27*(gully-.5)+1.26*(mossgrain-.51)+.053*np.sin(x*3.17-z*4.1)-.036*(s%4)
  verdant=ease(.705,.773,cap)
  moss=blend(colr(35,44,39),colr(80,87,59),ease(.243,.67,mossgrain))
  moss=blend(moss,colr(111,94,61),ease(.62,.812,.571*gully+.429*med)*.58)
  moss=mul(moss,.68+.34*ease(.724,.92,cap)+.25*(grain-.5)+.118*(tooth-.5))
  c=blend(c,moss,verdant)
  c=mul(c,1.-.36*ease(.088,.012,abs(cap-.693)))
  # A broken, fine grey-green lip as flakes of lichens fall over the free faces.
  fleck=dust(11.64*a+grain*.63,12.51*b+.48*tooth)
  dotty=ease(.722,.882,.68*fleck+.17*med+.15*tooth)*ease(.207,.65,t)
  c=blend(c,colr(151,141,113),dotty*.77)
  leaf=ease(.72,.85,.64*gully+.23*grain+.13*tooth)*ease(.49,.75,t)
  c=blend(c,colr(155,93,44),leaf*.87)
  # Shadow under the two overhanging shoulders, neither global AO nor ambient tint.
  base=1.-.54*np.exp(-((x-4.12)/.28)**2-((z-5.92)/.477)**2-((y-.58)/.51)**2)
  base*=1.-.46*np.exp(-((x-2.51)/.48)**2-((z-5.945)/.36)**2-((y-.448)/.27)**2)
  c=mul(c,base)
 rgb[row,col]=c;blank[row,col]=False
def raster(piece):
 pts=np.array(piece.points);attrs=np.array(piece.extras)
 uv=np.array(piece.uv)*S-.5
 if piece.kind=='sedge':
  xc,yc,w,h=piece.tile;coord=np.mgrid[:h,:w]
  y=coord[0].flatten();x=coord[1].flatten()
  c=mix(np.array([[25.,26.,22.]]),np.array([[178.,145.,64.]]),ease(.07,.93,y/h)[:,None])
  c=mix(c,np.array([[199.,102.,39.]]),ease(.348,.61,x/w)[:,None]*.42)
  c=mul2(c,.82+dust(x*.431,y*.05)*.35)
  rgb[y+yc,x+xc]=c;blank[y+yc,x+xc]=False
  return
 packed=np.c_[pts,attrs]
 columns=[];rows=[];data=[]
 for indices in piece.faces:
  i=list(indices)
  a,b,c=uv[i];m=np.array((b-a,c-a)).T
  if abs(np.linalg.det(m))<1.e-6:raise ValueError(piece.name)
  x0,y0=np.ceil(np.min(uv[i],axis=0)).astype(int)
  x1,y1=np.floor(np.max(uv[i],axis=0)).astype(int)
  if x1<x0 or y1<y0:continue
  y,x=np.mgrid[y0:y1+1,x0:x1+1].reshape(2,-1)
  u,v=np.linalg.inv(m)@(np.array([x,y])-a[:,None])
  hit=(u>=-.000001)&(v>=-.000001)&((u+v)<=1.000001)
  if not np.any(hit):continue
  u=u[hit];v=v[hit]
  columns.append(x[hit]);rows.append(y[hit]);data.append(np.stack([1-u-v,u,v],axis=1)@packed[i])
 deposit(np.concatenate(rows),np.concatenate(columns),np.concatenate(data),piece.kind)
def mul2(a,f):return a*f[:,None]
for piece in pieces:raster(piece)
# Pad all UV islands in rest colour for the WebGL mip chain.
for j in range(22):
 prev=~blank.copy()
 for axis,d in [(0,1),(1,-1),(0,-1),(1,1)]:
  mask=np.roll(prev,d,axis)&blank
  if axis==0:mask[0 if d>0 else -1,:]=False
  else:mask[:,0 if d>0 else -1]=False
  rgb[mask]=np.roll(rgb,d,axis)[mask];blank[mask]=False
rgb[blank]=(44.,40.,38.)
rgb=np.uint8(np.clip(np.round(rgb*.5)*2,0,255))
def chunk(kind,raw):
 return struct.pack('>I',len(raw))+kind+raw+struct.pack('>I',zlib.crc32(kind+raw)&0xffffffff)
def writepng(file,arr):
 h,w,c=arr.shape
 bb=b''.join(b'\x00'+row.tobytes() for row in arr[::-1])
 file.write_bytes(b'\x89PNG\r\n\x1a\n'+chunk(b'IHDR',struct.pack('>2I5B',w,h,8,2,0,0,0))+chunk(b'sRGB',b'\x00')+chunk(b'IDAT',zlib.compress(bb,9))+chunk(b'IEND',b''))
texpath=out/'RillBank_BaseColor.png'
writepng(texpath,rgb)

