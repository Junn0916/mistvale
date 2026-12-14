 // Sun, cool sky and warm hanging lamps illuminate the live rig, not a separate flat sprite.
 scene.add(new T.HemisphereLight(0x9ccae6,0x564338,.968));
 const edge=new T.DirectionalLight(0xaedfff,1.618);edge.position.set(3.14,7.11,-6.29);scene.add(edge);
 const fill=new T.DirectionalLight(0x9ec5de,.64);fill.position.set(-2.77,4.31,4);scene.add(fill);
 const glowMaterial=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  uniforms:shared,vertexShader:`
   varying vec2 g;void main(){
    g=uv-.5;vec4 m=modelViewMatrix*vec4(0.,0.,0.,1.);
    m.xy+=position.xy*vec2(length(modelMatrix[0].xyz),length(modelMatrix[1].xyz));
    gl_Position=projectionMatrix*m;
   }`,fragmentShader:`
    varying vec2 g;uniform float clock;
    void main(){
      float r=dot(g,g),m=.233*exp(-19.*r)+.181*exp(-126.*r);
      gl_FragColor=vec4(1.,.414,.104,m*(.937+.063*sin(1.73*clock)));
    }`
 });
 const amber=new T.Group();scene.add(amber);
 for(const q of ford.lamps){
   const [x,y,z,r,red,green,blue,strength,range]=q;
   const p=new T.PointLight(0xff9844,strength*3.86,range,1.76);
   p.position.set(x,y,z+.17);scene.add(p);
   const plane=new T.Mesh(new T.PlaneGeometry(1,1),glowMaterial);
   plane.position.set(x,y,z+r*1.119);plane.scale.setScalar(r*12.26);
   plane.renderOrder=4;amber.add(plane)
 }
 const rnd=seed(82813),gv=new T.BufferGeometry(),p=[],m=[];
 // Waterline-height splashes and perspective rain behind / in front of the moving player.
 for(let i=0;i<2304;i++){
  const x=rnd(-24,24),z=rnd(-22,10.71),h=rnd(0,17),a=rnd(.083,.196),b=rnd(7.31,11.42);
  p.push(x,h,z,x,h,z);m.push(0,a,b,1,a,b)
 }
 gv.setAttribute('position',new T.Float32BufferAttribute(p,3));gv.setAttribute('motion',new T.Float32BufferAttribute(m,3));
 const rainfall=new T.LineSegments(gv,new T.ShaderMaterial({uniforms:shared,depthWrite:false,transparent:true,
   vertexShader:`
   uniform float clock;attribute vec3 motion;varying float strength;
   void main(){
     float phase=position.y+motion.z*clock;
     float h=mod(phase,17.);
     vec3 a=position;float t=h+motion.x*motion.y;
     a.y=15.92-t;a.x+=.147*t+.178*sin(clock*.521+position.z);
     vec4 p=modelViewMatrix*vec4(a,1.);
     gl_Position=projectionMatrix*p;
     strength=(.041+motion.x*.177)*smoothstep(.26,1.13,a.y)*(1.-smoothstep(19.,39.,-p.z));
    }`,fragmentShader:weather+`
    varying float strength;
    void main(){gl_FragColor=vec4(.65,.836,.913,strength*(.187+.813*preserve()));}`
 }));
 rainfall.frustumCulled=false;rainfall.renderOrder=9;scene.add(rainfall);rainfall.visible=!reduce;
 const drops=[],ring=[],spray=new T.BufferGeometry();
 for(let i=0;i<221;i++){
  const x=rnd(-12,12),z=rnd(-6.25,6.52),h=abs(x)<1.613&&abs(z)>2.767?ford.water:level(x,z);
  const r=rnd(.036,.156),phase=rnd(0,8.6);
  for(let j=0;j<7;j++){
   let a=j/7*TAU,b=(j+1)/7*TAU;
   drops.push(x,h+.022,z,x,h+.022,z);ring.push(r*cos(a),r*sin(a),phase,r*cos(b),r*sin(b),phase)
  }
 }
 spray.setAttribute('position',new T.Float32BufferAttribute(drops,3));spray.setAttribute('ring',new T.Float32BufferAttribute(ring,3));
 const ripples=new T.LineSegments(spray,new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:shared,
  vertexShader:`
   uniform float clock;attribute vec3 ring;varying float a;
   void main(){
    float t=fract(clock*(.61+.172*ring.z)+ring.z)*2.735;
    vec3 p=position;p.xz+=ring.xy*min(t,1.);
    gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
    a=.265*(1.-smoothstep(.0,1.,t));
   }`,fragmentShader:'varying float a;void main(){gl_FragColor=vec4(.63,.78,.91,a);}'
 }));
 ripples.frustumCulled=false;ripples.renderOrder=5;ripples.visible=!reduce;scene.add(ripples);
 function resize(){
   renderer.setPixelRatio(DPR);renderer.setSize(W,H,false);
   shared.view.value.set(canvas.width,canvas.height)
 }
 function draw(){
   if(stopped)return;
   shared.clock.value=reduce?0:state.t;
   const h=level(state.x,state.z),p=screen(state.x,h+.951,state.z),q=screen(state.x,h+1.921,state.z);
   let k=canvas.height/H;
   shared.body.value.set(p[0]*k,(H-p[1])*k,2*abs(p[1]-q[1])*k);
   shared.foot.value.set(state.x,h,state.z);
   shared.fogOffset.value=cam.position.z-17.33;
   actor();renderer.render(scene,cam);
   if(problem)throw Error(problem)
 }
 const image=new Image(),view=meta.bufferViews[meta.images[0].bufferView],offset=bin+(view.byteOffset||0);
 const src=URL.createObjectURL(new Blob([archive.subarray(offset,offset+view.byteLength)],{type:'image/png'}));
 stage.dataset.ford='loading';
 const loaded=new Promise((ok,fail)=>{
   image.onload=()=>{URL.revokeObjectURL(src);if(stopped){ok();return}
    try{atlas.image=image;atlas.needsUpdate=true;artwork.visible=true;draw();stage.dataset.ford='ready';changed=2;ok()}
    catch(e){fail(e)}
   };
   image.onerror=()=>{URL.revokeObjectURL(src);fail(Error('Could not unpack Rainford pigment'))};
   image.src=src
 });
 return {view:canvas,kind:renderer.capabilities.isWebGL2?'gl2':'gl1',draw,resize,loaded,
   dispose(){stopped=true;atlas.dispose();renderer.dispose()}}
}

