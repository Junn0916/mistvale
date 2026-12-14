 const hero=new T.Group(),parts={};
 for(let part of steps.slots){
    const j=new T.Group();hero.add(j);parts[part]=new T.Group();j.add(parts[part])
 }
 snowProfile.build(parts);snowProfile.buildSoles(parts);scene.add(hero);
 const art={parts},qt=new T.Quaternion(),alt=new T.Quaternion();
 function actor(){
   let s=state,frame=s.step*steps.walk.length,index=floor(frame),
   a=steps.walk[index],b=steps.walk[(index+1)%steps.walk.length],f=frame-index,w=s.move;
   hero.position.set(s.x,level(s.x,s.z),s.z);hero.rotation.y=s.angle;
   for(let j=0;j<steps.slots.length;j++){
    const o=parts[steps.slots[j]].parent,p=a[j],q=b[j],k=steps.still[j];
    o.position.set(lerp(k[0],lerp(p[0],q[0],f),w),lerp(k[1],lerp(p[1],q[1],f),w),lerp(k[2],lerp(p[2],q[2],f),w));
    qt.fromArray(p,3);alt.fromArray(q,3);qt.slerp(alt,f);o.quaternion.fromArray(k,3).slerp(qt,w);
    o.scale.set(lerp(k[7],lerp(p[7],q[7],f),w),lerp(k[8],lerp(p[8],q[8],f),w),lerp(k[9],lerp(p[9],q[9],f),w))
   }
   hero.updateWorldMatrix(true,true);snowProfile.drape(art,false);
 }
