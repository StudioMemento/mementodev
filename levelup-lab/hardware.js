import * as T from 'three'

// In model space the light bar runs along X. Map its diffuser independently
// of the steel enclosure, with a second, depth-tested halo above the slot.
function strip(assembly, length, height, point, turn, mask, gain){
 const plane=new T.PlaneGeometry(length,height)
 const material=new T.MeshBasicMaterial({map:mask,transparent:true,opacity:gain,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false})
 const glow=new T.Mesh(plane,material)
 glow.name='Light spill';glow.position.set(...point);glow.rotation.z=turn
 glow.renderOrder=3
 assembly.add(glow)
}
function texture(w,h){
 const el=document.createElement('canvas')
 el.width=w;el.height=h
 const tex=new T.CanvasTexture(el)
 tex.colorSpace=T.SRGBColorSpace
 return tex
}
function spectrum(ctx,w,color,offset){
 if(color)return color
 const gradient=ctx.createLinearGradient(0,0,w,0)
 const colors=['#ff184b','#ff6224','#feba1f','#40ff9f','#00dfff','#416aff','#a743ff','#f421cb']
 colors.forEach((c,j)=>gradient.addColorStop(j/(colors.length-1),colors[(j+offset)%colors.length]))
 return gradient
}
function diffuse(map,color,offset=0){
 const {width:w,height:h}=map.image,c=map.image.getContext('2d')
 c.clearRect(0,0,w,h)
 c.fillStyle=spectrum(c,w,color,offset)
 c.fillRect(0,0,w,h)
 c.globalCompositeOperation='destination-in'
 const g=c.createLinearGradient(0,0,0,h)
 for(const [p,a] of [[0,0],[.18,.05],[.37,.35],[.5,.9],[.63,.35],[.82,.05],[1,0]])g.addColorStop(p,'rgba(255,255,255,'+a+')')
 c.fillStyle=g;c.beginPath();c.roundRect(0,0,w,h,h*.49);c.fill()
 c.clearRect(0,0,1,h);c.globalCompositeOperation='source-over'
 map.needsUpdate=true
}
// The source batches the I/O plate with the cooler, the two connector
// rows together and the power sockets with the trim. Split only the index
// ranges. The shared positions, normals and UVs stay on the original mesh.
function finishFaces(mesh,root,select,material){
 const g=mesh.geometry,idx=g.index.array,base=[],inset=[]
 const local=new T.Matrix4().copy(root.matrixWorld).invert().multiply(mesh.matrixWorld)
 const p=g.attributes.position
 const points=Array.from({length:p.count},(_,i)=>new T.Vector3().fromBufferAttribute(p,i).applyMatrix4(local))
 for(let i=0;i<idx.length;i+=3){
  const tri=[idx[i],idx[i+1],idx[i+2]]
  if(select(tri.map(j=>points[j])))inset.push(...tri)
  else base.push(...tri)
 }
 if(!inset.length){material.dispose();return}
 g.setIndex(base.concat(inset))
 g.clearGroups()
 g.addGroup(0,base.length,0);g.addGroup(base.length,inset.length,1)
 mesh.material=[mesh.material,material]
}
// Test vertices in the unposed GLB frame. The long lower row is PCIe.
function connectorFinish(){
 return new T.MeshStandardMaterial({name:'Connector housing',color:'#686b71',metalness:0,roughness:.79,envMapIntensity:.42,side:T.DoubleSide})
}
function darkenVent(mesh,root){
 finishFaces(mesh,root,face=>{
  const cut=face.every(v=>v.y>.231&&v.x>1.019&&v.x<1.149&&v.z>-.132&&v.z<.143)
   &&face.some(v=>v.y<.24)&&face.some(v=>v.y>.25)
  const lip=face.every(v=>v.y>.25&&v.x>1.018&&v.x<1.12&&v.z>.47&&v.z<.606)
  return cut||lip
 },new T.MeshBasicMaterial({name:'Vent lining',color:0x030304,toneMapped:false,side:T.DoubleSide}))
}
export function strix(object){
 object.updateMatrixWorld(true)
 const bar=texture(1024,64),halo=texture(512,96)
 const emblem=texture(256,4)
 object.traverse(o=>{
  if(!o.isMesh)return
  const m=o.material
  switch(m.name){
   case 'ROGSTRIX':{
    // The small front badge shared the exact depth of the bezel. Only
    // lift those letters, along the outward normal in quantized units.
    const p=o.geometry.attributes.position
    for(let i=0;i<p.count;i++)if(p.getY(i)<100&&p.getX(i)>10000&&p.getZ(i)>6400){
     p.setY(i,p.getY(i)-9)
    }
    p.needsUpdate=true
    m.polygonOffset=true;m.polygonOffsetFactor=-1;m.polygonOffsetUnits=-1
    break
   }
   case 'Gold':
    m.name='PCIe gold';m.color.set('#e5ad38');m.metalness=.83;m.roughness=.32;m.envMapIntensity=1.2
    m.emissive.set(0)
    finishFaces(o,object,face=>face.every(v=>v.z>.53),connectorFinish())
    break
   case 'Case':case 'PLATE':
    m.color.set(m.name==='Case'?'#272931':'#191b20');m.metalness=.53;m.roughness=.42
    if(m.name==='Case')darkenVent(o,object)
    break
   case 'Fan':m.color.set('#1e2025');m.metalness=.59;m.roughness=.48;m.envMapIntensity=.6;break
   // The source groups the heat pipes under metalbolt. Limit their reflected
   // light through the vents independently from the fan hubs and housing.
   case 'Curve.091__0':case 'Plastic':case 'black_plastic':case 'metalbolt':
    m.color.set('#0c0d0f')
    m.metalness=0;m.roughness=1;m.envMapIntensity=0
    m.onBeforeCompile=shader=>{
     shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
       outgoingLight=min(outgoingLight*.025,vec3(.00036));
       #include <opaque_fragment>
     `)
    }
    if(m.name==='Plastic')finishFaces(o,object,face=>face.every(v=>v.x>.5&&v.z>.36),connectorFinish())
    break
   case 'Blackmetal':case 'radiator':
    m.map=null;m.metalness=0;m.color.set('#070709');m.roughness=1;m.envMapIntensity=0
    m.onBeforeCompile=shader=>{
     shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
       outgoingLight=min(outgoingLight,vec3(.0019));
       #include <opaque_fragment>
     `)
    }
    if(m.name==='radiator')finishFaces(o,object,face=>face.every(v=>v.x< -1.384),
      new T.MeshStandardMaterial({name:'I/O bracket',color:'#c4c9cf',metalness:.86,roughness:.36,envMapIntensity:1.04,side:T.DoubleSide}))
    break
   case 'ROGtextur':m.color.set('#52565d');m.roughness=.51;m.metalness=.39;break
   
   case 'ROGlogo':{
    // One light run across the whole cut-out, including its separated strokes.
    const g=o.geometry,pos=g.getAttribute('position'),uv=[]
    g.computeBoundingBox()
    const {min,max}=g.boundingBox
    for(let i=0;i<pos.count;i++)uv.push(.01+.98*(max.x-pos.getX(i))/(max.x-min.x),.5)
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    m.color.set('#1a1b20');m.emissive.set(0xffffff);m.emissiveIntensity=1.65;m.emissiveMap=emblem
    break
   }
   case 'RGBplate':{
    o.geometry.setAttribute('uv',new T.Float32BufferAttribute([0,1,1,1,1,0,0,0],2))
    m.color.set('#08090d');m.roughness=.52;m.emissiveMap=bar
    m.emissive.set(0xffffff);m.emissiveIntensity=2.2
    m.side=T.DoubleSide
    break
   }
  }
 })
 // The black baffle ends behind the frame and leaves the fans, I/O
 // bracket and backplate in front. Suppress the low-detail heat pipes.
 const baffle=new T.Mesh(new T.BoxGeometry(2.72,.321,.991),new T.MeshBasicMaterial({color:0x030304,toneMapped:false}))
 baffle.name='Radiator backing';baffle.position.set(.052,.015,.006);object.add(baffle)
 strip(object,2.64,.52,[.07,-.113,.612],0,halo,.76)
 return finish=>{
  const color=finish.id?finish.light:null
  const ctx=bar.image.getContext('2d')
  ctx.fillStyle=spectrum(ctx,1024,color,0);ctx.fillRect(0,0,1024,64)
  ctx.fillStyle='rgba(12,13,16,.47)'
  for(let x=-32;x<1080;x+=27){
   ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x+7,0);ctx.lineTo(x-23,64);ctx.lineTo(x-30,64);ctx.fill()
  }
  ctx.fillStyle='#ffffff45';ctx.fillRect(0,5,1024,4);ctx.fillRect(0,55,1024,3)
  bar.needsUpdate=true
  diffuse(halo,color)
  const badge=emblem.image.getContext('2d')
  badge.fillStyle=spectrum(badge,256,color,0);badge.fillRect(0,0,256,4)
  emblem.needsUpdate=true
 }
}

