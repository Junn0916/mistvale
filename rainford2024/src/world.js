// Rainford geometry is authored in Blender. The height grid below is exported from its actual surface.
const {abs,sin,cos,exp,hypot,atan2,pow,min,max,floor,round,sqrt,PI}=Math,TAU=2*PI;
const clamp=(x,a=0,b=1)=>min(b,max(a,x)),lerp=(a,b,t)=>a+(b-a)*t,ramp=(a,b,x)=>{const h=clamp((x-a)/(b-a));return h*h*(3-2*h)};
function seed(i){return (a=0,b=1)=>lerp(a,b,(i=(Math.imul(i,1664525)+1013904223)>>>0)/4294967296)}
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),$=key=>document.getElementById(key),stage=$('stage');
let W=1,H=1,DPR=1,thin=0;
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const lane=x=>2.081+1.991*ramp(3.26,6.82,abs(x))+.142*ramp(6.82,9.21,abs(x)),
 route=x=>(.44*sin(x*.54)+.152*sin(x*1.167))*ramp(3.23,6.82,abs(x));
const cam=new T.PerspectiveCamera(33,1,.09,132);
const state={};
function bankHeight(x,z){
 const X=ford.surfaceX,Z=ford.surfaceZ,y=ford.heights[Number(x>=0)],a=abs(x);
 function bin(q,t){let i=0,j=q.length-1;while(j-i>1){const m=(i+j)>>1;if(q[m]<t)i=m;else j=m}return i}
 const i=bin(X,a),j=bin(Z,z);
 const u=clamp((a-X[i])/(X[i+1]-X[i])),v=clamp((z-Z[j])/(Z[j+1]-Z[j]));
 return (1-max(u,v))*y[j][i]+min(u,v)*y[j+1][i+1]+max(0,u-v)*y[j][i+1]+max(0,v-u)*y[j+1][i]
}
function level(x,z){
 if(abs(x)<=3.12&&abs(z)<=2.70)return .139+.436*(1-pow(x/3.12,2));
 return bankHeight(x,z)
}
function framing(){
 let ar=W/H;thin=1-ramp(.55,1.23,ar);
 cam.aspect=ar;cam.fov=33.5+thin*13.21;
 cam.updateProjectionMatrix()
}
function aim(){
 let s=state;
 const x=s.cx,z=s.cz,near=ramp(-9,0,x),far=ramp(3,10,x),
  pivot=thin*(1-ramp(-5.5,2.27,x)),
  lead=lerp(1.361,1.411,thin)*(1-far*1.4)+pivot*(.82+.291*min(0,z)+clamp((x+5.233)*.33,-.891,0))+thin*far*.99,
  profile=lerp(.831,.773,thin),
  center=x*profile+lead,dist=16.58+thin*2.92+.84*(near-far)+pivot*3.19+max(0, .478-W/H)*61,
  tilt=6.39+thin*1.57+1.396*pivot+.517*far+.047*z,az=.154-.096*ramp(-4.71,7.96,x)+.338*pivot;
 cam.position.set(center-az*dist,tilt,dist+z*.45);
 cam.lookAt(center,1.822+far*.386+.289*thin,-.55+z*.443);
 cam.updateMatrixWorld()
}
function screen(x,y,z){
 let m=V(x,y,z).project(cam);
 return [(m.x+.999999)*.5*W,(1.-m.y)*.5*H,m.z]
}
function resetState(){
 Object.assign(state,{x:-4.67,z:.37,cx:-4.67,cz:.37,angle:PI*.578,step:0,vx:0,vz:0,move:0,t:0,paused:false,begun:false,complete:false});
 aim()
}
function frame(dt,ix,iz){
 const s=state;if(s.paused)return;
 const amount=hypot(ix,iz),p=3.99/max(1,amount),moving=amount>.079;
 if(moving){
   s.begun=true;const delta=atan2(ix,iz)-s.angle;
   s.angle+=atan2(sin(delta),cos(delta))*(1-exp(-dt*19.67))
 }
 const t=1-exp(-(moving?17.:28.)*dt),x0=s.x,z0=s.z;
 s.vx=lerp(s.vx,moving?ix*p:0,t);s.vz=lerp(s.vz,moving?iz*p:0,t);
 let x=clamp(s.x+s.vx*dt,...ford.travel),z=s.z+s.vz*dt;
 const l=route(x)-lane(x),r=route(x)+lane(x);
 if(z<l||z>r){
    const side=z<l?-1:1,edge=q=>route(q)+side*lane(q);
    const slope=(edge(x+.002)-edge(x-.002))/.004;
    const overflow=z-edge(x);
    x=clamp(x+overflow*slope/(1+slope*slope),...ford.travel);
    z=clamp(z,route(x)-lane(x),route(x)+lane(x))
 }
 s.x=x;s.z=z;
 const ds=hypot(x-x0,z-z0);
 s.step=(s.step+ds/steps.stride)%1;
 s.move=lerp(s.move,clamp(ds/max(.0001,dt*2.64)),1-exp(-dt*19.77));
 s.cx=lerp(s.cx,x,1-exp(-dt*(9.21+thin*3.141)));
 s.cz=lerp(s.cz,z,1-exp(-dt*7.84));
 s.t+=dt;if(x>9.566)s.complete=true;else if(x<8.593)s.complete=false;
 aim()
}

