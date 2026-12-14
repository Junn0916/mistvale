let backend,stick=null,keys=new Set(),noted='',prev=performance.now(),changed=0;
const hasTouch=matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>0;
$('guide').textContent=hasTouch?'按住拖动 · 暖灯引退路，红幡标东岸':'方向键或 WASD · 左岸循灯，右岸红幡';
function releaseStick(){stick=null;$('stick').style.display='none'}
function release(){keys.clear();releaseStick()}
function notify(){
 let note=state.paused?'已暂停':state.complete?'抵达东岸 · 可继续折返':'';
 if(note!==noted){$('note').textContent=note;$('note').classList.toggle('on',!!note);noted=note}
 $('hint').classList.toggle('gone',state.begun||state.paused);
 $('mark').textContent=state.begun?'听雨汀':'风铃岬';
 $('pause').setAttribute('aria-pressed',String(state.paused));$('pause').setAttribute('aria-label',state.paused?'继续':'暂停');
 $('pause').classList.toggle('paused',state.paused)
}
function pause(flag){
 if(flag===state.paused)return;
 release();state.paused=flag;notify();prev=performance.now();changed=2
}
function reset(){
 release();resetState();notify();prev=performance.now();changed=3
}
function poseInput(){
 let x=(keys.has('KeyD')||keys.has('ArrowRight')?1:0)-(keys.has('KeyA')||keys.has('ArrowLeft')?1:0),z=(keys.has('KeyS')||keys.has('ArrowDown')?1:0)-(keys.has('KeyW')||keys.has('ArrowUp')?1:0);
 if(stick){x=stick.dx;z=stick.dz}
 return [x,z]
}
function displace(e){
 if(!stick||e.pointerId!==stick.id)return;
 let dx=e.clientX-stick.x,dz=e.clientY-stick.y,d=hypot(dx,dz),m=clamp((d-4)/31);
 stick.dx=dx/max(1,d)*m;stick.dz=dz/max(1,d)*m;
 $('thumb').style.transform='translate('+stick.dx*34+'px,'+stick.dz*34+'px)'
}
stage.addEventListener('pointerdown',e=>{
 if(stick||state.paused||e.button!==0)return;
 e.preventDefault();stage.setPointerCapture(e.pointerId);
 stick={id:e.pointerId,x:e.clientX,y:e.clientY,dx:0,dz:0};
 Object.assign($('stick').style,{left:e.clientX+'px',top:e.clientY+'px',display:'block'});displace(e)
});
stage.addEventListener('pointermove',displace);
for(let ev of ['pointercancel','pointerup','lostpointercapture'])stage.addEventListener(ev,e=>{
 if(stick&&e.pointerId===stick.id)releaseStick()
});
window.addEventListener('keydown',e=>{
 if(e.metaKey||e.ctrlKey||e.altKey)return;
 if(e.code==='Space'&&e.target.nodeName==='BUTTON')return;
 if(e.code==='Space'||e.code==='Escape'){e.preventDefault();if(!e.repeat)pause(!state.paused);return}
 if(e.code==='KeyR'){if(!e.repeat)reset();return}
 if(!/^(Arrow(Up|Down|Left|Right)|Key[WASD])$/.test(e.code))return;
 e.preventDefault();if(!state.paused)keys.add(e.code)
});
window.addEventListener('keyup',e=>keys.delete(e.code));
$('pause').addEventListener('click',()=>{pause(!state.paused);$('pause').blur()});
$('reset').addEventListener('click',()=>{reset();$('reset').blur()});
window.addEventListener('blur',()=>{release();if(state.begun)pause(true)});
document.addEventListener('visibilitychange',()=>{if(document.hidden){release();if(state.begun)pause(true)}prev=performance.now()});
function fit(){
 W=max(16,stage.clientWidth);H=max(16,stage.clientHeight);DPR=min(devicePixelRatio||1,1.8,sqrt(1700000/(W*H)));
 framing();if(Number.isFinite(state.cx))aim();backend?.resize();changed=3;
 // A rotation invalidates finger coordinates, not the held key. Focus loss still clears both.
 releaseStick()
}
function start(software,reason){
 if(backend)backend.dispose();
 let c=document.createElement('canvas');c.setAttribute('aria-hidden','true');
 if(software){stage.dataset.ford='illustrated';backend=createCPU(c);backend.cause=reason||'no-gl'}
 else{
   try{
    const opts={alpha:false,antialias:true,powerPreference:'high-performance'};
    if(!c.getContext('webgl2',opts)&&!c.getContext('webgl',opts))return start(true,'no-gl');
    backend=createGL(c);backend.resize();backend.draw();
    c.addEventListener('webglcontextlost',e=>{e.preventDefault();if(backend.view!==c)return;pause(true);start(true,'context-loss');backend.draw()})
   }catch(e){console.warn('Rainford WebGL:',e.message);return start(true,e.message)}
 }
 stage.replaceChildren(c);stage.dataset.path=backend.kind;backend.resize();backend.draw();changed=2
}
window.addEventListener('resize',fit);
function beat(now){
 let dt=(now-prev)*.001;
 const soft=backend.kind==='cpu';
 const idle=!stick&&!keys.size&&state.move<.0001&&hypot(state.x-state.cx,state.z-state.cz)<.0001;
 const cap=soft?1/30:idle?.05:1/60;
 if(document.hidden||((state.paused||(idle&&reduce))&&!changed)){prev=now}
 else if(dt>=cap-.0008||changed){
  const [x,z]=poseInput(),begun=state.begun,complete=state.complete;
  dt=clamp(dt,0,.094);
  const n=max(1,Math.ceil(dt*60));
  for(let j=0;j<n;j++)frame(dt/n,x,z);
  if(state.begun!==begun||state.complete!==complete)notify();
  prev=now;
  backend.draw();if(changed)changed--
 }
 requestAnimationFrame(beat)
}
fit();reset();start(false);Promise.resolve(backend.loaded).then(()=>$('waiting').classList.add('ready')).catch(e=>{console.warn('Rainford GLB:',e.message);start(true,'art-unavailable');$('waiting').classList.add('ready')});prev=performance.now();requestAnimationFrame(beat);