export function aorus(object){
 const top=texture(256,64),side=texture(512,64)
 // The original atlas already contains the two luminous inlays. Retain the
 // etched letters and crystal facets as an intensity mask; ignore the CPU.
 const hue={value:new T.Color()},rainbow={value:1}
 object.traverse(o=>{
  if(!o.isMesh)return
  const m=o.material
  if(m.name==='Material.035'){
   m.emissive.set(0);m.emissiveIntensity=0
   m.onBeforeCompile=shader=>{
    shader.uniforms.uHue=hue;shader.uniforms.uRGB=rainbow
    shader.fragmentShader='uniform vec3 uHue; uniform float uRGB;\n'+shader.fragmentShader.replace('#include <emissivemap_fragment>',`
     vec2 st=vMapUv;
     vec3 ink=diffuseColor.rgb;
     float peak=max(max(ink.r,ink.g),ink.b);
     float region=max(step(.825,st.x),step(st.x,.255)*step(.78,st.y));
     float led=region*smoothstep(.018,.21,peak-min(ink.r,min(ink.g,ink.b)));
     vec3 band=.5+.5*cos(6.283185*(vec3(.0,.667,.333)+st.y*1.63+st.x*.58));
     vec3 rgb=mix(uHue,band*band,uRGB);
     diffuseColor.rgb=mix(ink,vec3(.018),led);
     totalEmissiveRadiance+=led*rgb*(.45+3.45*peak);
    `)
   }
  }
  if(['Material.036','Material.032'].includes(m.name))m.color.multiplyScalar(.60)
 })
 strip(object,.69,.27,[-1.126,1.116,.545],-.76,top,.48)
 strip(object,1.36,.32,[2.192,-1.996,-.051],Math.PI/2,side,.72)
 return finish=>{
  const color=finish.id?finish.light:null
  hue.value.set(finish.light);rainbow.value=color?0:1
  diffuse(top,color,3);diffuse(side,color,5)
 }
}
