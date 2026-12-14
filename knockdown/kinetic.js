// THE UNSEATED PILGRIM — a non-lethal response, independent of the guard,
// riposte, ordinary flinch and defeat. All clocks below are game seconds.
// Horizontal displacement consumes one budget, not a frame-dependent impulse.
const spillHold=.095,spillTime=1.35,spillImpact=.312;
const spillTravel=[[0,0],[.06,.167],[.194,.57],[.312,.87],[.411,.966],[.56,1]];
function spillNodes(){
 return [hRoll,hBody,hHead,plume,...scarfSeg,...legs.flatMap(k=>[k.thigh,k.shin,k.foot]),...arms.flatMap(k=>[k.upper,k.fore,k.hand]),blade]
}
function spillSnapshot(){
 return spillNodes().map(n=>[n,n.position.clone(),n.quaternion.clone(),n.scale.clone()])
}
function spillMix(saved,w){
 for(const [n,p,q,s] of saved){n.position.lerp(p,w);n.quaternion.slerp(q,w);n.scale.lerp(s,w)}
}
function startSpill(rush){
 const yaw=P.knock,x=P.x/CFG.radiusX,z=P.z/CFG.radiusZ,dx=sin(yaw)/CFG.radiusX,dz=cos(yaw)/CFG.radiusZ;
 const a=dx*dx+dz*dz,b=x*dx+z*dz,c=x*x+z*z-1;
 const room=max(0,(-b+sqrt(max(0,b*b-a*c)))/a),turn=toward(P,B)-young.yaw;
 P.spill={yaw,from:young.yaw,twist:Math.atan2(sin(turn),cos(turn)),range:min(room,rush?1.83+max(0,1.46-dist(P,B)):2.32),at:0,bounces:0,step:false,previous:spillSnapshot()};
 pAct('spill',spillTime)
}
function slideSpill(){
 const r=P.spill,k=track(spillTravel,P.time)[0];
 if(k>r.at){walk(P,r.yaw,(k-r.at)*r.range);r.at=k}
 P.yaw=r.from+easeIn(P.time,0,.37)*r.twist;
 if(!r.bounces&&P.time>=spillImpact){
  r.bounces=1;
  for(let side of [-.43,.43])burst(P.x+side*cos(r.yaw),.08,P.z-side*sin(r.yaw),dust,reduced?2:7,.9,'dust');
  tone(98,44,.153,.168,'triangle');hiss(837,107,.142,.163);
  if(!reduced)shake=max(shake,.045)
 }
 if(r.bounces===1&&P.time>=.486){
  r.bounces=2;burst(P.x,.046,P.z,dust,reduced?1:4,.49,'dust');tone(139,75,.086,.064,'triangle')
 }
 if(!r.step&&P.time>=1.058){
  r.step=true;burst(P.x+.16*cos(P.yaw),.04,P.z-.16*sin(P.yaw),dust,2,.32,'dust');hiss(438,176,.107,.053)
 }
}
// Time, pivot height, fall pitch, bank, spine curl, twist, shift X / Z,
// scarf compression, head nod. The lifted knees linger after the pack lands.
// This track begins during hit stop; simulation time resumes after .095 s.
const spillBelt=[
 [0,.94,0,0,.06,-.07,0,0,0,-.14],
 [.087,.805,-.31,-.118,-.09,.194,.047,-.052,.18,-.23],
 [.16,1.06,-.709,-.207,.031,.262,.058,-.02,.44,-.081],
 [.239,1.091,-1.228,-.301,.206,.198,.07,.018,.71,.003],
 [.324,.891,-1.562,-.305,.291,.138,.057,.023,.88,.158],
 [.407,.48,-1.804,-.159,.237,.042,.027,.014,1,.241],
 [.476,.677,-1.582,-.093,.127,-.012,.014,.019,.883,.132],
 [.581,.493,-1.637,-.112,.139,-.046,.009,.008,1,.057],
 [.675,.525,-1.587,-.1,.131,-.039,.003,.01,.93,.011],
 [.806,.519,-1.601,-.119,.118,-.057,.005,.009,.929,.024],
 [.886,.499,-1.527,-.138,.227,-.179,.04,.012,.872,.295],
 [.99,.488,-1.114,-.19,.423,-.289,.093,.045,.726,.241],
 [1.094,.511,-.669,-.202,.607,-.311,.104,.066,.515,.06],
 [1.176,.604,-.164,-.149,.798,-.182,.057,.122,.325,-.296],
 [1.262,.712,.013,-.07,.679,.039,.009,.104,.144,-.502],
 [1.387,.958,.019,.013,.085,-.097,-.021,.009,.018,-.169],
 [1.445,.94,0,0,.06,-.07,0,0,0,-.142]
];
// Time, ankle heights / forward reach (screen-independent hero space) and
// toe angle, left then right. One heel folds back while the other plants.
const spillBoots=[
 [0,.127,-.057,0,.127,.057,0],
 [.087,.13,.008,-.16,.127,.15,-.206],
 [.16,.388,.349,-.357,.233,.368,-.352],
 [.239,.842,.623,-.815,.593,.625,-.558],
 [.324,.927,.748,-1.359,.783,.805,-.961],
 [.407,.638,.814,-1.493,.461,.843,-.95],
 [.476,.449,.81,-1.302,.231,.807,-.766],
 [.581,.174,.782,-1.052,.151,.831,-.529],
 [.675,.178,.793,-1.099,.166,.829,-.633],
 [.81,.171,.79,-1.084,.154,.828,-.576],
 [.913,.17,.713,-.726,.144,.561,-.195],
 [1.016,.14,.605,-.218,.129,.369,-.035],
 [1.095,.129,.497,-.021,.158,.103,.132],
 [1.175,.127,.359,0,.212,-.263,.304],
 [1.253,.127,.242,0,.188,-.304,.271],
 [1.382,.152,-.012,.123,.139,.025,.076],
 [1.445,.127,-.057,0,.127,.057,0]
];
// Time, shield hand x/y/z + yaw/tilt; support hand x/y/z + carried prop yaw/tilt.
// Contact is made through the right glove. The other arm loosens a beat later.
const spillArms=[
 [0,-.436,.842,.365,-.61,.067,.44,.85,.345,.15,-.38],
 [.087,-.37,.861,.395,-.53,-.083,.515,.92,.218,.79,-.426],
 [.16,-.493,1.215,.438,-.813,-.217,.638,1.151,.296,1.014,-.067],
 [.239,-.599,1.411,.249,-1.015,-.498,.679,1.30,.099,1.183,.038],
 [.324,-.671,1.186,.067,-1.154,-.736,.734,.983,-.03,1.39,.013],
 [.407,-.708,.695,-.105,-1.09,-1.065,.835,.376,-.129,1.824,-.047],
 [.476,-.784,.778,-.021,-1.108,-.78,.807,.352,-.074,1.631,-.138],
 [.581,-.784,.456,-.084,-1.2,-.991,.848,.169,-.17,1.617,-.018],
 [.687,-.747,.533,-.072,-1.181,-.889,.841,.199,-.17,1.64,-.032],
 [.806,-.767,.49,-.111,-1.219,-.957,.835,.171,-.175,1.633,-.028],
 [.887,-.707,.549,.065,-1.03,-.832,.705,.145,-.026,1.625,-.012],
 [.992,-.492,.724,.258,-.777,-.316,.558,.097,.117,1.495,-.007],
 [1.096,-.396,.736,.43,-.474,-.14,.558,.097,.117,1.453,-.012],
 [1.175,-.431,.741,.615,-.377,-.115,.529,.178,.161,1.25,-.06],
 [1.269,-.478,.732,.528,-.346,-.027,.516,.507,.297,.908,-.309],
 [1.395,-.465,.882,.345,-.657,.066,.455,.907,.334,.205,-.405],
 [1.445,-.436,.842,.365,-.61,.067,.44,.85,.345,.15,-.38]
];
function poseSpill(a,dt){
 const r=P.spill,age=P.time+clamp(spillHold-freeze,0,spillHold),end=easeIn(age,1.298,spillTime+spillHold),exit=end?spillSnapshot():null;
 const [cy,spin,bank,lean,twist,x,z,tuck,nod]=track(spillBelt,age),feet=track(spillBoots,age),hands=track(spillArms,age);
 const laid=windowed(age,.095,.371,.899,1.207);
 hRoll.position.set(0,cy,0);hRoll.rotation.set(spin,0,bank,'ZXY');
 hBody.position.set(x,-.27,z);hBody.rotation.set(lean,twist,.17*bank,'YXZ');
 hHead.position.set(0,.812-.09*tuck,.05+.066*tuck);
 hHead.rotation.set(nod,-.58*twist+.13*laid,-.047+.08*laid,'YXZ');
 plume.rotation.x=.132+.649*tuck-.19*windowed(age,.268,.42,.506,.647);
 plume.scale.set(1,1-.715*tuck,1-.367*tuck);
 for(let i=0;i<scarfSeg.length;i++){
  const p=scarfSeg[i];p.position.z=i?-.182*(1-.43*tuck):0;
  p.rotation.x=lerp(p.rotation.x,i?.035:-.076,tuck);
  p.rotation.y=lerp(p.rotation.y,i?.082:1.923,tuck);
  p.rotation.z=.13*sin(t*4.9-.64*i);
  p.scale.z=i===4?1-.395*tuck:1
 }
 const undo=hRoll.quaternion.clone().invert(),undoBody=hBody.quaternion.clone().invert().multiply(undo);
 for(let i=0;i<2;i++){
  const s=i?1:-1,l=legs[i],side=.192+.097*laid+.066*windowed(age,.912,1.141,1.199,1.36);
  const origin=V(x*.82+s*.157,-.281,z*.69),ankle=V(s*side,feet[i*3]-cy,feet[i*3+1]).applyQuaternion(undo);
  const pole=V(s*(.29+.33*laid),.715*laid,1-.64*laid).applyQuaternion(undo);
  const knee=twoJoint(origin,ankle,pole,.311,.311);
  spanBone(l.thigh,origin,knee,.311);spanBone(l.shin,knee,ankle,.327);
  l.foot.position.copy(ankle);l.foot.quaternion.setFromEuler(new T.Euler(feet[i*3+2],s*(.127+.37*laid),s*.21*laid,'YXZ')).premultiply(undo);
  const j=i*5;
  const pos=V(hands[j],hands[j+1]-cy,hands[j+2]).applyQuaternion(undo).sub(hBody.position).applyQuaternion(invT.copy(hBody.quaternion).invert());
  const root=V(s*.278,.44,.029),limb=pos.clone().sub(root);
  if(limb.lengthSq()>.701*.701)pos.copy(root).add(limb.setLength(.701));
  const guide=V(s*(.8+.4*laid),-.93+.99*laid,-.48).applyQuaternion(undoBody);
  armPose(i,pos,guide);
  const orient=i?blade:arms[0].hand;
  orient.quaternion.setFromEuler(new T.Euler(hands[j+4],hands[j+3],i?.129*laid:.065,'YXZ')).premultiply(undoBody)
 }
 if(age<.096)spillMix(r.previous,1-easeIn(age,0,.096));
 if(exit)spillMix(exit,end)
}
function footingSpill(){
 // Ground the metal shell, boots and carried kit without dragging the camera.
 const support=typeof rigSupportY==='function'?rigSupportY():min(lowPoint(helm),lowPoint(shift),lowPoint(shield),lowPoint(blade),...legs.map(l=>lowPoint(l.foot)));
 const hand=arms[1].hand.matrixWorld.elements[13]-.111,y=min(support,hand);
 if(y<.012){hRoll.position.y+=.012-y;hRoll.updateWorldMatrix(false,true)}
}
