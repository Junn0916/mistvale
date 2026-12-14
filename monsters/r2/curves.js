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
