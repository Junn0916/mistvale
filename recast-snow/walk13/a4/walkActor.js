// Shared biped. The player, its heading, combat clock and contact sockets remain
// the host's. World-space support is authored first; IK is only the final step.
const walkActor=(()=>{
 const wrap=x=>Math.atan2(sin(x),cos(x)),distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
 const side=i=>i?1:-1;
 const baseSole=rigSupportY.sole(0);
 let run=null,prev=null;
 function reset(){run=prev=null}
 function ground(x,z,yaw,i,out,advance){
  const c=cos(yaw),s=sin(yaw),l=side(i)*out;
  return {x:x+c*l+s*advance,z:z-s*l+c*advance,yaw:yaw+side(i)*.121,h:0,heel:0}
 }
 function local(v){
  const a=hero.rotation.y,c=cos(a),s=sin(a),x=v.x-P.x,z=v.z-P.z;
  return [x*c-z*s,z*c+x*s,wrap(v.yaw-a)]
 }
 function goal(i,yaw){return ground(P.x,P.z,yaw,i,.22,i?-.30:.29)}
 function resolve(p,q,u,high,pitch){
  if(u>=1)return q;
  const t=sm(u),v=sin(PI*u);
  return {x:lerp(p.x,q.x,t),z:lerp(p.z,q.z,t),yaw:ang(p.yaw,q.yaw,t),
    h:lerp(p.h,q.h,t)+v*v*high,heel:lerp(p.heel,q.heel,t)+v*cos(PI*u)*pitch}
 }
 function begin(d,heading,prev){
  let x=P.x-sin(heading)*d,z=P.z-cos(heading)*d,yaw=heading;
  const feet=prev?.pads||[ground(x,z,yaw,0,.21,.29),ground(x,z,yaw,1,.21,-.30)];
  const i=prev?.pads&&local(feet[1])[1]>local(feet[0])[1]?1:0;
  return {i,feet:feet.map(p=>({...p})),land:feet,u:0,age:0,brake:null,pose:null,take:true}
 }
 // One distance clock for both poles. Each stride converts its touchdown from
 // sub-frame time to a fixed world point rather than clamping a moving offset.
 function travel(a,d,dir,speed,dt){
  const drive=sm((speed-.12)/.88),len=.364+.403*drive,reach=.464*len,wide=.181+.018*(1-drive);
  const target=(i,dz)=>ground(P.x+sin(dir)*dz,P.z+cos(dir)*dz,dir,i,wide,reach);
  if(a.brake){
   const left=local(a.feet[0]),right=local(a.feet[1]);
   a.i=a.feet[0].h>.027?1:a.feet[1].h>.027?0:left[1]>=right[1]?0:1;
   a.land=a.feet.map(p=>({...p}));a.u=0;a.brake=null;a.age=0;a.take=true
  }
  if(a.take){
   const shoe=a.feet[a.i],offset=(shoe.x-P.x)*sin(dir)+(shoe.z-P.z)*cos(dir)+d;
   a.start=a.u=clamp((reach-offset)/len,0,.57);a.take=false;
  }
  a.age+=dt;a.u+=d/len;
  if(a.u>=1){a.u-=1;a.start=0;a.i=1-a.i;a.land[a.i]=target(a.i,-a.u*len)}
  const i=a.i,j=1-i,u=a.u;
  const at=clamp((u-a.start)/(1-a.start)),loft=.093+.125*drive;
  a.feet[j]=resolve(a.land[j],target(j,(1-u)*len),at,loft,.81);
  a.feet[i]=a.land[i];
  const clear=side(j)*.026*sin(PI*at)**2;
  a.feet[j].x+=cos(dir)*clear;a.feet[j].z-=sin(dir)*clear;
  const direction=i?-1:1,beat=direction*cos(PI*(u-.014)),on=direction*sin(PI*u);
  const b=drive*sm(a.age/.13),step=.5-.5*cos(TAU*(u-.114));
  // height, lateral shift, hip advance, chest pitch/yaw/bank, pelvic yaw,
  // shield wrist, free wrist, followed by the blade's pitch/yaw.
  return [.873+.01*b+step*(.021+.042*b),-.041*on,.046+.025*b,
    .179+.157*b-.024*step,-.166*beat-.056*on,-.05*on,.275*beat,
    -.434,.20+.048*b+.025*on,.345-.176*beat,
    .454,.198+.055*b-.025*on,.283+.204*beat,-.328-.227*beat,.324+.126*b+.073*on]
 }
 function startStop(a){
  const i=1-a.i,j=a.i,f=a.feet.map(p=>({...p})),yaw=toward(P,B);
  const target=[goal(0,yaw),goal(1,yaw)],s=distance(f[i],target[i]),d=distance(f[j],target[j]);
  // The free leg receives the torso first. Only then may the heel of the
  // support shoe unload and take the small adjustment step.
  return {f,i,j,target,pose:a.pose.slice(),age:0,first:clamp(.077+s*.115+f[i].h*.105,.092,.192),
   second:d<.025?0:clamp(.112+d*.113,.126,.196)}
 }
 function stop(a,dt){
  const b=a.brake||(a.brake=startStop(a)),{f,i,j,first,second,target}=b;
  const time=b.age=min(.5,b.age+dt),u=clamp(time/first),v=second?clamp((time-first-.042)/second):0;
  const shift=clamp(distance(f[i],target[i])*2.1);
  a.feet[i]=resolve(f[i],target[i],u,max(.008,.146*shift-f[i].h*.56),.28*shift);
  // Preserve some forward velocity of a shoe already in flight on release.
  if(u<1&&f[i].h>.025){
   const carry=clamp(f[i].h/.13)*1.91*u*(1-u)*(1-u);
   a.feet[i].x+=carry*(target[i].x-f[i].x);
   a.feet[i].z+=carry*(target[i].z-f[i].z)
  }
  if(second)a.feet[j]=resolve(f[j],target[j],v,.103,.301);
  const load=sin(PI*sm((time+.009)/(first+.174))),lag=sin(PI*sm(v));
  const base=[.884+.008*sin(t*2.92),-.026,.038,.14+.009*sin(t*2.92),.106,-.035,.176,
    -.42,.216+.009*sin(t*2.92),.412,.446,.174,.271,-.38,.15];
  if(time>.45)return base;
  const targetPose=base.map((x,n)=>lerp(b.pose[n],x,sm(time/(first+(n===3?.173:n>=7?.201:.109)))));
  targetPose[0]-=.088*load+.014*lag;
  targetPose[1]+=side(i)*(.061*lag+.028*load);
  targetPose[2]+=.043*load;
  targetPose[3]+=.069*load;
  targetPose[4]+=.071*side(i)*load;
  targetPose[5]+=.044*side(i)*lag;
  targetPose[7]-=.015*load;
  targetPose[9]+=.056*load;
  return targetPose
 }
 function show(a,h){
  let [cy,sideX,z,lean,turn,bank,hip,lx,ly,lz,rx,ry,rz,pp,py]=h;
  const origin=[],pads=[];
  for(let i=0;i<2;i++){
   const s=side(i),p=a.feet[i],[x,front,fa]=local(p);
   origin[i]=V(sideX*.82+s*.157*cos(hip),-.281-.028*s*bank,z*.69-s*.157*sin(hip));
   const h=.127+p.h+(p.heel?max(0,baseSole-rigSupportY.sole(p.heel)):0);
   // Limit vertical extension, not shoe travel. Keep the footprint still.
   const span2=(x-origin[i].x)**2+(front-origin[i].z)**2;
   cy=min(cy,max(.801,h-origin[i].y+sqrt(max(0,.644**2-span2))));
   pads[i]=[x,h,front,p.heel,fa]
  }
  const ref=hBody.quaternion.clone().multiply(arms[0].hand.quaternion);
  hHead.rotation.x-=(lean-hBody.rotation.x)*.57;
  hHead.rotation.y-=(turn-hBody.rotation.y)*.71;
  hHead.rotation.z-=(bank-hBody.rotation.z)*.56;
  hRoll.position.y=cy;
  hBody.position.set(sideX,-.27,z);
  hBody.rotation.set(lean,turn,bank,'YXZ');
  for(let i=0;i<2;i++){
   const [x,y,front,pitch,fa]=pads[i];
   legPose(legs[i],origin[i],V(x,y-cy,front),side(i),pitch,fa);
  }
  armPose(0,vectorTowardChest(V(lx,ly,lz)),V(-.75,-1,-.37));
  armPose(1,vectorTowardChest(V(rx,ry,rz)),V(.87,-1,-.46));
  arms[0].hand.quaternion.copy(hBody.quaternion).invert().multiply(ref);
  palmQuat(blade,py,pp,0);
  hero.updateWorldMatrix(true,true);conformTrim(worn,false);
 }
 function beat(dt){
  const before=prev;
  prev={x:P.x,z:P.z};
  if(mode!=='play'||P.action!=='idle'||P.skid||P.corkscrew||P.rebound||P.reflect||
   young.lowRest||young.highRest||young.cross||young.guard>.04||attackIntent.key!==null||
   waypack.open||worn.parts.blade.children[0]?.visible===false){run=null;return}
  const d=before?distance(P,before):P.moving*dt*CFG.speed;
  const heading=before?Math.atan2(P.x-before.x,P.z-before.z):Math.atan2(young.vx||0,young.vz||0);
  const moving=d>.000001&&P.moving>0;
  if(dt<=1e-6){if(run)show(run,run.pose);return}
  // Retain the game's tight-pivot track for reversals and steep banking.
  if(moving&&(abs(wrap(heading-hero.rotation.y))>.82||young.bend?.low>.1)||d>CFG.speed*dt*1.29){run=null;return}
  if(!run&&!moving){
   // If walking starts from an existing idle do not teleport to a nominal
   // stance. The actual feet choose which one takes off first.
   prev.pads=legs.map(l=>{
    const e=l.foot.matrixWorld.elements;
    return {x:e[12],z:e[14],yaw:Math.atan2(e[8],e[10]),h:max(0,e[13]-.127),heel:l.foot.rotation.x}
   });
   return
  }
  if(!run&&abs(wrap(heading-toward(P,B)))>1.02)return;
  const a=run||(run=begin(d,heading,before));
  a.pose=moving?travel(a,d,heading,d/(dt*CFG.speed),dt):stop(a,dt);
  show(a,a.pose)
 }
 return {beat,reset}
})();

