// Two original spirit designs for the same biped. No source art, no shared body meshes.
// These are sockets: the IK solver only ever sees the rig below, never a shape-specific mesh.
let bell=group(bBody,0,.16,.94);
for(let s of [-1,1]){
 let a=group(bBody,s*.90,.47,.004);a.fore=group(a,s*.49,-.923,.12);bArms.push(a);
 bLegs.push(chainSet(boss));bBells.push(group(head,s*.676,.087,.264));
}
const moonBestiary=(()=>{
 const dark='#241c2a',jet='#171e2b',lacquer='#741627',red='#d3472f',light='#fc7d40',rose='#ad2931';
 const gold='#d79743',gilt='#f6d687',cream='#ffe6b0',ivory='#fff0cf',black='#17202a',mint='#9bdfc8',blue='#1c4255',teal='#357b76',jade='#59ac97';
 const Y=V(0,1,0),parts={};
 function align(m,start,end){
  let a=V(...start),b=V(...end),delta=b.clone().sub(a);
  m.position.copy(a);m.quaternion.setFromUnitVectors(Y,delta.normalize());return m
 }
 // Hand-turned paper, jade and bronze forms. Each ring has separate horizontal and depth radii.
 function vase(parent,inks,rows,n=12,offset=0){
  let pos=[],cols=[];
  const point=(i,j)=>{
   let [y,a,b=a,x=0,z=0]=rows[i],u=offset+j*TAU/n;return [x+a*sin(u),y,z+b*cos(u)]
  };
  for(let i=0;i<rows.length-1;i++)for(let j=0;j<n;j++){
   let a=point(i,j),b=point(i,j+1),c=point(i+1,j),d=point(i+1,j+1);
   let paint=Array.isArray(inks)?inks[j%inks.length]:inks,k=col(paint);
   pos.push(...a,...b,...c,...c,...b,...d);
   for(let h=0;h<6;h++)cols.push(k.r,k.g,k.b)
  }
  const g=triG(pos,cols);
  // Merge helper preserves per-mesh colors; release each ink as one geometry to keep creases.
  if(!Array.isArray(inks))return mesh(parent,g,inks);
  let groupV=group(parent);
  for(let k=0;k<inks.length;k++){
   let verts=[],cc=[];for(let j=0;j<pos.length/18;j++)if((j%n)%inks.length===k){verts.push(...pos.slice(j*18,j*18+18));cc.push(...cols.slice(j*18,j*18+18))}
   mesh(groupV,triG(verts,cc),inks[k])
  }
  return groupV
 }
 function strand(m,color,points,radii,n=6){for(let i=0;i<points.length-1;i++)stick(m,color,points[i],points[i+1],radii[i],radii[i+1],n)}
 function ringAt(parent,c,x,y,z,u,v,th=.024,plane='vertical',start=0,end=TAU,n=20){
  let last;
  for(let i=0;i<=n;i++){
   let a=lerp(start,end,i/n),p=plane==='flat'?[x+u*sin(a),y,z+v*cos(a)]:[x+u*sin(a),y+v*cos(a),z];
   if(last)stick(parent,c,last,p,th,th,4);last=p
  }
 }
 function petals(p,a,b,w,c,g){
  let length=V(...a).distanceTo(V(...b)),m=group(p);align(m,a,b);
  vase(m,c,[[0,.03,.025],[length*.21,w*.72,w*.36],[length*.44,w,w*.39,0,-.023],[length*.81,w*.56,w*.16,0,-.066],[length,.01,.008,0,-.122]],6);
  if(g)strand(m,g,[[0,.02,w*.19],[0,length*.44,w*.39-.017],[0,length*.78,w*.22-.064],[0,length*.96,-.1]],[.021,.024,.016,.005],4)
 }
 function seal(p,x,y,z,s=1,c=gilt){
  const tag=box(p,c,x,y,z,.116*s,.116*s,.067*s);tag.rotation.z=PI/4;return tag
 }
 // Local soft-footing constraint. It affects the visible mesh only: never alter the rig, attack timing,
 // hit area, game position, player or terrain. Protect shared primitives by cloning only when needed.
 function footing(roots){
  const state=[],inv=new T.Matrix4();
  for(const {a} of roots)a.traverse(o=>{
   if(!o.isMesh)return;
   const geo=o.geometry;if(!geo.boundingBox)geo.computeBoundingBox();
   let box=geo.boundingBox;state.push({o,lo:box.min,hi:box.max,rest:null,touched:false})
  });
  return ()=>{
   boss.updateWorldMatrix(true,true);
   const zone=.056;
   for(let s of state){
    let {o,lo,hi}=s,m=o.matrixWorld.elements,ax=m[1],ay=m[5],az=m[9],base=m[13];
    let floor=base+ax*(ax<0?hi.x:lo.x)+ay*(ay<0?hi.y:lo.y)+az*(az<0?hi.z:lo.z);
    if(floor>=zone&&!s.touched)continue;
    let pos=o.geometry.attributes.position;
    if(s.touched){pos.array.set(s.rest);pos.needsUpdate=true;s.touched=false}
    if(floor>=zone)continue;
    const arr=s.rest||pos.array;let ax2=0,ay2=0,az2=0;
    for(let j=0;j<arr.length;j+=3){
     const x=arr[j],y=arr[j+1],z=arr[j+2],h=base+ax*x+ay*y+az*z;
     if(h>=zone)continue;
     if(!s.touched){
      if(!s.rest){
       s.rest=arr;o.geometry=o.geometry.clone();pos=o.geometry.attributes.position;
       pos.setUsage(T.DynamicDrawUsage)
      }
      const r=inv.copy(o.matrixWorld).invert().elements;
      ax2=r[4];ay2=r[5];az2=r[6];s.touched=true;pos.needsUpdate=true
     }
     // Smoothly compress the last few centimetres, retaining depth between paper folds.
     let h1=zone/(2-h/zone),d=h1-h;
     pos.array[j]=x+d*ax2;pos.array[j+1]=y+d*ay2;pos.array[j+2]=z+d*az2
    }
   }
  }
 }
 function make(id){
  const fox=id==='lantern',roots=[],flex=[],crest=[],pendants=[],ribbon=[],eyes=[];
  const add=(p,x=0,y=0,z=0)=>{let a=group(p,x,y,z);roots.push({p,a});return a};
  const torso=add(chest),face=add(head),adorn=add(bell),top=add(chest,0,1.08,-.28);
  if(fox){
   // An empty festival lantern wears a sly opera mask. Its ribs buckle on impact.
   vase(torso,[red,'#eb6039',rose,'#cb3424'],[[-.84,.38,.35],[-.76,.74,.65],[-.43,.93,.81],[.01,1.04,.9],[.48,.961,.865],[.88,.686,.692],[.982,.54,.5]],20);
   for(let i=0;i<12;i++){
    let a=TAU*i/12,x=sin(a),z=cos(a);
    strand(torso,i%3===0?gold:lacquer,[[x*.715,-.76,z*.67],[x*.929,-.43,z*.82],[x*1.042,.01,z*.913],[x*.969,.48,z*.869],[x*.686,.88,z*.699]],[.025,.028,.029,.029,.023],4);
    if(i%2===0){
     let ledge=group(torso,x*.63,-.656,z*.63);ledge.rotation.y=a;
     vase(ledge,[lacquer,rose],[[-.469,.045,.021,0,.16],[-.326,.209,.025,0,.095],[0,.305,.12]],6);seal(ledge,0,-.329,.133,.64,gilt)
    }
   }
   for(let [y,w,d] of [[-.741,.749,.682],[.83,.766,.77]]){
    cyl(torso,jet,0,y,0,w,w,.139,15).scale.z=d/w;
    cyl(torso,gold,0,y+.042,0,w+.029,w+.029,.033,15).scale.z=d/w;
    cyl(torso,gold,0,y-.046,0,w+.029,w+.029,.027,15).scale.z=d/w
   }
   // A divided gold crescent sits on the back of the paper lantern.
   let medallion=group(torso,0,.02,-.888);
   let inlay=cyl(medallion,blue,0,0,0,.426,.494,.137,16);inlay.rotation.x=-PI/2;
   ringAt(medallion,gold,0,0,-.065,.431,.431,.027);
   // Tapered crescent and a tiny four-point accent hammered into the blue lacquer.
   let arc=[],rr=[];
   for(let j=0;j<=12;j++){
    let u=j/12,t=.008+sin(u*PI)*.078,a=lerp(-.187,PI+.86,u);
    arc.push([.25*sin(a),.262*cos(a),-.094]);rr.push(t)
   }
   strand(medallion,gilt,arc,rr);seal(medallion,-.131,.037,-.112,1.035,cream);
   for(let s of [-1,1]){
    strand(torso,'#acc6ce',[[s*.23,.77,-.713],[s*.367,.569,-.807],[s*.489,.343,-.79],[s*.513,.113,-.776],[s*.47,-.268,-.748],[s*.438,-.474,-.701],[s*.289,-.687,-.641]],[.061,.047,.033,.022,.025,.029,.044]);
    for(let j=0;j<3;j++)seal(torso,s*(.634+.038*j),.218-j*.154,-.684+.054*j,.589-.086*j,gilt)
   }
   // Lacquered collar and ribbons behind the neck.
   cyl(top,dark,0,0,0,.51,.648,.354,10);cyl(top,gold,0,.155,0,.561,.572,.068,10);
   ico(top,light,0,.332,0,.186,.266,.188,1);
   for(let s of [-1,1]){
    let a=add(chest,.39*s,.94,-.38);ribbon.push(a);
    for(let j=0;j<2;j++){
     let dx=(.56+j*.31)*s;
     strand(a,j?'#6c9eae':red,[[0,.01,-.02],[dx*.45,.21,-.51],[dx*.71,.14-j*.08,-1],[dx,.127-j*.16,-1.39],[1.21*dx,.39-j*.37,-1.64]],[.108,.146,.133,.094,.007],4);
     strand(a,j?gold:gilt,[[dx*.51,.307,-.55],[dx*.75,.236-j*.08,-1.02],[dx,.186-j*.16,-1.39]],[.019,.019,.006],4)
    }
    merge(a)
   }
   // A white theatrical face, red cheeks, gold brow and two split black ear shells.
   rock(face,dark,0,.054,.025,.752,.726,.77,1);
   vase(face,[ivory,'#f0d6a7'],[[-.558,.088,.151,0,.712],[-.372,.353,.338,0,.54],[-.14,.614,.481,0,.378],[.197,.718,.479,0,.338],[.502,.55,.423,0,.271],[.713,.17,.22,0,.218],[.733,.015,.014,0,.21]],12);
   rock(face,cream,0,-.204,.785,.367,.252,.31);
   ico(face,jet,0,-.209,1.044,.123,.091,.088,1);
   strand(face,lacquer,[[-.196,-.327,.953],[0,-.36,.993],[.21,-.321,.931]],[.022,.023,.015],4);
   for(let s of [-1,1]){
    let m=add(head,.429*s,.388,-.09);crest.push(m);
    let shell=group(m);shell.rotation.z=-.398*s;shell.rotation.x=-.212;
    vase(shell,[jet,dark],[[0,.231,.166],[.33,.351,.195],[.796,.191,.131,s*.038,-.09],[1.201,.015,.03,s*.1,-.162]],7);
    vase(shell,[red,rose],[[.114,.072,.032,0,.135],[.387,.227,.026,0,.192],[.821,.103,.018,s*.047,.057],[1.063,.004,.005,s*.091,-.031]],6);
    strand(shell,gold,[[s*.284,.21,.116],[s*.213,.745,.057],[s*.093,1.19,-.137]],[.044,.025,.007],4);
    seal(shell,0,.433,.223,.969,gilt);merge(m);
    let orbit=rock(face,jet,.297*s,.084,.749,.253,.133,.117);orbit.rotation.z=.29*s;orbit.rotation.y=s*.233;
    let eye=ico(add(head,.297*s,.084,.85),eyeMat,0,0,0,.128,.051,.046,1);eye.rotation.z=.233*s;eye.castShadow=false;eyes.push(eye);
    strand(face,rose,[[.082*s,.201,.804],[.179*s,.259,.781],[.352*s,.311,.689],[.522*s,.382,.55]],[.009,.043,.061,.005],5);
    strand(face,lacquer,[[.183*s,-.155,.891],[.436*s,-.101,.813],[.602*s,.001,.654]],[.018,.046,.003],4);
    strand(face,red,[[.342*s,-.25,.808],[.564*s,-.176,.663],[.672*s,-.074,.49]],[.021,.043,.002],4);
    seal(face,s*.54,.079,.692,.621,gold);
    for(let j=0;j<3;j++)petals(face,[.452*s,.004-j*.105,.056],[s*(1.098-j*.03),.103-j*.264,.003-j*.051],.123,j===1?gold:ivory,j===0?rose:cream)
   }
   seal(face,0,.369,.717,1.24,red).rotation.x=-.263;seal(face,0,.373,.754,.49,gilt).rotation.x=-.263;
   // A suspended tassel connected to the sternum.
   ico(adorn,jet,0,-.146,.013,.218,.217,.127);
   seal(adorn,0,-.13,.106,1.55,gold);seal(adorn,0,-.132,.156,.72,red);
   cyl(adorn,red,0,-.549,.039,.057,.099,.348);
   cyl(adorn,gold,0,-.413,.044,.091,.085,.046)
  }else{
   // A moon-carrying toad with a floating jade lotus. Its canopy is attached to the torso, not a billboard.
   rock(torso,'#1e5054',0,.029,-.072,1.12,.955,1.095,1);
   rock(torso,'#5a9982',0,-.206,.299,.981,.741,.855,1);
   rock(torso,'#d6d59a',0,-.302,.643,.758,.606,.524,1);
   for(let j=0;j<3;j++)ringAt(torso,j===1?gold:'#aeab70',0,-.372+j*.127,1.149,.33-.077*j,.18,.018,'vertical',PI*.56,PI*1.44,8);
   for(let j=0;j<7;j++){
    let a=j*TAU/7,x=sin(a),z=cos(a),f=group(torso,x*.761,.481,z*.756-.134);f.rotation.y=a;
    rock(f,j%2?teal:'#3f9283',0,.09,.01,.47,.316,.3);
    ico(f,'#cbd37a',.14,.224,.235,.076,.057,.063)
   }
   // A large ring supported by an ochre podium; viewed from the side the curved lotus stays readable.
   top.rotation.x=-.154;top.position.y=1.014;top.position.z=-.342;
   // Carved support and cloth harness under the lotus; both remain anchored during a bow.
   vase(torso,[blue,'#295463'],[[.582,.437,.439,0,-.34],[.846,.603,.552,0,-.341],[1.036,.515,.482,0,-.346]],10);
   cyl(torso,gold,0,.936,-.343,.529,.576,.047,10);
   for(let s of [-1,1]){
    let weave=[[.384*s,.818,-.582],[.576*s,.63,-.751],[.582*s,.27,-.936],[.436*s,.025,-1.068],[.249*s,-.124,-1.136],[s*.072,-.201,-1.124]];
    strand(torso,'#36566e',weave,[.138,.132,.117,.113,.105,.086]);
    strand(torso,'#a1cdd7',weave.map(([x,y,z])=>[x-.035*s,y,z-.091]),[.03,.031,.027,.039,.029,.029],4);
    for(let j=0;j<3;j++)seal(torso,s*(.718-.079*j),.041-.183*j,-.878+.012*j,.931-j*.146,j===0?mint:gilt);
   }
   const buckle=group(torso,0,-.132,-1.241);
   ringAt(buckle,gold,0,0,0,.232,.224,.036,'vertical',0,TAU,12);
   rock(buckle,blue,0,0,0,.201,.214,.076);seal(buckle,0,0,-.074,1.11,mint);
   strand(buckle,gold,[[0,-.147,.014],[0,-.331,.084],[0,-.452,.227]],[.021,.022,.021]);
   ico(buckle,gilt,0,-.459,.232,.082,.113,.084,1);
   cyl(top,blue,0,.073,0,.679,.521,.165,12);cyl(top,gold,0,.155,0,.697,.697,.06,14);
   for(let j=0;j<10;j++){
    let a=TAU*j/10;let base=group(top);base.rotation.y=a;
    petals(base,[0,.041,.214],[0,.614+(j%2)*.132,1.135],.357,j%2?'#4fa789':'#2e7b76',mint)
   }
   ringAt(top,'#dbae5a',0,.998,0,.862,.862,.045);
   for(let j=0;j<9;j++){let a=(j-4)*PI/10;seal(top,.854*sin(a),.998+.854*cos(a),0,.602,j%2?mint:cream)}
   let orb=add(chest,0,2.016,-.528);ribbon.push(orb);
   let moon=rock(orb,unlit('#fff1be'),0,0,0,.671,.677,.599,1);moon.castShadow=false;
   // The gold inlay follows the globe curvature and is parented to it in all poses.
   const emb=group(orb);
   for(let side of [1,-1]){
    const surface=(x,y)=>[x,y,side*.585*Math.sqrt(max(.03,1-x*x/.45-y*y/.458))];
    let points=[[.128,.384],[.226,.304],[.293,.168],[.281,.047],[.192,-.051],[.074,-.093],[-.052,-.074]];
    strand(emb,side===1?'#efd598':'#deb05c',points.map(([x,y])=>surface(x,y)),[.012,.036,.052,.063,.058,.037,.007],6);
    seal(emb,...surface(-.133,.042),.951,gold);
    seal(emb,...surface(.052,.218),.489,'#f4cc69');
   }
   merge(emb);
   // Bulging jade brows, pearl upper lip and a wide, slightly incredulous grin.
   rock(face,teal,0,.008,.118,.953,.545,.738,1);
   rock(face,'#a9c998',0,-.247,.289,.912,.388,.697,1);
   rock(face,'#e3dca7',0,-.303,.474,.801,.282,.58,1);
   strand(face,blue,[[-.756,-.068,.765],[-.511,-.157,.917],[0,-.19,1.039],[.511,-.157,.917],[.756,-.068,.765]],[.033,.043,.041,.043,.033],6);
   for(let s of [-1,1]){
    let m=add(head,.545*s,.292,.278);crest.push(m);
    rock(m,teal,0,.08,0,.438,.455,.451,1);rock(m,'#8abe82',0,.151,.067,.409,.412,.408,1);
    rock(m,black,0,.096,.273,.36,.326,.27,1);
    ringAt(m,gold,0,.093,.517,.253,.217,.022,'vertical',0,TAU,12);
    let eye=rock(add(head,.545*s,.39,.822),eyeMat,0,0,0,.129,.118,.05);eye.castShadow=false;eyes.push(eye);
    ico(m,ivory,.044*s,.205,.552,.063,.055,.047);merge(m);
    for(let j=0;j<3;j++){
     let scale=1-j*.17;rock(face,j===1?gold:mint,(.64+j*.098)*s,.032-.048*j,.754-.098*j,.063*scale,.06*scale,.052)
    }
    ico(face,blue,s*.184,-.012,.885,.055,.032,.061);
    let fan=add(head,.71*s,.162,-.173);flex.push(fan);
    for(let j=0;j<4;j++)petals(fan,[.02*s,-j*.074,.07],[s*(.626+.133*sin(j*PI/3)),.536-.305*j,-.366+.009*j],.133,[blue,teal,jade,blue][j],j%2?gold:mint);
    merge(fan)
   }
   seal(face,0,.376,.69,1.053,gold);
   ico(adorn,gold,0,-.346,.258,.181,.181,.122);
   ringAt(adorn,teal,0,-.338,.344,.13,.124,.026,'vertical',0,TAU,10);seal(adorn,0,-.343,.391,.65,cream)
  }
  merge(torso);merge(face);merge(adorn);merge(top);
  for(let i=0;i<2;i++){
   const s=i?1:-1,l=bLegs[i],upper=add(bArms[i]),fore=add(bArms[i].fore),shin=add(l.shin),foot=add(l.foot),thigh=add(l.thigh);
   const pom=add(bBells[i]),socket=add(head,s*.676,.087,.264);pendants.push(pom);
   // Joint cover and firm planted sole. The contact plane lives at ankle height minus 0.327.
   rock(thigh,fox?dark:blue,0,-.291,.03,fox?.324:.407,.522,.426);
   rock(shin,fox?jet:teal,s*.035,-.311,.048,.302,.451,.311);
   cyl(shin,fox?gold:jade,0,-.283,.045,.312,.318,.087,8);
   rock(foot,fox?jet:blue,0,-.056,.111,.412,.248,.552);
   rock(foot,fox?lacquer:teal,0,.069,.106,.421,.223,.494);
   if(fox){
    cyl(foot,gold,0,.126,.068,.353,.361,.065,9);
    for(let j=-1;j<=1;j++)rock(foot,ivory,j*.195,-.143,.491,.089,.1,.226);
    seal(foot,0,.13,.503,.954,cream)
   }else{
    for(let j=-1;j<=1;j++){
     let x=j*.26;stick(foot,jade,[x*.52,-.04,.219],[x,-.175,.598-.06*abs(j)],.113,.087);
     rock(foot,mint,x,-.172,.598-.06*abs(j),.136,.099,.134)
    }
   }
   merge(thigh);merge(shin);merge(foot);
   let handColor=fox?jet:'#15374a';
   stick(upper,handColor,[0,0,0],[s*.49,-.93,.121],.292,.257,8);
   if(fox){
    let shoulder=group(upper,s*.172,-.099,0);shoulder.rotation.z=.315*s;
    vase(shoulder,[lacquer,red,rose],[[-.509,.384,.366],[-.391,.552,.536],[-.126,.611,.579],[.167,.512,.484],[.371,.299,.312],[.427,.04,.03]],12);
    cyl(shoulder,gold,0,-.405,0,.566,.551,.102,12);cyl(shoulder,gilt,0,.284,0,.406,.408,.048,10);
    for(let j=0;j<3;j++){let a=-.68+.68*j;seal(shoulder,s*.536*cos(a),-.156,.567*sin(a),.741,gold).rotation.y=s*PI/2}
    let sleeve=group(fore,0,0,0);sleeve.rotation.x=-.411;
    vase(sleeve,[lacquer,rose,red],[[ -.671,.548,.55],[-.402,.428,.443],[-.097,.306,.292],[.081,.235,.234]],12);
    cyl(sleeve,jet,0,-.549,0,.533,.498,.187,12);
    cyl(sleeve,gold,0,-.476,0,.534,.534,.047,12);cyl(sleeve,gold,0,-.654,0,.572,.572,.055,12);
    for(let j=0;j<4;j++){
     let a=j*PI*.5;ico(sleeve,gilt,.516*sin(a),-.566,.516*cos(a),.046,.046,.046)
    }
    // Lacquered mitt with a protruding wrist plate and separate ivory fingertips.
    rock(fore,jet,0,-.766,.388,.487,.416,.467,1);
    for(let j=-1;j<=1;j++){
     let x=.201*j;rock(fore,jet,x,-.85,.649,.153,.256,.172);
     ico(fore,gilt,x,-.957,.733,.072,.131,.086)
    }
    let clip=group(socket);ico(clip,gold,0,.031,.05,.113,.116,.108);seal(clip,0,.031,.133,.632,cream);
    strand(pom,gold,[[0,.008,.051],[.048*s,-.246,.08],[.079*s,-.49,.1]],[.022,.025,.018],5);
    ico(pom,red,.048*s,-.243,.079,.083,.099,.082);cyl(pom,gilt,.079*s,-.496,.102,.061,.095,.129,8);
    vase(pom,[red,light,lacquer],[[-.966,.038,.038,.096*s,.107],[-.849,.136,.122,.096*s,.107],[-.542,.056,.065,.078*s,.107]],9)
   }else{
    rock(upper,blue,s*.221,-.136,.013,.586,.502,.553,1);
    for(let j=0;j<3;j++){
     let q=rock(upper,[teal,jade,'#729f69'][j],s*(.2+j*.074),.104-.23*j,.082,.581-.042*j,.35,.532-.034*j);
     q.rotation.z=.31*s;
     let ledge=rock(upper,j===0?gold:mint,s*(.591+.025*j),.034-.205*j,.31,.115,.068,.118);
     ledge.rotation.z=.285*s
    }
    stick(fore,teal,[0,0,0],[0,-.78,.334],.319,.441,10);
    for(let j=0;j<3;j++)petals(fore,[.19*s,-.593,.29],[s*(.665+j*.044),-.121-.158*j,-.35+j*.309],.216,[blue,jade,teal][j],mint);
    let band=cyl(fore,gold,0,-.577,.279,.453,.471,.112,10);band.rotation.x=-.387;
    rock(fore,handColor,0,-.825,.427,.511,.399,.463,1);
    for(let j=-1;j<=1;j++){
     let x=.27*j;stick(fore,jade,[x*.64,-.864,.463],[x,-1.016,.702],.177,.117,7);
     rock(fore,mint,x,-1.019,.737,.146,.104,.151)
    }
    ico(socket,gold,s*.095,-.106,.001,.075,.079,.075);
    strand(pom,gilt,[[s*.079,-.089,0],[s*.174,-.308,.049],[s*.089,-.454,.088]],[.029,.022,.025],5);
    ico(pom,mint,s*.091,-.529,.099,.109,.145,.105,1);seal(pom,s*.091,-.53,.176,.612,gold)
   }
   merge(upper);merge(fore);merge(socket);merge(pom)
  }
  const conform=footing(roots);let normalEye=eyes.map(m=>m.scale.y),response={};
  function animate(p,time,dt){
   const g=p.ornaments;
   let swing=spring(response,'swing',g.swing,dt,15,.406),pulse=spring(response,'pulse',g.pulse,dt,17,.48);
   let idle=sin(2.01*time)*(.41+.59*g.flutter);
   let blink=sm((cos(2.57*time+.36*cos(time*1.7))-.979)/.021)*(1-p.weight);
   for(let i=0;i<2;i++){
    let s=i?1:-1;
    eyes[i].scale.y=normalEye[i]*(1-.924*blink);
    if(fox){
     crest[i].rotation.x=-.125-.49*swing+.365*g.erect+.043*sin(2.78*time+s);
     crest[i].rotation.z=s*(.137*g.erect-.127*g.fan+.039*idle);
     ribbon[i].rotation.x=.181*idle-.848*swing+.107*sin(3.7*time+s);
     ribbon[i].rotation.y=s*(.279*g.fan+.044*sin(3.29*time+s));
     pendants[i].rotation.x=.29*swing-.046*idle
    }else{
     flex[i].rotation.y=-s*(.126*idle+.68*g.fan-.046);
     flex[i].rotation.z=s*(.155*swing+.081*idle);
     pendants[i].rotation.z=s*(.201*g.erect+.031*idle)
    }
   }
   if(!fox){
    top.rotation.x=-.154+.283*swing+.045*idle;
    let lift=.049*idle+.142*g.erect+.061*abs(swing);
    ribbon[0].position.y=2.016+lift;
    ribbon[0].position.z=-.528+.261*swing;
    ribbon[0].scale.setScalar(1+.059*pulse);ribbon[0].rotation.y=.093*sin(time*.66);
    face.scale.set(1+.053*g.swell,1+g.swell*.31+.023*idle,1)
   }
   torso.scale.set(1+g.swell+.012*idle,1-g.swell*.54+.013*idle,1+g.swell*.66);
   head.rotation.x+=g.bow*(fox?.75:.92);
   conform();
   if(!fox)eyeMat.color.set(p.stage==='stagger'?'#fff9bf':B.angry||p.stage==='anticipation'?'#f8a250':'#baefd6');
  }
  return {id,name:fox?'引灯魈':'驮月蟾',roots,animate,reset(){response={}},detach(){roots.forEach(({a})=>a.removeFromParent())},attach(){roots.forEach(({p,a})=>p.add(a))}}
 }
 parts.lantern=make('lantern');parts.moon=make('moon');
 let active;
 function choose(id){
  if(!Object.hasOwn(parts,id))throw Error('Unknown creature');
  if(active===parts[id])return;
  for(let k in parts)parts[k].detach();
  active=parts[id];active.attach();active.reset();$('bossname').textContent=active.name;
  for(let b of document.querySelectorAll('[data-spirit]'))b.setAttribute('aria-pressed',String(id===b.dataset.spirit))
 }
 let id=new URLSearchParams(location.search).get('monster')==='moon'?'moon':'lantern';
 choose(id);
 return {choose,get specie(){return active.id},get name(){return active.name},reset(){active.reset()},drive(data,clock,dt){active.animate(data,clock,dt)}}
})();
