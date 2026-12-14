// Moon Actions. Plain JavaScript, world units, seconds, radians. No DOM, audio, physics or mesh handles.
// Bracken V6 interpolation, tracks and matching hock curves are bundled once, not duplicated in gameplay.
const SnowMonsterMotion=(()=>{
 const {min,max,sin,cos,PI}=Math,clamp=(x,a=0,b=1)=>min(b,max(a,x));
function track(keys,t){
 let i=1;while(i<keys.length-1&&keys[i][0]<t)i++;
 let a=keys[i-1],b=keys[i],p=keys[max(i-2,0)],n=keys[min(i+1,keys.length-1)],h=b[0]-a[0],u=clamp((t-a[0])/h),o=[];
 for(let j=1;j<a.length;j++){
  // C1 cubic interpolation with zero tangent at direction changes, no overshoot.
  let d=b[j]-a[j],m=(a[j]-p[j])*d<=0?0:(b[j]-p[j])*h/(b[0]-p[0]),k=(n[j]-b[j])*d<=0?0:(n[j]-a[j])*h/(n[0]-a[0]);
  o.push(a[j]+(u*u*(3-2*u))*d+u*(1-u)*((1-u)*m-u*k))
 }
 return o
}

const stoneRest=[0,1.87,.039,0,0,0,1.415,.69,.76,1.415,.69,.76];
const fates={
 slam:{
  wind:[stoneRest,
   [.16,1.616,.29,-.071,-.107,.124,1.3,.57,.916,1.423,.54,.86],
   [.41,1.84,.073,.497,-.167,-.116,1.935,1.451,-.72,1.262,.54,1.042],
   [.707,2.089,-.259,.673,-.224,-.234,1.436,3.69,-.69,1.108,.671,1.139],
   [.908,2.145,-.218,.573,-.148,-.153,1.12,4.151,.385,1.313,.817,1.146],
   [1,2.035,-.115,.412,-.045,.028,1.077,4.118,.987,1.488,.967,.887]],
  drop:[[0,2.035,-.115,.412,-.045,.028,1.077,4.118,.987,1.488,.967,.887],
   [.34,1.945,.072,.28,.019,.186,.966,3.492,1.982,1.609,.954,.701],
   [.74,1.61,.293,-.213,.221,.44,.431,1.607,2.452,1.677,.814,.448],
   [1,1.436,.52,-.377,.27,.503,.174,.561,2.361,1.572,.61,.543]],
  rest:[[0,1.436,.52,-.377,.27,.503,.174,.561,2.361,1.572,.61,.543],
   [.058,1.27,.621,-.404,.32,.527,.156,.518,2.368,1.512,.531,.691],
   [.145,1.46,.493,-.332,.283,.505,.182,.556,2.342,1.523,.572,.73],
   [.335,1.39,.55,-.371,.205,.439,.236,.541,2.286,1.538,.545,.785],
   [.545,1.458,.456,-.235,.121,.301,.663,.535,1.916,1.392,.54,.85],
   [.773,1.756,.197,.142,-.074,-.015,1.561,.811,.628,1.334,.58,.85],
   [.901,1.963,-.027,.063,-.043,-.063,1.497,.831,.571,1.391,.751,.71],
   [1,...stoneRest.slice(1)]]
 },
 quake:{
  wind:[stoneRest,
   [.23,1.326,.477,0,0,.23,1.252,.521,1.247,1.252,.521,1.247],
   [.42,1.51,.229,0,0,.13,2.29,1.26,.457,2.29,1.26,.457],
   [.67,1.971,-.182,0,0,-.114,2.53,3.252,-.141,2.53,3.252,-.141],
   [.876,2.152,-.28,0,0,-.152,1.61,4.21,.29,1.61,4.21,.29],
   [1,2.167,-.171,0,0,.027,1.22,4.316,.949,1.22,4.316,.949]],
  drop:[[0,2.167,-.171,0,0,.027,1.22,4.316,.949,1.22,4.316,.949],
   [.498,1.83,.25,0,0,.297,1.29,2.823,2.116,1.29,2.823,2.116],
   [1,1.203,.553,0,0,.281,1.21,.545,1.573,1.21,.545,1.573]],
  rest:[[0,1.203,.553,0,0,.281,1.21,.545,1.573,1.21,.545,1.573],
   [.057,1.115,.649,0,0,.308,1.215,.519,1.56,1.215,.519,1.56],
   [.156,1.34,.499,0,0,.281,1.221,.543,1.546,1.221,.543,1.546],
   [.411,1.273,.54,0,0,.265,1.22,.561,1.508,1.22,.561,1.508],
   [.624,1.51,.359,.021,0,.161,1.568,.624,1.14,1.547,.589,1.124],
   [.865,1.96,-.016,.018,0,-.067,1.517,.892,.758,1.491,.847,.791],
   [1,...stoneRest.slice(1)]]
 },
 rush:{
  // Long planted start, a single horizon-crossing leap, then a delayed push-up.
  // Endpoint keys are shared across stages to keep the knuckles continuous.
  wind:[stoneRest,
   [.115,1.755,.154,-.052,-.066,.02,1.47,.638,.895,1.452,.593,.932],
   [.239,1.448,.383,-.061,-.078,.084,1.501,.607,1.196,1.543,.588,1.126],
   [.414,1.264,.56,-.018,-.03,.015,1.516,.59,1.283,1.542,.582,1.18],
   [.71,1.231,.585,.049,.04,-.19,1.516,.59,1.283,1.542,.582,1.18],
   [.853,1.164,.644,.087,.066,-.263,1.516,.59,1.283,1.542,.582,1.18],
   [.937,1.296,.511,.126,.083,-.149,1.516,.59,1.283,1.542,.582,1.18],
   [1,1.605,.329,.132,.066,.045,1.516,.59,1.283,1.542,.582,1.18]],
  drop:[[0,1.605,.329,.132,.066,.045,1.516,.59,1.283,1.542,.582,1.18],
   [.11,2.104,.242,.13,.049,.115,1.658,1.088,1.229,1.662,1.036,1.077],
   [.29,2.66,.278,.089,.008,.136,1.975,2.15,.977,1.931,1.975,.868],
   [.478,2.872,.408,.006,-.039,.188,2.158,2.667,1.014,2.129,2.538,1.178],
   [.631,2.746,.58,-.087,-.072,.229,1.922,2.541,1.614,2.038,2.334,1.588],
   [.821,2.257,.693,-.122,-.077,.233,1.584,1.832,1.884,1.732,1.921,1.673],
   [.949,1.691,.724,-.101,-.047,.206,1.365,.895,1.803,1.491,1.047,1.612],
   [1,1.428,.751,-.076,-.026,.167,1.34,.607,1.766,1.454,.703,1.602]],
  rest:[[0,1.428,.751,-.076,-.026,.167,1.34,.607,1.766,1.454,.703,1.602],
   [.019,1.191,.84,-.075,-.009,.259,1.34,.607,1.766,1.454,.601,1.602],
   [.054,1.027,.892,-.041,.004,.397,1.34,.607,1.766,1.454,.601,1.602],
   [.104,1.131,.836,.015,.021,.363,1.34,.607,1.766,1.454,.601,1.602],
   [.203,1.066,.889,.039,.045,.336,1.34,.607,1.766,1.454,.601,1.602],
   [.387,1.095,.879,.032,.051,.333,1.34,.607,1.766,1.454,.601,1.602],
   [.567,1.063,.892,.017,.036,.346,1.34,.607,1.766,1.454,.601,1.602],
   [.625,1.085,.849,-.013,-.009,.296,1.34,.607,1.766,1.454,.601,1.602],
   [.702,1.396,.587,-.06,-.071,.173,1.34,.607,1.766,1.454,.601,1.602],
   [.788,1.56,.319,-.093,-.091,.014,1.34,.607,1.766,1.454,.601,1.602],
   [.858,1.677,.305,-.031,-.041,-.027,1.361,.639,1.633,1.436,.617,1.512],
   [.947,1.906,.065,.047,.023,-.037,1.415,.834,.924,1.381,.783,.95],
   [1,...stoneRest.slice(1)]]
 }
};
// These independent tracks are relative to the ground, not to the chest.
// Rear ankle lift, heel angle, fore-aft position, lateral splay, hip height, trailing root offset.
const hockRest=[0,0,0,0,0,1.506,0],hockTakeoff=[1,.036,.051,-.26,.17,1.104,-.174],hockTouch=[1,1.022,.713,-1.302,.213,1.514,-.284];
const rushHocks={
 wind:[hockRest,[.3,0,0,-.204,.13,1.203,-.076],[.68,0,0,-.26,.17,.947,-.132],[.894,0,0,-.26,.17,.912,-.166],hockTakeoff],
 drop:[[0,...hockTakeoff.slice(1)],[.085,.14,.224,-.59,.178,1.46,-.216],[.247,.809,.661,-1.015,.296,2.109,-.345],[.495,1.791,.825,-1.361,.334,2.633,-.421],[.704,2.062,.881,-1.507,.272,2.538,-.429],[.90,1.627,.865,-1.459,.251,1.986,-.337],hockTouch],
 rest:[[0,...hockTouch.slice(1)],[.026,.631,.655,-1.343,.215,1.326,-.317],[.061,.089,.17,-1.423,.225,.833,-.324],[.077,0,.011,-1.448,.241,.704,-.362],[.117,.053,.056,-1.465,.248,.767,-.37],[.18,0,0,-1.456,.242,.723,-.38],[.649,0,0,-1.456,.242,.724,-.38],[.738,0,0,-1.456,.242,.815,-.365],[.799,.077,.101,-1.303,.236,.975,-.323],[.853,.157,.101,-.773,.197,1.229,-.167],[.926,.022,.043,-.161,.077,1.576,-.031],[1,...hockRest.slice(1)]]
};

const endStumble=[
 [.143,2.017,-.273,.283,-.208,-.31,2.109,2.013,.869,1.998,1.35,.71],
 [.238,1.714,.061,.302,-.296,-.308,2.163,1.22,.196,1.648,.954,.76],
 [.36,1.122,.591,.122,-.348,-.108,1.583,.545,1.068,1.141,.525,1.11],
 [.494,1.191,.504,-.073,-.224,-.042,1.572,.557,.984,1.168,.541,1.095],
 [.724,1.133,.541,-.071,-.268,-.019,1.542,.538,1.014,1.205,.53,1.058],
 [.914,1.927,-.017,.082,-.075,-.133,1.573,.715,.674,1.362,.596,.834],
 [1,...stoneRest.slice(1)]];
const guardianFall=[
 [.146,1.976,-.386,.245,.189,-.326,1.928,1.724,.223,2.013,1.43,.782],
 [.31,1.548,-.103,-.15,.307,-.247,2.119,1.23,.117,1.68,.827,.671],
 [.459,1.041,.613,-.328,.351,.122,1.249,.548,1.318,1.617,.552,.731],
 [.51,1.18,.499,-.341,.309,.087,1.264,.558,1.213,1.639,.563,.775],
 [.704,.952,.922,-.216,.132,.462,1.413,.533,1.587,1.356,.547,1.369],
 [.785,1.006,.853,-.179,.131,.437,1.471,.546,1.543,1.403,.552,1.37],
 [1,.943,.917,-.19,.132,.445,1.446,.535,1.549,1.409,.544,1.349]];
 // The currently simulated phase and its actual duration are authoritative.
 const anatomy=['hipY','pitch','twist','offsetX','offsetZ','leadX','leadY','leadZ','rearX','rearY','rearZ'];
 const legs=['ankleLift','heelAngle','trail','splay','hipHeight','hipOffset'];
 const lookup={heavy:'slam',sweep:'quake',lunge:'rush',slam:'slam',quake:'quake',rush:'rush'};
 function schedule(move='heavy',{angry=false,result='miss'}={}){
  let id=Object.hasOwn(lookup,move)?lookup[move]:null;if(!id)throw RangeError('Unknown monster action: '+move);
  let hold=({slam:.94,quake:1.17,rush:.68})[id]*(angry?.8:1),drive=id==='rush'?(angry?.603:.72):.108;
  let hit=hold+drive,stunned=result==='parry',recovery=stunned?2.08:id==='rush'?(angry?1.93:2.18):result==='block'?.96:result==='hit'?(angry?.92:1.24):angry?1.02:1.36;
  return {attack:id,anticipation:hold,drive,contact:hit,release:stunned?'stun':'recover',followThrough:recovery*(id==='rush'?.63:.34),recovery,end:hit+recovery};
 }
 const ease=(x,a,b)=>{let p=clamp((x-a)/(b-a));return p*p*(3-2*p)};
 const bump=(u,a,b,c,d)=>ease(u,a,b)*(1-ease(u,c,d));
 function sample(state,opts={}){
  let {attack='slam',phase='watch',time=0,span=1}=state,id=lookup[attack]||'slam',u=clamp(time/max(.001,span)),clip=fates[id];
  const wind=phase==='wind',travel=phase==='lunge',stun=phase==='stun',rest=phase==='recover'||phase==='still',fall=phase==='fall',rush=id==='rush',quake=id==='quake';
  const bank=wind?'wind':travel?'drop':rest?'rest':null;
  let pose=bank?track(clip[bank],u):stun?track([clip.rest[0],...endStumble],u):fall?track(opts.fallKeys||[stoneRest,...guardianFall],u):stoneRest.slice(1);
  const hocks=bank&&rush?track(rushHocks[bank],u):null;
  let coil=wind?bump(u,.015,.26,.34,.69):0,hold=wind?bump(u,.28,.69,.8,1):0;
  let airtime=travel&&rush?sin(PI*u):0,whip=travel&&!rush?sin(PI*u):0;
  let rebound=rest?bump(u,.029,.15,.22,.49):0,recover=rest?bump(u,.36,.7,.81,1):0;
  let rock=stun?sin(3.25*PI*u)*sin(PI*u):0,flop=stun?bump(u,.14,.34,.67,.89):0;
  let pressure=wind?ease(u,.27,.82):travel?1-ease(u,.24,1):0;
  let land=rest||stun?1-ease(time,.01,.12):0;
  // Keep both contact endpoints exactly fixed. Only gesture tracks between them are shaped.
  if(wind){
   pose[0]-=(rush?.07:.113)*coil;pose[1]+=.114*coil-.053*hold;
   pose[2]+=(quake?.028:.176)*hold-(rush?.12:.073)*coil;
   pose[3]-=.086*coil;pose[4]-=.064*coil;
   pose[5]+=(quake?.21:.14)*hold;pose[8]+=(quake?.21:.244)*hold;
   pose[6]+=.09*coil;pose[9]+=.14*hold;pose[10]-=.22*coil
  }
  if(travel){
   pose[2]+=.075*whip;pose[5]+=.092*whip+.229*airtime;pose[8]+=.239*airtime;
   pose[6]+=.185*airtime;pose[9]-=.238*airtime;pose[10]-=.155*airtime;
   pose[1]-=.154*airtime;pose[4]-=.077*airtime
  }
  if(rest){
   pose[2]-=(rush?.031:.124)*rebound;pose[4]+=(rush?.014:.064)*rebound;
   pose[0]-=(rush?.01:.047)*rebound;pose[1]+=.052*rebound-.066*recover;
   pose[8]+=(rush?.032:.171)*recover;pose[9]+=(rush?.038:.159)*recover
  }
  if(stun){pose[2]+=.203*rock;pose[3]+=.12*rock;pose[6]+=.24*max(0,rock);pose[9]+=.24*max(0,-rock)}
  const idle=!bank&&!stun&&!fall;
  let stage=wind?'anticipation':travel?'drive':stun?'stagger':rest?time<.075?'contact':u<(rush?.63:.34)?'follow-through':'recovery':fall?'fall':phase==='approach'?'travel':'idle';
  let pulse=pressure*.88+land*.6+airtime*.27;
  let ornaments={
   erect:.9*pressure-.61*rebound-.48*airtime-.85*flop,
   fan:.635*hold+.79*airtime-.44*rebound+.17*recover-.4*flop,
   swing:.35*coil-.45*hold+.61*airtime-.85*rebound+.28*recover+.52*rock,
   bow:.16*coil-.087*hold-.28*airtime+.27*rebound+.31*flop,
   swell:.12*coil+.11*hold-.09*airtime-.11*rebound-.073*flop,
   pulse,flutter:(idle?1:0)
  };
  return {pose,hocks,stage,u,id,ornaments,weight:clamp(pulse),atContact:time>=0&&time<.075&&(stun||phase==='recover')}
 }
 function at(move,seconds,opt={}){
  if(move==='idle')return sample({phase:'watch',time:seconds%2.8,span:2.8});
  if(move==='stagger')return sample({phase:'stun',attack:opt.attack||'slam',time:seconds,span:2.08});
  let p=schedule(move,opt),w=seconds<p.anticipation,d=seconds<p.contact;
  let phase=w?'wind':d?'lunge':seconds<p.end?p.release:'watch',p0=w?0:d?p.anticipation:seconds<p.end?p.contact:p.end;
  return sample({attack:p.attack,phase,time:max(0,seconds-p0),span:w?p.anticipation:d?p.drive:p.recovery})
 }
 return {anatomy,legs,schedule,sample,at,tracks:{stoneRest,fates,rushHocks,endStumble,guardianFall}};

})();
if(typeof module==='object' && typeof module.exports!=='undefined')module.exports=SnowMonsterMotion;
