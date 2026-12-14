// An illustrated, untextured safety path. A failed context is replaced, never rebound in place.
// The controls, world position, path, stride samples and sightlines are shared with the live version.
function createCPU(canvas){
 const c=canvas.getContext('2d',{alpha:false});
 function resize(){
  const density=min(DPR,1.38,sqrt(1190000/(W*H)));
  canvas.width=round(W*density);canvas.height=round(H*density);
  c.setTransform(canvas.width/W,0,0,canvas.height/H,0,0)
 }
 function poly(fill,...pts){
   c.fillStyle=fill;c.beginPath();c.moveTo(pts[0],pts[1]);
   for(let i=2;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);c.closePath();c.fill()
 }
 function egg(color,x,y,w,h){
  c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,0,0,TAU);c.fill()
 }
 function line(color,d,...xy){
  c.strokeStyle=color;c.lineWidth=d;c.beginPath();c.moveTo(xy[0],xy[1]);
  for(let i=2;i<xy.length;i+=2)c.lineTo(xy[i],xy[i+1]);c.stroke()
 }
 function light(x,y,r){
  const m=c.createRadialGradient(x,y,0,x,y,6*r);m.addColorStop(0,'#ffd17eb0');m.addColorStop(.32,'#ff7d2043');m.addColorStop(1,'#ff7d2000');egg(m,x,y,r*6,r*6);
  egg('#d56832',x,y,r,r);egg('#ffdf87',x,y-r*.1,r*.77,r*.85);
  line('#55312a',r*.28,x-r,y-r*.79,x+r,y-r*.79)
 }
 function pine(r,h,t,near){
  const d=t*.63*r,shade=near?'#151521':'#182c36';
  poly(shade,-1.93*r,0,-.85*r,.81,-r+d*.38,h*.34,d*.68-r*.54,h*.71,d,h,r*.42+d*.76,h*.71,r+d*.26,h*.37,.93*r,.79,1.94*r,0);
  if(near)poly('#1e292b',-.79*r,.41,-r*.67,h*.3,d*.32-.5*r,h*.59,-.56*r,h*.07);
  for(let j=0;j<7;j++){
   const k=j%2?1:-1,m=.216+.092*j+.08*t,a=h*m,w=(1+.23*cos(t*4+j))*k*(3*r+.92);
   const b=d*m*.73;
   poly(shade,b-r*.62,a,b+w*.6,a+.68,b+w,a+1.92,b+w*.73,a+.71,b+w*1.36,a+1.28,b+w*.64,a+.46,b,a-.127);
   if(near)line(shade,.026,b+w*.92,a+1.59,b+w*1.17,a+2.1,b+w*1.21,a+2.53)
  }
 }
 function stone(r,h,t,moss){
   c.scale(r,h);
   egg('#2019218f',0,.09,1.32,.24);
   poly('#1c2731',-1,0,-.943,.64,-.64,1,.24,1-.154*t,.85,.69,1,.1,.67,-.05);
   poly('#223946',-.94,.64,-.57,.9,.49,.74,.69,.49,-.2,.39,-.8,.49);
   poly(moss?'#35524b':'#325067',-.94,.64,-.64,.998,.13,1-.13*t,.81,.73,.38,.61,-.17,.75);
   if(moss){
    poly('#485f4c',-.91,.6,-.61,1,.18,.94,.85,.7,.7,.62,.54,.69,.25,.56,.05,.73,-.08,.62,-.29,.75,-.69,.47,-.72,.69);
    poly('#7e8462',-.64,.92,-.41,.98,.09,.923,-.34,.86);
    line('#181a25',.03,.224,.64,.19,.321,.23,.269,.01,.22)
   }
 }
 function actor(){
   let f=state.step*steps.walk.length,j=floor(f),k=f-j,w=state.move;
   const right=sin(state.angle)>=0?1:-1;
   egg('#08111cbd',0,.021,.52,.103);
   function point(id){
    const a=steps.walk[j][id],b=steps.walk[(j+1)%steps.walk.length][id],d=steps.still[id],
      t=n=>lerp(d[n],lerp(a[n],b[n],k),w);
    return [t(0)*cos(state.angle)+t(2)*sin(state.angle),t(1)]
   }
   for(const [a,b] of [[6,7],[12,13]]){
    const [x,y]=point(a),[fx,fy]=point(b);line('#33262a',.134,x,y,fx,fy);
    egg('#322222',fx+.06*right,fy,.159,.089)
   }
   const [cx,cy]=point(0),[u,v]=point(1);
   poly('#d4c5ad',cx-.43,cy-.389,cx-.14,cy+.53,cx+.2,cy+.53,cx+.41,cy-.39);
   poly('#344562',cx-.42,cy-.322,cx-.14,cy+.53,cx+.21,cy+.53,cx+.41,cy-.31);
   const [hx,hy]=point(right>0?4:10);
   line('#495774',.188,cx,cy+.39,hx,hy);egg('#d39774',hx,hy,.078,.071);
   c.translate(u,v);c.scale(right,1);
   egg('#b7a99b',0,0,.324,.311);egg('#253149',.135,-.013,.235,.228);
   if(cos(state.angle)>-.43){
     egg('#c78568',.195,-.044,.154,.16);egg('#24222c',.277,-.04,.028,.044);
   }
   egg('#d6c8ad',-.213,.186,.157,.143);egg('#6e645e',-.201,.189,.113,.086);
   poly('#dbcfb7',-.19,.172,.289,.229,.413,.14,.207,.105);
   egg('#645653',.247,.199,.057,.059);
   line('#cab599',.091,-.259,-.299,.302,-.276)
 }
 // Project the same hollow, bridge and body. These brush shapes are only an emergency illustration.
 function at(x,y,z,fn,r=1){
   const a=screen(x,y,z),s=a[1]-screen(x,y+1,z)[1];
   if(a[2]>1||a[0]<-r*s||a[0]>W+r*s)return;
   c.save();c.translate(a[0],a[1]);c.scale(s,-s);fn();c.restore()
 }
 const uv=(x,y,z)=>{
   const u=V(x,y,z).applyMatrix4(cam.matrixWorldInverse);u.z=min(-.217,u.z);u.applyMatrix4(cam.projectionMatrix);
   return [(u.x+1.)*W*.5,(1.-u.y)*H*.5]
 },height=(x,z)=>uv(x,level(x,z),z);
 function plank(a,b,z0,z1,color){
   const pitch=x=>.139+.436*(1-pow(x/3.12,2));
   const q=(x,z)=>uv(x,pitch(x),z);
   poly(color,...q(a,z0),...q(b,z0),...q(b,z1),...q(a,z1))
 }
 function gate(){
   poly('#222932',-2.05,0,-1.731,.428,1.738,.428,2.05,0);
   poly('#74523f',-1.931,.384,1.931,.384,1.931,.551,-1.931,.551);
   for(const s of [-1,1]){
     line('#2a2429',.208,1.27*s,.452,1.27*s,2.626);
     line('#8b6143',.06,1.197*s,.452,1.197*s,2.626);
     line('#523e33',.139,.74*s,2.531,1.262*s,1.851);
   }
   line('#452e27',.082,-1.782,.831,1.782,.831);
   for(let x=-1.733;x<1.78;x+=.58)line('#4a352d',.055,x,.417,x,1.019);
   poly('#14343f',-2.193,2.931,-1.475,2.776,-.464,3.527,0,4.236,.384,3.55,1.563,2.773,2.177,2.926,1.65,2.471,-1.66,2.471);
   line('#8e6e49',.069,-2.22,2.928,-1.69,2.611,-.02,2.527,1.68,2.625,2.203,2.919);
   line('#4d4640',.082,-.419,3.539,.388,3.539);
   for(let j=-3;j<=3;j++)line('#516268',.04,j*.089,3.437,j*.261,2.885,j*.48,2.63);
   c.strokeStyle='#b68a53';c.lineWidth=.081;c.beginPath();c.arc(0,1.657,.794,0,TAU);c.stroke();
   light(0,1.637,.487)
 }
 function banner(){
   let wave=reduce?0:.087*sin(4.09*state.t);
   line('#1f2427',.183,-.072,0,.789,2.693);
   line('#4a362b',.128,1.021,2.437,-.533,2.639);
   poly('#b03727',-.324,2.604,.548,2.489,.421+wave,.888,.027+wave,1.121,-.297+wave,.947);
   line('#d17d42',.091,-.246,1.918,.026,2.126,.351,1.915);
   line('#c56139',.069,-.176,1.756,.051,1.902,.269,1.729)
 }
 function tree(scale,t){
   pine(scale,11.1,t,true);
   for(let j=0;j<7;j++){
    const x=1.243*(j%2?1:-1)+t*.36,y=3.51+j*1.24,jit=.62*sin(j*2.2);
    poly(j%3?'#163042':'#1d3745',x-1.88,y+.11,x-.172,y+1.45+jit,x+2.21,y+.13,x+1.57,y-.281,x+.661,y-.167,x+.11,y-.62,x-.536,y-.21,x-1.18,y-.423)
   }
 }
 const field=seed(281206),tufts=[],puddles=[];
 for(let i=0;i<602;i++){
   const x=field(-16,16),z=field(-7.3,8.54),r=field(.106,.48);
   if(abs(x)<2.61||abs(z-route(x))<lane(x)+.422)continue;
   tufts.push([x,bankHeight(x,z),z,r,field(0,1)])
 }
 for(let i=0;i<322;i++){
   const x=field(-11.3,11.4),z=field(-3.97,3.86),u=field(.022,.437);
   if(abs(x)<3.19)continue;
   puddles.push([x,level(x,z),z,u,field(.05,.69)])
 }
 const rain=Array.from({length:273},()=>[field(0,1),field(0,1),field(.64,.982),field(1.,3.)]);
 function draw(){
   const t=reduce?0:state.t,p=screen(state.x,level(state.x,state.z),state.z),f=hypot(W,H);
   const tint=c.createLinearGradient(0,0,0,H);
   tint.addColorStop(0,'#14243c');tint.addColorStop(.417,'#405d6b');tint.addColorStop(.72,'#173039');tint.addColorStop(1,'#0b1a26');
   c.fillStyle=tint;c.fillRect(0,0,W,H);
   for(let i=0;i<43;i++){
    let x=(i-22)*2.181;
    at(x,0,-26+cos(i*.141)*2.93,()=>{
      const r=1.256+1.212*abs(sin(i*.913)),h=6.713+5.494*(.51+.49*sin(i*1.65));
      poly(i%3?'#324c5d':'#2c4558',-r,-1,0,h,.642*r,4,r,1,r,-1)
    },3.1)
   }
   // Moving water, then the two banks.
   poly('#102b38',...uv(-3,-.694,-18),...uv(3,-.694,-18),...uv(3,-.694,15),...uv(-3,-.694,15));
   for(let i=0;i<183;i++){
     let x=1.951*sin(i*9.29+t*.186),z=-15+28*((i/183+t*.012)%1);
     line(i%5?'#4369838b':'#58829985',.95,...uv(x-.41,-.68,z),...uv(x+.49,-.68,z+.057))
   }
   for(let side of [-1,1]){
    for(let j=-18;j<15;j++){
     const strip=[];
     for(let i=0;i<=36;i++){let x=(2.026+i*.74)*side;strip.push(...uv(x,bankHeight(x,j),j))}
     for(let i=36;i>=0;i--){let x=(2.026+i*.74)*side;strip.push(...uv(x,bankHeight(x,j+1),j+1))}
     poly(j< -8?'#243d45':j>=6?'#112830':'#1b3539',...strip)
    }
    for(let reach of [.96,.671,.437]){
      let band=[];
      for(let s of [-1,1])for(let j=0;j<=45;j++){
        const x=side*(3.12+(s<0?j:45-j)*.273),z=route(x)+s*lane(x)*reach+.119*sin(x*2.17);
        band.push(...height(x,z))
      }
      poly(reach>.8?'#244047':reach>.5?'#324853':'#3a505a',...band)
    }
   }
   for(let [x,y,z,u,grey]of puddles){
     const pt=uv(x,y,z),d=uv(x+u,y,z);
     line(grey>.37?'#758d9259':'#0e252e87',1.2,...pt,...d)
   }
   for(let s of [-1,1]){
     for(let j=0;j<26;j++){
       let x=s*j*.47,z=10.19+.46*cos(j*1.12),k=j*1.326;
       if(x<3&&x>-3)continue;
       at(x,bankHeight(x,z),z,()=>{
         stone(.617,.626+.154*sin(k),sin(k),true)
       },1.53)
     }
   }
   const [fx,fy,fz]=ford.harbour;
   for(let i=0;i<9;i++){
      let z=fz+.26+.39*i,side=fx-.117*i,h=bankHeight(side,z)+.074;
      line(i%2?'#304558':'#435566',H*.0059,...uv(side-.57,h,z),...uv(side+.57,h,z))
   }
   at(fx,fy-1.64,fz,gate,3.2);
   for(let x of [-17,-14.84,-11.32,-8.245,-5.728,-2.38,9.621,11.313,14.615,16.05]){
    let z=-8.3+1.511*cos(x);
    at(x,bankHeight(x,z),z,()=>tree(.32+.166*sin(x*.84),sin(x*9.7)),4.)
   }
   for(let v of [[-12.44,-5.76,1.5,1.491],[-7.87,-6.,1.31,.899],[-4.491,-6.04,1.3,.697],[-2.749,-6.989,.81,.432],[3.74,-6.43,1.21,.933],[8.18,-6.68,1.552,1.06],[11.153,-6.11,1.791,1.65]]){
    let [x,z,r,h]=v;at(x,bankHeight(x,z),z,()=>stone(r,h,sin(x),true),r*1.75)
   }
   function brush(front){
    for(let [x,y,z,r,k]of tufts){
     if((z>0)!==front)continue;
     const [u,v]=uv(x,y,z);if(u<-30||u>W+30||v>H+40)continue;
     if(front&&v<p[1]+H*.04&&abs(u-p[0])<H*.129)continue;
     at(x,y,z,()=>{
       poly(k>.63?'#36584e':'#11292f',-.211,0,-.296,r*.934,-.081,r*.31,.034,r*1.286,.106,.081,.334,r*.771,.186,0);
       if(k>.72){line('#6f8d7e',.019,0,.04,.148,r+.122);egg('#93a398',.152,r+.176,.023,.081)}
     })
    }
   }
   brush(false);
   at(6.439,bankHeight(6.439,-5.185),-5.185,banner,1.9);
   for(let i=0;i<4;i++){
     const [x,y,z,r]=ford.lamps[i];
     at(x,y,z,()=>{
       const h=y-level(x,z);
       if(i<2)line('#241e22',.242,0,-h,0,-.184);
       else{line('#342a2a',.155,-.419,-h,-.419,.413);line('#685039',.086,-.566,.342,.176,.382);line('#292024',.038,0,.384,0,.136)}
       light(0,0,r)
     },1.74)
   }
   for(let k=0;k<17;k++){
     const a=i=>uv(-2.842+i*.35525,1.108-.456*sin(PI*i/16),-2.485);
     if(k<16)line('#291e1f',1.62,...a(k),...a(k+1))
   }
   plank(-3.119,3.119,-2.728,2.715,'#171e21');
   for(let i=0;i<23;i++){
     let x=-3.123+i*6.246/23,d=6.246/23;
     plank(x,x+d,2.28,2.871,'#181f23');plank(x+.008,x+d-.008,-2.67,2.676,['#574e42','#55504b','#47515a','#514944'][i%4]);
     plank(x+.006,x+.052,-2.521,2.575,'#b18d574e');
     if(i<3||i>20)plank(x+.048,x+.222,-2.371,-.841,'#daa86756')
   }
   for(let i=0;i<29;i++){
    let x=-3.+i*.211;
    line('#162326',2.42,...height(x,2.55),...height(x+.213,2.55))
   }
   brush(true);
   for(let s of [-1,1])for(let j=0;j<11;j++){
    let x=s*(3.292+j*1.064),z=6.657+.81*sin(j*3.9),y=bankHeight(x,z);
    if(abs(p[0]-screen(x,y,z)[0])<H*.127&&screen(x,y,z)[1]<p[1]+H*.134)continue;
    at(x,y,z,()=>stone(.931,.495+.124*cos(j),sin(j*.831),j%4===0),1.61)
   }
   at(state.x,level(state.x,state.z),state.z,actor,1.93);
   if(!reduce)for(let [u,v,h,l]of rain){
    const x=((u+.09*t*h)%1)*W,y=((v+t*h*.69)%1)*H;
    if(abs(p[0]-x)<H*.044&&abs(p[1]-.061*H-y)<.112*H)continue;
    line('#9fb8c34e',.66,x,y,x+f*.0007*l,y+f*.0037*l)
   }
 }
 return {kind:'cpu',view:canvas,resize,draw,dispose(){}}
}
