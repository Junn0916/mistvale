// The only live-model mutation is an explicitly confirmed draw-index change.
// Geometry, attributes, bones, animation clocks, contacts, inventory and saves stay intact.
(()=>{
 const room=$('needle'),entry=$('needle-open'),stage=$('needle-model'),slotsUI=$('needle-slots'),
   trial=$('needle-preview'),apply=$('needle-apply'),directions=[...room.querySelectorAll('[data-direction]')];
 const moon='<path d="M8 10Q17 5 26 7Q35 9 35 19Q35 33 20 34Q6 34 5 21Q5 14 8 10Z" fill="#eee3c7"/><path d="M9 19Q11 15 14 18T13 22ZM21 12q5-2 6 2t-6 1ZM23 24q-3 5 0 5t4-5Z" fill="#b9a97e"/>';
 const fleece='<path d="M7 6L3 25Q21 35 37 25L33 6Q21 12 7 6Z" fill="#8da0ad"/><path d="M4 21Q1 23 4 29Q6 33 10 30Q12 35 17 32Q22 37 25 32Q28 34 32 30Q39 30 37 23Q36 20 32 22Q28 21 26 25Q22 23 19 26Q16 23 12 25Q11 20 4 21Z" fill="#fff3d8"/>';
 const badge='<path d="M15 8Q20 1 26 8L25 14H15Z" fill="#b1864d"/><circle cx="20" cy="23" r="13" fill="#ae4127"/><path d="M24 15C10 12 9 29 20 30Q28 30 27 23Q17 26 19 20Q20 17 24 15Z" fill="#f4e6bf" stroke="none"/>';
 const scarf='<path d="M17 18L13 34L24 36L26 21Z" fill="#e6c59c"/><path d="M14 33L13 37M17 34L16 38M20 35L19 39M23 35V38M5 10C14 18 26 19 35 10"/><path d="M7 6Q17 2 31 6C37 7 40 22 33 23Q21 26 7 22Q1 20 4 10T7 6Z" fill="#ffe7b7"/><path d="M6 8Q22 17 33 7M5 15Q22 22 32 15"/>';
 const knot='<path d="M6 6L20 15L33 5L35 10L23 20L31 31L23 29L16 36L16 21L5 12Z" fill="#c25321"/><path d="M16 18L20 14L24 18L20 23Z" fill="#ee833d"/>';
 const collar='<path d="M2 14L11 6L20 15L29 6L38 14L34 23L31 21L31 33H9V21L6 23Z" fill="#385367"/><path d="M8 12L20 22L32 12M9 18L20 27L31 18" stroke="#f8e6be"/>';
 const catalog={
  snow:[
   ['月纹贴饰','月纹','斗篷正面的三枚月纹，袖口的月纹保留。',['Cloak.moon.large','Cloak.moon.middle','Cloak.moon.hem'],moon],
   ['下摆绒边','绒边','沿斗篷下摆缝合的一圈绒边，背面也可看到。',['Fleece.hem'],fleece],
   ['朱红胸章','胸章','别在胸前的朱红小徽章，正面可见。',['Badge'],badge]
  ],
  baize:[
   ['米白围巾','围巾','围在颈间的浅色长巾，末端带有流苏。',['Scarf.cowl','Scarf.tail','Scarf.fringe','Scarf.return'],scarf],
   ['橘红领巾','领巾','系在胸前的橘红色短巾，带有两片垂尾。',['Neckerchief'],knot],
   ['海蓝披领','披领','覆在双肩的条纹方领，从背面可以看清领片。',['Sailor.collar','Sailor.bib'],collar]
  ]
 };
 const setIcon='<path d="M16 8C16 3 24 3 24 8C24 13 20 10 20 16M20 16L4 25Q2 29 7 29H33Q38 29 36 25Z" stroke-width="2.45"/><path d="M15 23H25" stroke="#a54923"/>';
 // In the default rear camera hem and wrap are readable before a traveler turns.
 const roster=new Map();
 function prepare(kit,items){
  const coat=kit.parts.coat.children[0],geo=coat.geometry,total=geo.attributes.position.count,ranges=coat.userData.sections;
  if(total>=65535||geo.index||total%3||!ranges||ranges[0][0]!==0)throw Error('incompatible garment');
  const byTag=new Map(),bits=new Uint8Array(total/3);
  for(let i=0;i<ranges.length;i++){
   const [first,label]=ranges[i],end=ranges[i+1]?.[0]??total/3;
   if(first>=end||end>total/3||byTag.has(label))throw Error('invalid garment range');
   byTag.set(label,[first,end]);
  }
  items.forEach((item,i)=>item[3].forEach(label=>{
   const span=byTag.get(label);if(!span)throw Error('missing garment layer');
   for(let j=span[0];j<span[1];j++){
    if(bits[j])throw Error('layer overlap');bits[j]=1<<i
   }
  }));
  // Capture rest positions *before* the host deforms the sleeves/boots on frame 1.
  // Never sample live joint poses, mutate material uniforms, or allocate a WebGL context.
  const pieces=[];
  for(const key of Object.keys(kit.parts)){
   if(!/^(head|coat|(?:upper|fore|hand|thigh|shin|boot)[LR])$/.test(key))continue;
   const m=kit.parts[key].children[0],attrs=m.geometry.attributes;
   if(m.geometry.index||attrs.position.count%3)throw Error('unexpected pose mesh');
   const base=kit.trim.find(t=>t.m===m)?.base||attrs.position.array.slice();
   pieces.push({key,base,color:attrs.color,material:m.material.color,coat:key==='coat'})
  }
  const order=kit.id==='snow'?[1,0,2]:[0,1,2];
  const rows=order.map(i=>({label:items[i][0],short:items[i][1],hint:items[i][2],symbol:items[i][4],bit:1<<i}));
  rows.push({label:'整套搭配',short:'整套',symbol:setIcon,bit:0});
  return {kit,items:rows,bits,geo,total,pieces,hidden:0,index:new Map([[0,null]])}
 }
 for(const [role,data] of Object.entries(catalog)){
  const kit=wardrobe.get(role);if(kit)roster.set(role,prepare(kit,data))
 }
 function buildIndex(r,mask){
  if(r.index.has(mask))return r.index.get(mask);
  let n=0;for(const bit of r.bits)if(!(mask&bit))n+=3;
  const indices=new Uint16Array(n);
  for(let i=0,k=0;i<r.total;i+=3)if(!(r.bits[i/3]&mask)){
   indices[k++]=i;indices[k++]=i+1;indices[k++]=i+2
  }
  const attr=new T.BufferAttribute(indices,1);
  r.index.set(mask,attr);
  return attr
 }
 // Neutral transforms are the authors' actual joint offsets. No pose changes to the game hero.
 function anchor(id,key){
  const s=key.endsWith('R')?1:-1,part=key.slice(0,-1);
  if(key==='coat')return [0,.67,0,0];
  if(key==='head')return [0,1.482,.05,0];
  if(id==='snow'){
   if(['upper','fore','hand'].includes(part))return [0,.67,0,0];
   return [s*65*snowProfile.studio.S,({thigh:.765,shin:.454,boot:.127})[part],0,0]
  }
  const U=1.9/944,Y=y=>.014+(976-y)*U;
  return ({
   upper:[s*75*U,Y(348),-2*U,s*Math.atan2(59,116)],
   fore:[s*134*U,Y(464),-2*U,s*Math.atan2(56,123)],
   hand:[s*190*U,Y(587),-2*U,s*Math.atan2(56,123)],
   thigh:[s*44*U,.659,0,0],shin:[s*46.5*U,Y(792),0,0],boot:[s*48*U,.127,0,0]
  })[part]
 }
 function studio(r){
  if(r.studio)return r.studio;
  const pieces=[];
  for(const p of r.pieces){
   const [x,y,z,rot]=anchor(r.kit.id,p.key),c=Math.cos(rot),s=Math.sin(rot),v=p.base,pos=new Float32Array(v.length);
   for(let j=0;j<v.length;j+=3){
    pos[j]=x+c*v[j]-s*v[j+1];pos[j+1]=y+s*v[j]+c*v[j+1];pos[j+2]=z+v[j+2]
   }
   pieces.push({...p,pos})
  }
  r.studio=pieces;
  return pieces
 }
 const lut=Uint8Array.from({length:4097},(_,i)=>255*(i<13?i*12.92/4096:1.055*Math.pow(i/4096,1/2.4)-.055)+.5);
 function project(canvas,r,mask,yaw){
  const ctx=canvas.getContext('2d'),W=canvas.width,H=canvas.height,sc=Math.min(W/1.40,H/2.06),
    c=Math.cos(yaw),s=Math.sin(yaw),image=ctx.createImageData(W,H),pix=image.data,
    depth=new Float32Array(W*H).fill(-10),xc=W*.5,yc=H*.49;
  const floor=yc+.949*sc;
  // Contact shadow lives in the preview bitmap only.
  for(let y=Math.max(0,Math.floor(floor-sc*.060));y<Math.min(H,floor+sc*.060);y++){
   const v=(y-floor)/(.060*sc);
   for(let x=Math.max(0,Math.floor(xc-sc*.44));x<Math.min(W,xc+sc*.44);x++){
    const u=(x-xc)/(.44*sc),d=Math.max(0,1-u*u-v*v),at=(y*W+x)*4;
    pix[at]=76;pix[at+1]=60;pix[at+2]=38;pix[at+3]=Math.round(77*d*d)
   }
  }
  for(const {pos:v,color:cl,material,coat} of studio(r)){
   for(let j=0;j<v.length;j+=9){
    if(coat&&(mask&r.bits[j/9]))continue;
    const ax0=v[j],az0=v[j+2],bx0=v[j+3],bz0=v[j+5],cx0=v[j+6],cz0=v[j+8];
    const ax=xc+sc*(c*ax0-s*az0),ay=yc+sc*(.96-v[j+1]),az=sc*(s*ax0+c*az0),
          bx=xc+sc*(c*bx0-s*bz0),by=yc+sc*(.96-v[j+4]),bz=sc*(s*bx0+c*bz0),
          cx=xc+sc*(c*cx0-s*cz0),cy=yc+sc*(.96-v[j+7]),cz=sc*(s*cx0+c*cz0);
    const ux=bx-ax,uy=by-ay,uz=bz-az,vx=cx-ax,vy=cy-ay,vz=cz-az,area=ux*vy-vx*uy;
    if(Math.abs(area)<.001)continue;
    const l=Math.max(0,Math.ceil(Math.min(ax,bx,cx)-.5)),rt=Math.min(W-1,Math.floor(Math.max(ax,bx,cx)-.5)),
          t0=Math.max(0,Math.ceil(Math.min(ay,by,cy)-.5)),b0=Math.min(H-1,Math.floor(Math.max(ay,by,cy)-.5));
    if(l>rt||t0>b0)continue;
    const nx=uz*vy-uy*vz,ny=uz*vx-ux*vz,nz=-area;
    const light=.785+.455*Math.max(0,Math.sign(nz)*(-.45*nx+.68*ny+.59*nz)/Math.sqrt(nx*nx+ny*ny+nz*nz));
    const k=j/3,amp=4096*light,R=lut[Math.min(4096,Math.floor((cl?cl.getX(k):material.r)*amp*1.024))],
       G=lut[Math.min(4096,Math.floor((cl?cl.getY(k):material.g)*amp))],B0=lut[Math.min(4096,Math.floor((cl?cl.getZ(k):material.b)*amp*.972))];
    const iA=1/area,du=vy*iA,dv=-uy*iA;
    for(let y=t0;y<=b0;y++){
     const sy=y+.5-ay,sx=l+.5-ax;
     let u=(sx*vy-sy*vx)*iA,v=(ux*sy-uy*sx)*iA;
     for(let x=l,at=y*W+l;x<=rt;x++,at++,u+=du,v+=dv){
      if(u<-.000001||v<-.000001||u+v>1.000001)continue;
      const z0=az+u*uz+v*vz;if(z0<depth[at])continue;
      depth[at]=z0;const q=at*4;pix[q]=R;pix[q+1]=G;pix[q+2]=B0;pix[q+3]=255
     }
    }
   }
  }
  ctx.putImageData(image,0,0)
 }
 let active=null,sel=0,angle=0,trying=false,canvas=null,buttons=[],paintKey='',origin=null,observer=null;
 const pointing=new Map();
 const allowed=()=>!glLost&&!waypack.open&&['intro','pause','win','lost'].includes(mode)&&!$('screen').hidden;
 function target(r){
  const bit=r.items[sel].bit;
  return bit ? r.hidden^bit : r.hidden===0?7:0
 }
 function faceItem(){
  const bit=active.items[sel].bit;
  // Do not let a rear-facing view make a pin or a necktie seem inoperative.
  if(active.kit.id==='snow'){
   if(bit===1||bit===4)angle=0
  }else if(bit===2||angle===2&&bit===1)angle=0;
  else if(bit===4)angle=2;
  if(!bit)angle=0
 }
 function paint(){
  if(!active||!canvas||!room.open)return;
  const w=stage.clientWidth,h=stage.clientHeight;if(w<8||h<8)return;
  const scale=Math.min(2,980/h,1060/w),W=Math.round(scale*w),H=Math.round(scale*h);
  const visible=trying?target(active):active.hidden,id=[active.kit.id,W,H,visible,angle].join(':');
  const label=active.kit.name+'的'+['正面','侧面','背面'][angle]+'，'+(trying?'试穿预览':'当前穿着');
  stage.setAttribute('aria-label',label);
  if(id===paintKey)return;
  if(canvas.width!==W)canvas.width=W;
  if(canvas.height!==H)canvas.height=H;
  project(canvas,active,visible,[0,Math.PI*.5,Math.PI][angle]);
  paintKey=id
 }
 function sync(){
  if(!active)return;
  const item=active.items[sel],set=item.bit===0,on=!(active.hidden&item.bit);
  const action=set?(active.hidden?'原装':'轻装'):on?'取下':'穿上';
  const status=set?(active.hidden===7?'轻装':active.hidden===0?'原装':'已调整'):on?'已穿戴':'未穿戴';
  room.toggleAttribute('data-trying',trying);
  $('needle-tag').textContent=trying?'试穿':'实装';
  $('needle-item').textContent=item.label;
  $('needle-state').textContent=trying?'预览'+action:status;
  $('needle-description').textContent=set?((active.hidden?'恢复原装，补齐':'换成轻装，取下')+active.items.slice(0,3).map(it=>it.short).join('、')+'。'):item.hint;
  trial.textContent=trying?'撤回预览':'预览'+action;
  apply.disabled=!trying;
  apply.textContent=trying?'确认'+action:'应用';
  for(let i=0;i<buttons.length;i++){
   const row=active.items[i],yes=row.bit?!(active.hidden&row.bit):active.hidden===0,b=buttons[i];
   b.tabIndex=i===sel?0:-1;
   b.lastElementChild.hidden=!yes;
   b.setAttribute('aria-pressed',String(i===sel));
   b.setAttribute('aria-label',row.label+(row.bit?(yes?'，已穿戴':'，未穿戴'):active.hidden===0?'，原装':active.hidden===7?'，轻装':'，已调整'));
  }
  for(let i=0;i<directions.length;i++)directions[i].setAttribute('aria-pressed',String(angle===i));
  paint()
 }
 function focus(el){el?.focus({preventScroll:true})}
 function choose(i,focusIt=false){
  if(!active||!buttons[i])return;
  if(i!==sel){sel=i;trying=false;faceItem();sync()}
  if(focusIt)focus(buttons[sel])
 }
 function quit(){
  if(!active)return;
  const el=origin;
  active=null;trying=false;pointing.clear();paintKey='';origin=null;
  observer?.disconnect();observer=null;
  if(room.open)room.close();
  stage.replaceChildren();canvas=null;
  slotsUI.replaceChildren();buttons=[];
  room.removeAttribute('data-trying');apply.disabled=true;
  if(allowed())focus(el?.isConnected&&el!==document.body&&el.getClientRects().length?el:entry);
 }
 function open(){
  if(active||!allowed())return;
  const record=roster.get(worn.id);
  if(!record||record.kit!==worn||record.geo.index!==record.index.get(record.hidden))return;
  origin=document.activeElement;active=record;
  trying=false;sel=0;angle=0;pointing.clear();paintKey='';
  $('needle-role').textContent=worn.name;
  buttons=active.items.map((item,i)=>{
   const b=document.createElement('button');b.id='needle-slot'+i;b.type='button';
   b.innerHTML='<svg viewBox="0 0 40 40" aria-hidden="true">'+item.symbol+'</svg><span>'+item.short+'</span><i aria-hidden="true"></i>';
   b.onclick=()=>choose(i);b.onfocus=()=>choose(i);
   slotsUI.append(b);return b
  });
  canvas=document.createElement('canvas');canvas.setAttribute('aria-hidden','true');stage.append(canvas);
  room.showModal();sync();focus(buttons[0]);
  if(window.ResizeObserver){observer=new ResizeObserver(paint);observer.observe(stage)}
 }
 function commit(){
  if(!active||!trying||!room.open)return;
  const r=active;
  if(!allowed()||worn!==r.kit||r.geo.index!==r.index.get(r.hidden)){quit();return}
  const next=target(r),attr=buildIndex(r,next);
  // No state persists beyond this document or moves between travelers.
  r.geo.setIndex(attr);r.hidden=next;trying=false;
  sync();
  const badge=picker.querySelector('[data-key="'+r.kit.id+'"] canvas');
  if(badge)showBadge(badge,r.kit);
  if(!glLost)renderWhenReady();
  focus(trial)
 }
 entry.onclick=open;$('needle-close').onclick=quit;
 room.addEventListener('cancel',ev=>{ev.preventDefault();quit()});
 room.addEventListener('close',()=>{if(!room.open)quit()});
 directions.forEach((b,i)=>b.onclick=()=>{if(active&&i!==angle){angle=i;sync()}});
 trial.onclick=()=>{if(!active)return;trying=!trying;if(trying)faceItem();sync()};
 apply.onclick=commit;
 // Mark a contact with the exact garment and proposed action it started on.
 // Two fingers, a lost pointer or a stale release can never confirm another garment.
 function signature(button){return [button?.id,active?.kit.id,active?.hidden,sel,trying].join('|')}
 room.addEventListener('pointerdown',e=>{
  const b=e.target.closest('button');
  if(e.button!==0||!b||b.disabled)return;
  if(pointing.size>16)pointing.clear();
  pointing.set(e.pointerId,{b,tag:signature(b)})
 },true);
 room.addEventListener('pointercancel',e=>pointing.delete(e.pointerId),true);
 room.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b||!active)return;
  if(e.detail===0)return;
  let obj=pointing.get(e.pointerId);
  if(!obj&&!(e.pointerId>0))obj=[...pointing.values()].find(o=>o.b===b);
  pointing.delete(e.pointerId);
  if(!obj||obj.b!==b||(b===apply||b===trial)&&obj.tag!==signature(b)){
   e.preventDefault();e.stopImmediatePropagation()
  }
 },true);
 addEventListener('blur',()=>pointing.clear());
 addEventListener('resize',paint);
 addEventListener('keydown',e=>{
  if(e.ctrlKey||e.altKey||e.metaKey){if(room.open)e.stopImmediatePropagation();return}
  const k=e.code;
  if(!room.open){
   if(k==='KeyV'&&allowed()){e.stopImmediatePropagation();e.preventDefault();if(!e.repeat)open()}
   return
  }
  e.stopImmediatePropagation();
  if(k==='Tab')return;
  e.preventDefault();
  if(e.repeat)return;
  if(k==='Escape'||k==='KeyV'){quit();return}
  if(!active)return;
  if(k==='Enter'||k==='Space'||k==='NumpadEnter'){
   const b=document.activeElement.closest('button');if(b&&room.contains(b)&&!b.disabled)b.click();
   return
  }
  if(/^Arrow(Left|Right|Up|Down)$/.test(k)){
   const by=k==='ArrowLeft'||k==='ArrowUp'?-1:1;
   if(directions.includes(document.activeElement)){
    angle=(angle+by+directions.length)%directions.length;sync();focus(directions[angle]);return
   }
   choose((sel+by+buttons.length)%buttons.length,true);return
  }
  if(/^Digit[1-4]$/.test(k))choose(+k[5]-1,true)
 },true);
 addEventListener('keyup',e=>{if(room.open)e.stopImmediatePropagation()},true);
})();
