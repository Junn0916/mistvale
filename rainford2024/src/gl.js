function createGL(canvas){
 const renderer=new T.WebGLRenderer({canvas,alpha:false,antialias:true,powerPreference:'high-performance'});
 const scene=new T.Scene();scene.background=new T.Color(0x193149);
 let problem='',stopped=false;
 renderer.debug.onShaderError=(g,p,v,f)=>{problem=(g.getProgramInfoLog(p)||'')+' '+g.getShaderInfoLog(v)+' '+g.getShaderInfoLog(f)};
 const archive=Uint8Array.from(atob('/* FORDGLB */'),v=>v.charCodeAt(0)),chunks=new DataView(archive.buffer),
     jsonSize=chunks.getUint32(12,true),bin=28+jsonSize;
 if(chunks.getUint32(0,true)!==0x46546c67||chunks.getUint32(4,true)!==2||chunks.getUint32(8,true)!==archive.length||chunks.getUint32(bin-4,true)!==0x004e4942)throw Error('Rainford archive');
 const meta=JSON.parse(new TextDecoder().decode(archive.subarray(20,20+jsonSize)));
 function read(i){
   const row=meta.accessors[i],v=meta.bufferViews[row.bufferView],Arr=row.componentType===5126?Float32Array:row.componentType===5123?Uint16Array:null,
    dim=({SCALAR:1,VEC2:2,VEC3:3})[row.type];
   if(!dim||!Arr||v.buffer!==0||v.byteStride||row.sparse||row.count*dim*Arr.BYTES_PER_ELEMENT>v.byteLength)throw Error('Unsupported Rainford mesh');
   return new T.BufferAttribute(new Arr(archive.buffer,bin+(v.byteOffset||0)+(row.byteOffset||0),row.count*dim),dim)
 }
 const atlas=new T.Texture();atlas.flipY=false;atlas.minFilter=T.LinearMipmapLinearFilter;
 const shared={
   page:{value:atlas}, clock:{value:0},fogOffset:{value:0},view:{value:new T.Vector2()},body:{value:V()},foot:{value:V()},
   torches:{value:ford.lamps.map(a=>new T.Vector4(a[0],a[1],a[2],a[8]))},
   radiance:{value:ford.lamps.map(a=>new T.Vector4(a[4],a[5],a[6],a[7]))}
 };
 const weather=`
 uniform float clock,fogOffset;
 uniform vec2 view;
 uniform vec3 body;
 float salt(vec2 p){
  vec3 q=fract(p.xyx*vec3(.10131,.097471,.11931));
  q+=dot(q,q.yzx+17.917);return fract((q.x+q.y)*q.z);
 }
 float wash(vec2 p){
   vec2 q=floor(p),t=fract(p);t=t*t*(3.-2.*t);
   return mix(mix(salt(q),salt(q+vec2(1.,0.)),t.x),mix(salt(q+vec2(0.,1.)),salt(q+1.),t.x),t.y);
 }
 float bump(float u){return exp(-u*u);}
 vec3 airAt(float h,float x){
  vec3 sky=mix(vec3(.274,.421,.491),vec3(.066,.133,.223),smoothstep(.19,1.135,h));
  sky+=vec3(.067,.094,.145)*bump((x-.449)/.402)*bump((h-.77)/.274);
  return sky;
 }
 float preserve(){
  vec2 uv=(gl_FragCoord.xy-body.xy)/body.z;
  return smoothstep(.417,.886,length(uv*vec2(1.43,1.)));
 }
 `;
 const sky=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms:shared,depthTest:false,depthWrite:false,
   vertexShader:'varying vec2 f;void main(){ f=uv;gl_Position=vec4(uv*2.-1.,.9998,1.); }',
   fragmentShader:weather+`
   varying vec2 f;
   void main(){
    vec2 p=vec2(f.x*8.+clock*.004,f.y*19.);
    float cloud=wash(p)*.42+wash(p*1.7)*.27+wash(p*3.7)*.17+wash(p*8.)*.14;
    vec3 colour=airAt(f.y,f.x)+vec3(.111,.169,.221)*(cloud-.39);
    gl_FragColor=vec4(colour,1.);
   }`
 }));
 sky.frustumCulled=false;sky.renderOrder=-18;scene.add(sky);
 const vShader=`
   uniform float clock;
   varying vec3 P,N;
   varying vec2 U;
   varying float D,K;
   void main(){
    U=uv;vec2 q=vec2(uv.x,1.-uv.y)*4.;
    K=floor(q.x)+4.*floor(q.y);
    P=position;N=normal;
    #ifdef BLADE
      float w=fract(q.y);w=smoothstep(.17,.93,w);
      float breeze=sin(P.x*.8+P.z*.47+clock*1.22)+.331*sin(P.x*2.7-clock*2.07);
      if(K==6.||K==7.)P.x+=w*.061*breeze;
    #endif
    #ifdef BANNER
      if((K==3.||K==10.)&&P.x>5.57)P.z+=.111*(1.-fract(q.y))*sin(clock*4.09+P.y*4.41);
    #endif
    vec4 qv=modelViewMatrix*vec4(P,1.);
    D=-qv.z;
    gl_Position=projectionMatrix*qv;
   }
 `;
 const fShader=weather+`
 uniform sampler2D page;
 uniform vec3 foot;
 uniform vec4 torches[5],radiance[5];
 varying vec3 P,N;
 varying vec2 U;
 varying float D,K;
 vec3 wetSun(vec3 light,vec3 normal,vec3 eye,float coverage){
   vec3 halfway=normalize(eye+light);
   float sparkle=pow(max(.0,dot(normal,halfway)),44.);
   return coverage*sparkle*vec3(.167,.267,.337);
 }
 vec3 lampAt(vec3 pos,vec3 normal,vec4 lamp,vec4 rgb,float wet,float brk){
    vec3 d=lamp.xyz-pos;float range=max(.074,length(d));
    float amp=pow(max(.0,1.-range/lamp.w),1.653);
    float cosine=max(.0,dot(d/range,normal));
    float incense=.956+.044*sin(2.1*clock+lamp.x);
    vec3 result=rgb.xyz*rgb.w*(amp*(.136+.418*cosine));
    if(wet>.01&&d.y>0.){
     vec3 ray=cameraPosition-pos;
     // The mirror point lies on the segment between the lamp and the reflected camera.
     vec2 q=pos.xz-mix(cameraPosition.xz,lamp.xz,ray.y/max(.01,ray.y+d.y));
     float beam=bump(q.x/(.153+.226*brk))*bump(q.y/(1.61+brk*.791));
     result+=rgb.xyz*rgb.w*wet*beam*brk*.549;
    }
    return result*incense;
 }
 void main(){
  vec2 st=gl_FragCoord.xy/view;
  vec3 ns=normalize(N+vec3(.000001));
  vec3 n=gl_FrontFacing?ns:-ns;
  vec3 eye=normalize(cameraPosition-P);
  float id=floor(K+.5);
  #ifdef WATER
  id=0.;
  #endif
  vec3 back=normalize(vec3(.314,.711,-.629));
  vec3 c=texture2D(page,U).rgb;
  float low=1.-smoothstep(.87,5.64,P.y),wet=.0;
  float glint=.5;
  float face=max(.0,dot(n,back));
  float fill=clamp(n.y*.5+.5,.0,1.);
  vec3 moon=vec3(.197,.284,.409)+vec3(.296,.431,.547)*fill+vec3(.274,.386,.438)*face;
  vec3 color=c*moon;
  #ifdef BANK
   vec2 l=P.xz;
   float till=wash(l*vec2(.597,.97)),roll=wash(l*vec2(1.964,4.021)),chips=wash(l*vec2(6.31,14.472));
   float mid=(.441*sin(l.x*.54)+.151*sin(l.x*1.167))*smoothstep(3.22,6.82,abs(l.x));
   float z=l.y-mid;
   float halfWidth=2.188+1.783*smoothstep(3.22,6.82,abs(l.x));
   float route=1.-smoothstep(.67,halfWidth+.06,abs(z)+.42*(roll-.5)+.509*(till-.5));
   float rut=bump((abs(z+.217*sin(l.x*.971))-.837)/.319);
   float diff=.413*till+.241*roll+.269*chips+.077*wash(l*vec2(25.726,19.4));
   float road=clamp(route*.868+rut*.321,.0,1.);
   vec3 peat=mix(vec3(.039,.107,.113),vec3(.164,.278,.157),diff);
   vec3 slate=mix(vec3(.169,.152,.149),vec3(.387,.379,.308),diff);
   c=mix(peat,slate,road);
   c*=.866+.227*chips+.088*wash(l*33.);
   c*=1.-.328*smoothstep(7.7,12.7,abs(l.x));
   c*=1.-.286*smoothstep(.521,2.911,abs(z))*(.5+.5*sin(l.x*.8+l.y*.38));
   color=c*moon;
   glint=wash(l*vec2(3.113,23.34)+vec2(clock*.083,0.));
   wet=smoothstep(.517,.612,.353*roll+.546*till+.101*chips+.117*road+.126*rut)*(.153+.796*road);
   float broken=.45+.55*glint;
   color=mix(color,vec3(.231,.324,.401)*broken+.019,wet*.46);
   color+=wetSun(back,n,eye,wet)*broken*.914;
   float sandstone=wash(l*vec2(18.215,17.62)+till);
   float mud=wash(l*vec2(6.33,6.239)+.19*roll);
   color+=vec3(.118,.114,.098)*smoothstep(.603,.739,.51*sandstone+.49*mud)*road*(1.-.68*wet);
   color*=1.-.214*smoothstep(.631,.819,.63*sandstone+.37*roll)*(1.-.61*wet);
   float stripe=pow(.5+.5*cos(l.x*2.061-l.y*.67+.621*wash(l*.491)),3.);
   float glaze=.289+.314*stripe+.397*till;
   color+=vec3(.052,.075,.071)*glaze*road*(1.-smoothstep(7.38,10.93,abs(l.x)));
   color*=1.-.417*smoothstep(5.264,10.672,P.z);
   color*=1.-.417*smoothstep(6.56,11.64,-P.z);
   color*=1.-.131*bump((abs(z)-2.48)/.17)*bump((abs(l.x)-3.137)/.741);
   float edge=smoothstep(-.66,-.046,P.y);
   color*=.557+.443*edge;
   // Grounded tree-canopy shadow and soft, wet riverbank edges.
   float track=smoothstep(.27,.85,abs(z)-(.124+.067*sin(l.x)));
   color*=1.-.228*smoothstep(.6,.92,wash(vec2(.941*l.x+.22*l.y,l.y*.23)))*track;
  #endif
  #ifdef BRIDGE
   float up=smoothstep(.841,.981,n.y);
   float grain=wash(vec2(P.x*12.42,P.z*2.98));
   glint=.147+.849*wash(P.xz*vec2(4.26,21.53)+vec2(.061*clock,.0));
   wet=up*(.531+.417*grain);
   color*=vec3(.947,.869,.812);
   color=mix(color,color*.799+vec3(.062,.149,.247)*glint,wet);
   color+=wetSun(back,n,eye,wet)*glint*.577;
   float plank=salt(vec2(floor((P.x+3.145)/.273478),37.39));
   color*=mix(.844,1.14,plank);
   color+=vec3(.115,.094,.066)*up*smoothstep(.414,.674,grain)*(.31+.69*plank);
   color*=1.-.511*bump((abs(P.x)-2.844)/.236)*smoothstep(1.18,2.19,abs(P.z));
   color+=vec3(.024,.021,.019)*up;
   if(id==5.)color=c*moon*vec3(.701,.648,.592)+.022*grain;
   color*=1.-.513*smoothstep(1.67,2.811,abs(P.z));
   float side=pow(1.-abs(dot(eye,n)),3.);
   color+=vec3(.147,.208,.232)*up*side*(.341+.621*grain);
  #endif
  #ifdef WATER
   vec2 p=P.xz;
   float shelf=wash(p*vec2(.56,4.71)+vec2(.16,-clock*.853));
   float thin=wash(p*vec2(2.67,14.917)+vec2(-.053*clock,-clock*2.13)+.446*shelf);
   glint=smoothstep(.141,.816,.631*thin+.369*shelf);
   color=mix(vec3(.032,.081,.103),vec3(.194,.353,.435),glint*.761);
   color*=.37+.63*smoothstep(2.4,3.31,abs(p.y));
   color*=1.-.426*smoothstep(.643,2.026,abs(p.x));
   float breaker=bump((abs(p.x)-1.719+.048*sin(p.y*5.3))/ .148);
   color+=breaker*smoothstep(.48,.73,thin)*.222;
   wet=1.27;
   float moonpath=bump((p.x+.887+.197*sin(.837*p.y))/1.57);
   color+=vec3(.08,.151,.18)*moonpath*smoothstep(.51,.809,thin)*( .38+.62*smoothstep(2.59,4.26,abs(p.y)));
   color*=1.-.32*smoothstep(5.611,13.74,-p.y);
  #endif
  #ifdef REEDS
   float relief=pow(1.-clamp(abs(dot(eye,n)),0.,1.),2.);
   color*=.738+.192*abs(n.x);
   if(id==6.||id==7.){
     float blade=fract((1.-U.y)*4.);
     color*=.459+blade*.617;
     color+=vec3(.043,.104,.121)*relief*blade;
     float filament=wash(P.xz*vec2(.642,1.123));
     if(id==7.)color+=vec3(.214,.313,.266)*smoothstep(.362,.827,filament)*smoothstep(.22,.76,blade);
     color+=vec3(.102,.136,.07)*blade*max(.0,face);
   }else{
     float cut=wash(vec2(P.x*1.687-P.z*1.897,P.y*9.212+.824*sin(P.x*2.173)));
     float lichen=wash(P.xz*5.611+.211*P.y);
     color+=vec3(.044,.072,.069)*relief*smoothstep(.28,1.,n.y);
     color*=.676+.338*cut+.26*lichen;
     if(id==12.||id==4.)color+=vec3(.037,.067,.023)*smoothstep(.381,.758,.28*cut+.72*lichen)*smoothstep(-.27,.6,n.y);
     if(id==15.)color=c*vec3(.96,.969,1.038)*.86+vec3(.071,.013,.007);
     color*=1.-.397*smoothstep(9.116,13.20,P.z);
   }
  #endif
  #ifdef DARK
   color*=.521+.343*max(.0,n.y);
   float leaves=wash(P.xy*vec2(2.691,3.911)+P.z);
   color=mix(color,vec3(.063,.164,.152)*(.72+.28*leaves),.82*smoothstep(.45,.715,leaves)*face);
   float veins=wash(P.xy*vec2(8.61,.72)+P.z);
   color*=.917+.247*veins;
   color+=vec3(.026,.036,.04)*face;
  #endif
  #ifdef SIGNAL
   if(id==3.||id==10.)color=c*vec3(1.08,.762,.597)*(.799+.316*face);
  #endif
  #ifndef FAR
   for(int i=0;i<5;i++)color+=lampAt(P,n,torches[i],radiance[i],wet,glint);
  #endif
  if(id==11.||id==9.)color=vec3(1.,.405,.068)+c*vec3(.062,.511,.746);
  #if defined(BRIDGE)||defined(BANK)
    vec3 stepPos=P-foot;
    float pad=exp(-pow(length(stepPos.xz*vec2(1.57,2.368)),2.));
    float press=exp(-pow(length(stepPos.xz*vec2(2.87,3.928)),2.));
    float trace=exp(-pow(length((stepPos.xz-vec2(-.27,.679))*vec2(1.653,.916)),2.));
    color*=1.-.273*pad-.413*press-.263*trace;
  #endif
  float dist=max(.0,D-fogOffset-17.36);
  float haze=1.-exp(-.0091*dist-.001017*dist*dist);
  float streak=sin(P.x*.31+clock*.061)+.5*cos(P.x*.61-P.z*.13-clock*.043);
  haze+=smoothstep(2.34,14.63,dist)*(.134*low+.028*streak);
  haze+=.137*bump((P.y-3.741+.314*streak)/1.426)*smoothstep(8.28,14.82,dist);
  #ifdef FAR
    haze=mix(haze,.571,.284);
  #endif
  if(id==11.||id==9.)haze*=.26;
  vec3 fog=airAt(st.y,st.x);
  fog+=vec3(.021,.033,.036)*streak;
  fog+=vec3(.048,.073,.065)*bump((P.y-2.8)/3.73);
  color=mix(color,fog,clamp(haze,.0,.976));
  float alpha=1.;
  #ifdef CURTAIN
   alpha=.014+.986*preserve();
  #endif
  gl_FragColor=vec4(color,alpha);
 }
 `;
 const modules={Banks:{BANK:1},Bridge:{BRIDGE:1},Trail:{SIGNAL:1,BANNER:1},House:{SIGNAL:1},Stone:{REEDS:1},Screen:{REEDS:1,CURTAIN:1,BLADE:1},Rush:{REEDS:1,BLADE:1},Cypress:{DARK:1},Distance:{DARK:1,FAR:1}};
 const meshes={},artwork=new T.Group();
 scene.add(artwork);artwork.visible=false;
 function coat(tags){let m=new T.ShaderMaterial({defines:tags,uniforms:shared,vertexShader:vShader,fragmentShader:fShader,side:T.DoubleSide,
  transparent:!!tags.CURTAIN,depthWrite:true});m.forceSinglePass=true;return m}
 for(const node of meta.nodes){
  const p=meta.meshes[node.mesh].primitives[0],g=new T.BufferGeometry();
  g.setIndex(read(p.indices));
  for(let [field,n] of [['position','POSITION'],['normal','NORMAL'],['uv','TEXCOORD_0']])g.setAttribute(field,read(p.attributes[n]));
  const tags=modules[node.name],model=new T.Mesh(g,coat(tags));
  model.name=node.name;model.renderOrder=tags.CURTAIN?7:0;
  artwork.add(model);meshes[node.name]=model
 }
 const river=new T.Mesh(new T.PlaneGeometry(7.6,47.7).rotateX(-PI*.5).translate(0,ford.water,-2.6),coat({WATER:1}));scene.add(river);

