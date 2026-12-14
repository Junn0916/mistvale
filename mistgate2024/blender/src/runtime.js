// Two local Blender GLBs, without dependences on a CDN or the presentation cameras.
 const pigmentResources=[];
 function fieldAsset(key,folioBytes,atFront,ready){
  const archive=Uint8Array.from(atob(folioBytes),ch=>ch.charCodeAt(0)),chunks=new DataView(archive.buffer),
        size=chunks.getUint32(12,true),binAt=28+size;
  if(chunks.getUint32(0,true)!==0x46546c67||chunks.getUint32(4,true)!==2||
    chunks.getUint32(8,true)!==archive.length||chunks.getUint32(binAt-4,true)!==0x004e4942)throw Error('Invalid field model');
  const meta=JSON.parse(new TextDecoder().decode(archive.subarray(20,20+size)));
  const part=meta.meshes[0].primitives[0];
  function attribute(i){
    const row=meta.accessors[i],view=meta.bufferViews[row.bufferView];
    const Arr=row.componentType===5126?Float32Array:row.componentType===5123?Uint16Array:null,
          lanes=({SCALAR:1,VEC2:2,VEC3:3})[row.type];
    if(!Arr||!lanes||view.buffer!==0||view.byteStride||row.sparse||row.count*lanes*Arr.BYTES_PER_ELEMENT>view.byteLength)throw Error('Unsupported field attribute');
    return new T.BufferAttribute(new Arr(archive.buffer,binAt+(view.byteOffset||0)+(row.byteOffset||0),row.count*lanes),lanes)
  }
  const form=new T.BufferGeometry();
  form.setIndex(attribute(part.indices));
  for(const [n,type] of [['position','POSITION'],['normal','NORMAL'],['uv','TEXCOORD_0']])form.setAttribute(n,attribute(part.attributes[type]));
  const folio=new T.Texture();folio.flipY=false;folio.minFilter=T.LinearMipmapLinearFilter;
  // A brushwork folio contains unlit pigments only. Web light, grass movement, distance
  // haze and the near-object soft cutaway remain shared with the rest of the clearing.
  const choosePaint=atFront?
   'v=uv.y<.478?(uv.x<.704?5.:uv.y<.19?2.:1.):1.;':
   'float tag=floor(4.*uv.x)+4.*floor(4.*(1.-uv.y));v=tag==0.||tag==12.?1.:tag==1.||tag==2.||tag==13.?0.:tag==9.||tag==11.?4.:tag>=14.?2.:3.;';
  const custom=new T.ShaderMaterial({
   uniforms:{...shared,folio:{value:folio}},defines:atFront?{CURTAIN:1}:{},transparent:atFront,depthWrite:true,side:T.DoubleSide,
   vertexShader:shaderVertex.replace('attribute vec3 tint;', 'varying vec2 folioUV;')
       .replace('attribute vec2 accent;','').replace('v=accent.x;', choosePaint+'folioUV=uv;')
       .replace(/if\(v>1\.5&&v<2\.5\)[^;]+;/,'').replace('c=tint;', 'c=vec3(1.);'),
   fragmentShader:'varying vec2 folioUV;uniform sampler2D folio;\n'+shaderFragment
       .replace('vec3 paint=c;', 'vec3 paint=texture2D(folio,folioUV).rgb;')
  });
  custom.forceSinglePass=true;
  const obj=new T.Mesh(form,custom);obj.name=meta.nodes[0].name+' • Blender';
  if(atFront)obj.renderOrder=10;
  const photo=new Image(), page=meta.images[meta.textures[meta.materials[0].pbrMetallicRoughness.baseColorTexture.index].source],
     ref=meta.bufferViews[page.bufferView],from=binAt+(ref.byteOffset||0),
     uri=URL.createObjectURL(new Blob([archive.subarray(from,from+ref.byteLength)],{type:'image/png'}));
  stage.dataset[key]='loading';pigmentResources.push(folio,custom,form);
  return new Promise(resolve=>{
    photo.onload=()=>{
     URL.revokeObjectURL(uri);
     if(backend?.view!==canvas){resolve();return}
     try{
      folio.image=photo;folio.needsUpdate=true;
      ready(obj);catalog[key]=obj;stats[key]=form.index.count/3;
      stage.dataset[key]='ready';changed=2
     }finally{resolve()}
    };
    photo.onerror=()=>{URL.revokeObjectURL(uri);if(backend?.view===canvas)stage.dataset[key]='fallback';resolve()};
    photo.src=uri
  })
 }
 const loaded=Promise.all([
  fieldAsset('bank','/* GLB64 */',true,obj=>{
   const skip=3*128*3, old=catalog.shoal.geometry;
   if(old.attributes.position.count<=skip)throw Error('Bank bounds');
   old.setDrawRange(skip,old.attributes.position.count-skip);
   stats.shoal-=skip/3;catalog.shoal.add(obj)
  }),
  fieldAsset('signal','/* SIGNAL64 */',false,obj=>{
   const old=catalog.station;
   old.geometry.setDrawRange(0,0);old.frustumCulled=false;stats.station=0;
   old.add(obj);catalog.gatewoods.visible=false
  })
 ]).then(()=>{if(backend?.view===canvas)draw()});

