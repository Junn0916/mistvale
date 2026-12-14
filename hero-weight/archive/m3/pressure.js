// Crosswind — shared traveler rig, not a second game controller.
// World anchors survive yaw/changing cameras and hit-stop. No input, clock, foe or collider writes.
const stanceActor=(()=>{
 let last=null,guard=null,ready=null,attack=null,exit=null,received=0;
 const axis=V(0,1,0);
 const rot=(x,y,z)=>new T.Quaternion().setFromEuler(new T.Euler(x,y,z,'YXZ'));
 const cap=(x,y,z)=>new T.Quaternion().setFromEuler(new T.Euler(-.102-x*.68,-y*.72,-z*.54-.043,'YXZ'));
 const copy=(a,b,t)=>a.clone().lerp(b,t),slerp=(a,b,t)=>a.clone().slerp(b,t);
 const armUp=(v,q)=>v.clone().applyQuaternion(q);
 const si=i=>i?1:-1;
 function capture(){
  const a=hBody.quaternion,root=hRoll.position.clone().add(hBody.position);
  return {root,body:a.clone(),look:hHead.quaternion.clone(),
   leg:legs.map(o=>o.thigh.position.clone().add(hRoll.position)),
   pos:legs.map(o=>o.foot.position.clone().add(hRoll.position)),
   boot:legs.map(o=>o.foot.quaternion.clone()),
   hand:arms.map(o=>armUp(o.hand.position,a).add(root)),
   handQ:[a.clone().multiply(arms[0].hand.quaternion),a.clone().multiply(blade.quaternion)],
   x:P.x,z:P.z,yaw:hero.rotation.y}
 }
 function world(v,s){
  const co=cos(s.yaw),sn=sin(s.yaw);
  return V(s.x+v.x*co+v.z*sn,v.y,s.z-v.x*sn+v.z*co)
 }
 function local(v){
  const c=cos(hero.rotation.y),s=sin(hero.rotation.y),x=v.x-P.x,z=v.z-P.z;
  return V(x*c-z*s,v.y,x*s+z*c)
 }
 function anchors(v){return v.pos.map((p,i)=>({p:world(p,v),q:rot(0,v.yaw,0).multiply(v.boot[i])}))}
 function here(a){return {p:local(a.p),q:rot(0,-hero.rotation.y,0).multiply(a.q)}}
 function point(x,y,z,theta=0){return {p:V(x,y,z),q:rot(0,theta,0)}}
 function step(a,b,u,h){
  let p=copy(a.p,b.p,u),q=slerp(a.q,b.q,u);
  const extent=clamp(a.p.distanceTo(b.p)/.10);
  p.y+=h*extent*sin(PI*u);
  q.multiply(rot(.12*extent*sin(TAU*u),0,0));
  return {p,q}
 }
 // A heel travels around the planted forefoot; it never translates both soles.
 function toe(a,r){
  const foot=V(0,-.112,.178),fixed=a.p.clone().add(armUp(foot,a.q));
  const q=a.q.clone().multiply(rot(r,0,0));
  return {p:fixed.sub(armUp(foot,q)),q}
 }
 function pose(row,shoes){
  const [x,y,z,pitch,yaw,drop,hip,lx,ly,lz,lp,la,lr,rx,ry,rz,rp,ra,rr]=row;
  const root=V(x,y,z),body=rot(pitch,yaw,drop),look=cap(pitch,yaw,drop);
  const leg=[-1,1].map(s=>V(.86*x+s*.155*cos(hip),y-.012+s*.027*drop,.71*z-s*.155*sin(hip)));
  return {root,body,look,leg,pos:shoes.map(f=>f.p),boot:shoes.map(f=>f.q),
   hand:[V(lx,ly,lz),V(rx,ry,rz)],handQ:[rot(lp,la,lr),rot(rp,ra,rr)]}
 }
 function mix(a,b,j){
  if(j>=.99999)return b;if(j<=.00001)return a;
  const q={root:copy(a.root,b.root,j),body:slerp(a.body,b.body,j),look:slerp(a.look,b.look,j)};
  for(let n of ['leg','pos','hand'])q[n]=a[n].map((v,i)=>copy(v,b[n][i],j));
  for(let n of ['boot','handQ'])q[n]=a[n].map((v,i)=>slerp(v,b[n][i],j));
  return q
 }
 function draw(q){
  const lift=hRoll.position;lift.set(0,q.root.y+.27,0);
  hBody.position.copy(q.root).sub(lift);hBody.quaternion.copy(q.body);hHead.quaternion.copy(q.look);
  const inv=q.body.clone().invert();
  for(let i=0;i<2;i++){
    const l=legs[i],a=q.leg[i].clone().sub(lift),b=q.pos[i].clone().sub(lift);
    legPose(l,a,b,si(i),0,0);l.foot.quaternion.copy(q.boot[i]);
    const h=q.hand[i].clone().sub(q.root).applyQuaternion(inv);
    armPose(i,h,i?V(.68,-1,-.44):V(-.75,-.91,-.47));
    (i?blade:arms[0].hand).quaternion.copy(inv).multiply(q.handQ[i])
  }
  hero.updateWorldMatrix(true,true);conformTrim(worn,true);hero.updateWorldMatrix(true,true)
 }
 // Root center; trunk and belt counterturn; two attached wrists and their frames.
 // Lift comes from shifting under the front shoulder. The far wrist folds below the rib.
 const rise=[
 [0,-.026,.612,.038,.14,.106,-.035,.14, -.448,.832,.452,.067,-.61,.065,.42,.8,.31,-.38,.15,0],
 [.045,.034,.528,-.062,.334,.124,-.101,.047, -.476,.93,.502,-.153,-.406,.012,.474,.861,.21,-.251,.54,.151],
 [.09,.018,.449,-.027,.393,.365,-.178,.14, -.464,1.031,.564,-.294,-.141,.011,.448,.772,.057,.113,1.138,.137],
 [.143,-.059,.51,.109,.232,.65,-.107,.242, -.441,1.157,.668,-.412,.017,.065,.324,.589,-.073,-.086,1.932,-.048],
 [.182,-.073,.531,.137,.171,.776,-.124,.251, -.41,1.193,.674,-.435,.02,.035,.299,.656,-.168,-.271,2.237,-.143],
 [.304,-.031,.492,.071,.246,.592,-.144,.228, -.376,1.092,.637,-.316,.025,.004,.322,.764,-.072,-.215,2.185,-.093]
 ];
 // One catch, not three bounces: the shoulder compresses, then the back leg sets
 // and drives the belt. Only once the load releases can the rear heel come up.
 const press=[
 [0,-.011,.452,.041,.227,.754,-.185,.317, -.405,1.123,.592,-.398,.017,.081, .335,.642,-.154,-.286,2.292,-.154],
 [.066,.109,.374,-.143,.333,.62,-.263,.277, -.40,1.037,.441,-.294,-.051,.075, .454,.509,-.224,-.156,2.491,-.258],
 [.113,.157,.346,-.213,.466,.528,-.221,.114, -.434,.971,.391,-.319,-.083,.111, .528,.455,-.313,.122,2.616,-.261],
 [.166,.042,.401,-.06,.511,.455,-.149,.304, -.427,1.084,.532,-.409,-.034,.034, .483,.464,-.174,.214,2.682,-.238],
 [.213,-.116,.495,.142,.457,.611,-.082,.355, -.403,1.154,.771,-.552,.046,-.062, .293,.618,-.069,.362,2.58,-.141],
 [.29,-.111,.563,.197,.343,.885,-.072,.341, -.325,1.226,.891,-.646,.084,-.151, .231,.832,-.037,.32,2.219,-.064],
 [.428,-.06,.541,.122,.301,.603,-.078,.298, -.415,1.107,.702,-.331,-.14,-.098,.371,.816,.115,-.058,2.039,-.063],
 [.598,-.043,.454,.034,.398,.571,-.141,.221, -.474,.919,.503,-.179,-.231,-.201, .366,.724,.146,-.396,1.729,-.088],
 [.819,-.018,.498,.026,.283,.527,-.094,.184, -.452,.922,.594,-.195,-.196,-.01,.382,.858,.194,-.644,1.473,.138],
 [1.125,-.024,.506,.042,.246,.51,-.117,.194, -.386,1.008,.609,-.23,-.097,.032,.401,.837,.198,-.572,1.488,.091]
 ];
 const scabbard=[
 [0,-.021,.498,.047,.271,.491,-.114,.174, -.367,1.045,.603,-.213,-.176,.011,.421,.832,.188,-.601,1.421,.113],
 [.108,-.053,.443,.079,.418,.287,-.082,.23, -.462,.853,.583,-.098,-.411,-.204,.413,.756,.19,-.401,1.293,.146],
 [.234,-.017,.472,.043,.319,.142,-.015,.179, -.488,.813,.503,.076,-.629,-.183,.475,.808,.218,-.172,1.196,.147],
 [.408,.049,.536,-.052,.213,-.038,.049,.081, -.531,.862,.438,.058,-.602,-.136,.493,.874,.213,-.131,1.302,.132],
 [.639,.019,.51,-.018,.278,.173,-.028,.142, -.461,.831,.462,.039,-.581,-.038,.467,.852,.215,-.263,1.143,.153]
 ];
 const wind=[
 [0,.044,.535,-.055,.214,-.026,.037,.088, -.51,.863,.431,.045,-.63,-.183,.489,.871,.173,-.147,1.244,.139],
 [.054,.067,.468,-.072,.337,-.172,.116,.091, -.49,.813,.444,-.078,-.661,-.227,.553,1.015,.023,-.274,1.672,.27],
 [.111,.047,.409,.016,.343,-.436,.24,.011, -.455,.783,.343,-.166,-.79,-.306,.6,1.076,-.142,-.39,1.984,.382]
 ];
 const cross=[
 [0,.047,.41,.016,.343,-.436,.24,.011, -.455,.783,.343,-.166,-.79,-.306,.603,1.076,-.143,-.39,1.984,.382],
 [.132,.042,.433,-.088,.279,-.549,.231,.036, -.421,.756,.243,-.124,-.796,-.237,.608,1.098,-.169,-.446,1.914,.629],
 [.225,.034,.393,-.132,.27,-.627,.155,-.031, -.411,.751,.012,.103,-.96,-.159,.601,1.102,-.056,-.413,1.529,.894],
 [.288,.005,.421,-.052,.358,-.484,.067,-.163, -.416,.787,-.126,.144,-1.16,-.111,.511,1.144,.412,-.337,.927,1.069],
 [.365,-.051,.461,.099,.492,-.356,.022,-.291, -.316,.874,-.192,.434,-1.085,.222,.186,.942,.979,-.015,.003,1.22],
 [.456,-.113,.431,.147,.56,-.832,.15,-.172, -.347,.817,-.203,.513,-1.155,.28,-.349,.643,.732,.146,-1.316,1.37],
 [.604,-.074,.389,.125,.628,-.95,.143,-.186, -.382,.748,-.133,.449,-1.154,.22,-.513,.505,.604,.236,-1.781,1.241],
 [.753,-.061,.392,.099,.578,-.854,.179,-.217, -.503,.612,.021,.282,-1.182,.182,-.404,.473,.745,.177,-1.132,.877],
 [.924,-.018,.444,.081,.482,-.492,.102,.051, -.451,.666,.196,.162,-.939,.042,.079,.588,.711,.151,-.474,.546],
 [1,.003,.468,.078,.411,-.246,.061,.096, -.413,.712,.343,.081,-.792,.031,.233,.612,.613,.132,-.203,.461]
 ];
 function beginGuard(fresh){
  const snap=last||fresh;
  guard={from:snap,base:anchors(snap),pulse:null};
  ready=attack=exit=null
 }
 function hold(fresh){
  if(!guard)beginGuard(fresh);
  const g=guard,sec=P.time;
  if(deflects>received&&P.reflect>0)g.pulse=gameTime;
  const eff=g.pulse==null?-1:gameTime-g.pulse;
  const up=easeIn(sec,0,.096);
  let fore=step(here(g.base[0]),point(-.211,.127,.342,-.14),easeIn(sec,.009,.099),.059);
  let rear=here(g.base[1]);
  if(rear.p.z>-.21||rear.p.z<-.428||rear.p.x<.13)
    rear=step(rear,point(.223,.127,-.302,.11),easeIn(sec,.097,.176),.069);
  if(eff>=0){
    const out=easeIn(eff,.008,.098),back=easeIn(eff,.476,.651);
    rear=step(rear,point(.259,.127,-.462,.191),out,.087);
    rear=toe(rear,.489*windowed(eff,.134,.264,.291,.462));
    rear=step(rear,point(.214,.127,-.345,.136),back,.078)
  }
  const goal=pose(track(eff<0?rise:press,eff<0?sec:eff),[fore,rear]);
  let v=mix(g.from,goal,up);
  v.pos=goal.pos;v.boot=goal.boot;
  // The face ducks behind the advancing shoulder, then finds the target before the
  // rest of the biped has unwound. The scarf and cape are carried by the same rig.
  const coil=eff<0?windowed(sec,.033,.103,.152,.24):1-easeIn(eff,.068,.195);
  v.look.multiply(rot(.187*coil,-.157*coil,.061*coil));
  // The hand was resolved by the existing interaction. Preserve that world
  // socket through the compression, not the old trunk animation behind it.
  const bound=eff<0?easeIn(sec,.073,.118):1-easeIn(eff,.127,.218);
  const limit=eff<0?max(bound,(B.phase==='lunge'?easeIn(B.time,0,.069):0)):bound;
  v.hand[0]=copy(v.hand[0],fresh.hand[0],limit);
  v.handQ[0]=slerp(v.handQ[0],fresh.handQ[0],limit);
  return v
 }
 function settleFrom(previous,kind){
  ready={from:previous,kind,base:anchors(previous),at:gameTime-min(P.time,.034)};
  guard=attack=exit=null
 }
 function rest(fresh){
  const a=ready,age=gameTime-a.at,after=a.kind==='strike';
  const boots=a.base.map(here),q=pose(track(scabbard,age),boots);
  if(after){
   const f=easeIn(age,.008,.398);
   q.hand[1].lerp(V(.441,.786,.34),1-f);q.handQ[1].slerp(rot(-.316,.239,.117),1-f);
   q.root.y=lerp(.462,.549,easeIn(age,.041,.247));
   q.body.slerp(rot(.21,.136,-.09),easeIn(age,.123,.246));
   q.leg=q.leg.map(l=>V(l.x,q.root.y-.013,l.z));
  }
  let v=mix(a.from,q,easeIn(age,0,after?.264:.177));
  v.pos=boots.map(b=>b.p);v.boot=boots.map(b=>b.q);
  if(attackIntent.key!==null){
   const t=attackIntent.heldMs*.001;
   const fall=easeIn(t,.107,.342);
   // A brief draw transfers onto the leading boot. A continued hold belongs
   // to the existing charge, without introducing any new input semantics.
   let rear=step(boots[1],point(.239,.127,-.023,.127),easeIn(t,.004,.108),.084);
   const load=pose(track(wind,t),[boots[0],rear]);
   v=mix(v,load,easeIn(t,0,.085));v.pos[1]=rear.p;v.boot[1]=rear.q;
   v=mix(v,fresh,fall);
   if(fall>=1)ready=null;
   return v
  }
  // If no command came, leave the loaded stance a boot at a time.
  const start=after?.911:.872,k=easeIn(age,start,start+.497);
  if(k){
   v=mix(v,fresh,k);
   for(let i=0;i<2;i++){
    const x=start+(i?0:.248);
    const next=step(boots[i],{p:fresh.pos[i],q:fresh.boot[i]},easeIn(age,x,x+.23),.086);
    v.pos[i]=next.p;v.boot[i]=next.q
   }
   if(k>=1)ready=null
  }
  return v
 }
 function beginSwing(a){
   attack={from:a,base:anchors(a),born:gameTime,begin:P.time,space:dist(P,B)};
   guard=ready=exit=null
 }
 function swing(fresh){
  const s=attack,u=P.time/P.span,feet=s.base.map(here);
  // The advancing boot crosses the edge of the distance change and locks
  // before the release. The pushing foot follows only after weight transfers.
  const front=easeIn(u,.017,.305),lift=easeIn(u,.437,.89);
  if(!s.step&&front>=1){
   const mark=point(-.229,.127,.321,-.11);
   s.step={p:world(mark.p,fresh),q:rot(0,fresh.yaw,0).multiply(mark.q)}
  }
  const left=step(feet[0],s.step?here(s.step):point(-.229,.127,.321,-.11),front,.178);
  const rear=toe(feet[1],windowed(u,.008,.289,.44,.89)*.798);
  const right=step(rear,point(.215,.127,-.339,.14),lift,.113);
  const boots=[left,right];
  const q=pose(track(cross,u),boots);
  const v=mix(s.from,q,easeIn(u,0,.173));
  v.look.multiply(rot(.052*windowed(u,.04,.21,.51,.8),.128*windowed(u,.016,.173,.21,.366),0));
  v.pos=boots.map(a=>a.p);v.boot=boots.map(a=>a.q);
  // Resolve the hand on the exact existing contact and in the visible trail.
  const cut=windowed(u,.291,.363,.422,.611);
  v.hand[1]=copy(v.hand[1],fresh.hand[1],cut);
  v.handQ[1]=slerp(v.handQ[1],fresh.handQ[1],cut);
  const link=attackIntent.taps>0?easeIn(u,.615,.968):0;
  return mix(v,fresh,link)
 }
 function reset(){last=ready=attack=guard=exit=null;received=0}
 function beat(dt){
  if(mode!=='play'||P.action==='spill'||P.action==='down'||P.action==='ouch'||P.skid){
   reset();received=deflects;return
  }
  const id=P.action;
  let fresh=capture(),q=null;
  if(id==='guard'&&!P.moving){
   q=hold(fresh)
  }else if(id==='attack'&&!P.riposte&&P.chain===0&&(guard||ready||attack)&&last){
   if(!attack)beginSwing(last);
   q=swing(fresh)
  }else if(id==='idle'&&!P.moving&&(guard||attack||ready)&&last){
   if(!ready)settleFrom(last,attack?'strike':'guard');
   q=rest(fresh)
  }else{
   if((guard||attack||ready)&&last)exit={from:last,at:gameTime-min(P.time,.033)};
   guard=attack=ready=null;
   if(exit){
     const w=easeIn(gameTime-exit.at,0,id==='roll'?.071:id==='idle'?.141:.097);
     if(w<1)q=mix(exit.from,fresh,w);else exit=null
   }
  }
  if(q)draw(q);
  last=q?capture():fresh;received=deflects
 }
 return {reset,beat}
})();
