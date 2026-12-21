import {makeFloor} from './reflection'
import {composeProduct} from './composition'
import {rigScale,setGate,optics} from './framing'
import {carPaint} from './paint'
import {strix,aorus} from './hardware'
import {boxAtlas,panels} from './print'
import {trimShoe} from './shoe'
import {offMaps,lines,studioLight} from "./media.js"
import * as T from 'three'
import {readModel} from './loader'

// Le sorgenti luminose di studio compaiono solo nella mappa di riflessione.
export function softboxes(renderer) {
  if(!studioMap)studioMap=buildMap()
  const {w,h,data}=studioMap
  const hdr=new T.DataTexture(data,w,h,T.RGBAFormat,T.HalfFloatType)
  hdr.mapping=T.EquirectangularReflectionMapping
  hdr.needsUpdate=true
  const pmrem=new T.PMREMGenerator(renderer)
  try{return pmrem.fromEquirectangular(hdr)}
  finally{pmrem.dispose();hdr.dispose()}
}
let studioMap
// Every WebGL context owns its environment texture, but the array is immutable.
function buildMap(){
  const w=512,h=256, data=new Uint16Array(w*h*4)
  const panels=[
    [-2.4,.51,.51,.048,7.7],[-2.2,.64,.52,.025,4.2],[-1.38,.26,.055,.34,4.6],
    [-.59,.77,.56,.14,4.8],[.16,.52,.15,.25,3],[1.56,1.08,1.3,.17,3.8],
    [1.71,.19,.28,.044,3.3],[2.46,.65,.38,.065,7],[2.46,.53,.38,.022,5],[2.96,.21,.03,.35,4],[-1.85,.19,.04,.48,5.1],[2.12,.2,.043,.78,7.8],[-.96,.16,.026,.64,9],[.87,.15,.036,.75,5],[.86,.13,.092,.66,1.3]
  ]
  // The rectangular softboxes are separable. Compute each edge falloff
  // once per column or row, without evaluating all 17 lamps at every texel.
  const energy=new Float32Array(w*h)
  for(let row=0;row<h;row++){
    const y=(row/h-.5)*Math.PI
    energy.fill(.045+.14*Math.max(y,0)+.13*Math.exp(-((y+.05)**2)*25),row*w,row*w+w)
  }
  const xWeight=new Float32Array(w)
  for(const [a,b,xr,yr,power] of panels){
    for(let i=0;i<w;i++)xWeight[i]=Math.max(0,Math.min(1,(1.12-Math.abs((i/w-.5)*Math.PI*2-a)/xr)*6))
    for(let row=0;row<h;row++){
      const weight=(1.12-Math.abs((row/h-.5)*Math.PI-b)/yr)*6
      if(weight<=0)continue
      for(let i=0;i<w;i++)energy[row*w+i]+=power*Math.min(weight,xWeight[i])
    }
  }
  for(let i=0;i<w*h;i++){
    const l=energy[i]
    data[4*i]=T.DataUtils.toHalfFloat(l*1.04)
    data[4*i+1]=T.DataUtils.toHalfFloat(l)
    data[4*i+2]=T.DataUtils.toHalfFloat(l*.977)
    data[4*i+3]=15360
  }
  return {w,h,data}
}

// Fixed studio lamps. The left and right halves of a lossless image hold
// the high and low bytes of the half-float RGB CubeUV atlas, respectively.
// The data is immutable and shared across the viewer, editor and exporter.
let atlas
async function decodeAtlas(){
 const image=new Image()
 image.src=studioLight;await image.decode()
 const c=document.createElement('canvas'),w=image.naturalWidth/2,h=image.naturalHeight
 if(w!==384||h!==512)throw Error('Studio map')
 c.width=2*w;c.height=h
 const g=c.getContext('2d',{willReadFrequently:true})
 g.drawImage(image,0,0)
 const src=g.getImageData(0,0,2*w,h).data
 const data=new Uint16Array(w*h*4)
 for(let row=0;row<h;row++){
  for(let col=0;col<w;col++){
   const k=4*(row*w+col),a=k+4*row*w,b=a+4*w
   data[k]=src[a]*256+src[b]
   data[k+1]=src[a+1]*256+src[b+1]
   data[k+2]=src[a+2]*256+src[b+2]
   data[k+3]=15360
  }
 }
 c.width=c.height=1
 return {w,h,data}
}
async function reflections(renderer){
 try{
  atlas??=decodeAtlas()
  const {w,h,data}=await atlas
  const texture=new T.DataTexture(data,w,h,T.RGBAFormat,T.HalfFloatType)
  texture.mapping=T.CubeUVReflectionMapping
  texture.minFilter=texture.magFilter=T.LinearFilter
  texture.colorSpace=T.LinearSRGBColorSpace
  texture.needsUpdate=true
  return {texture,dispose(){texture.dispose()}}
 }catch{
  // Preserve the original material response if WebP decoding fails.
  return softboxes(renderer)
 }
}

export async function createStudio(canvas) {
  const gl=canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power'})
  if(!gl) throw Error('WebGL2')
  const renderer=new T.WebGLRenderer({canvas,context:gl,alpha:true,antialias:true})
  renderer.setClearColor(0,0)
  const env=await reflections(renderer)
  return {renderer,env,gl,dispose(){env.dispose();renderer.dispose()}}
}

// The scan uses discontinuous, partly mirrored UV islands. Map each
// paper face in carton space and retain the original curved tabs and rim.
function cartonUV(mesh,lid){
 const geo=mesh.geometry.index?mesh.geometry.toNonIndexed():mesh.geometry
 if(geo!==mesh.geometry){mesh.geometry.dispose();mesh.geometry=geo}
 const pos=geo.attributes.position,uv=new T.BufferAttribute(new Float32Array(pos.count*2),2)
 const tri=[new T.Vector3(),new T.Vector3(),new T.Vector3()]
 const turn=new T.Matrix4().makeRotationY(-.289)
 const norm=new T.Vector3(),edge=new T.Vector3()
 for(let k=0;k<pos.count;k+=3){
  tri.forEach((v,i)=>v.fromBufferAttribute(pos,k+i).applyMatrix4(turn))
  norm.subVectors(tri[1],tri[0]).cross(edge.subVectors(tri[2],tri[0])).normalize()
  const cap=lid&&Math.abs(norm.y)>.78&&tri[0].y>1.536
  const side=Math.abs(norm.x)>Math.abs(norm.z),end=tri[0].x>0
  const [x,y,w,h]=panels[cap?'lid':side?(end?'right':'label'):'front']
  for(let i=0;i<3;i++){
   const p=tri[i]
   if(!cap&&(lid||Math.abs(norm.y)>.8)){uv.setXY(k+i,.5,.683);continue}
   // The top strip is hidden by the lid. Keep its UVs on the same
   // affine plane so interpolation stays linear across long triangles.
   const u=cap?.5+(p.x+.016)/4.4:side?.5+(p.z+.047)*(end?-1:1)/2.70:.5+(p.x+.016)*(p.z>0?1:-1)/4.32
   const v=cap?.5+(p.z+.01)/2.76:1-p.y/1.56
   uv.setXY(k+i,x+w*u,y+h*v)
  }
 }
 geo.setAttribute('uv',uv)
}

export async function makeView(canvas,model,studio=false,shared=null) {
  const hardware=shared||await createStudio(canvas)
  const {gl,renderer,env}=hardware
  const scene=new T.Scene(),camera=studio?new T.PerspectiveCamera(20,1,.2,65):null
  const rig=new T.Group()
  const key=new T.DirectionalLight('#fff9f3',1.56),rim=new T.DirectionalLight('#e4efff',3.8)
  if(env)scene.environment=env.texture
  renderer.toneMapping=T.ACESFilmicToneMapping
  renderer.toneMappingExposure=1.08
  key.position.set(4,5,2)
  rim.position.set(-4,2,-3)
  scene.add(key,rim,new T.HemisphereLight(0xf6faff,0x423e38,.5),rig)
  let podium,object,serial=0,fence=null,disposed=false
  // Back pressure for phone GPUs. Keep the most recent pointer angle while
  // the previous draw finishes instead of accumulating a queue of old poses.
  function pending(){
    if(!fence)return false
    if(gl.clientWaitSync(fence,0,0)===gl.TIMEOUT_EXPIRED)return true
    gl.deleteSync(fence);fence=null
    return false
  }
  function submitted(){
    if(fence)gl.deleteSync(fence)
    fence=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0)
  }
  function destroy(){
    if(disposed)return
    disposed=true;serial++
    if(fence){gl.deleteSync(fence);fence=null}
    podium?.dispose()
    const refs=new Set()
    scene.traverse(o=>{ if(o.geometry)refs.add(o.geometry)
      if(o.material) for(const m of [o.material].flat()){refs.add(m);for(const v of Object.values(m))if(v?.isTexture)refs.add(v)}
    })
    for(const r of refs){
      if(r.isTexture)r.image?.close?.()
      r.dispose()
    }
    if(!shared)hardware.dispose()
  }
  // A scene keeps only its current finish. The turntable shares one
  // WebGL context and one reflection map across the five products.
  const loading=new Set()
  async function fetchTexture(url,normal=false){
   const tex=await new T.TextureLoader().loadAsync(url)
   if(disposed){tex.dispose();throw Error('Viewer closed')}
   tex.flipY=false
   if(!normal)tex.colorSpace=T.SRGBColorSpace
   tex.anisotropy=Math.min(studio?4:2,renderer.capabilities.getMaxAnisotropy())
   return tex
  }
  let maps,first
  try{
   const set=[...(model.map?offMaps:[]),model.map||model.screen].filter(Boolean)
   const result=await Promise.all([readModel(model.file),...set.map(async path=>{
    const texture=await fetchTexture(path,path===offMaps[0]);loading.add(texture);return texture
   })])
   object=result.shift().scene
   first=result.pop();maps=result
  }catch(e){destroy();loading.forEach(t=>t.dispose());throw e}
  loading.clear()
  let setLED
  const bodywork=[],textile=[],anodized=[],coatings=[],screens=[]
  const rubber={value:0}
  let currentMap=null,carton,applied=-1
  const texture=async path=>{
   if(first){const ready=first;first=null;return ready}
   return fetchTexture(path)
  }
  object=composeProduct(object,model.profile,studio)
  if(model.profile==='off'){
   scene.environmentIntensity=.54;key.intensity=1.09;rim.intensity=1.64
   const [normal]=maps
   const sheet=document.createElement('canvas')
   if(document.fonts)await document.fonts.load('720 52px Inter').catch(()=>{})
   sheet.width=sheet.height=1536
   carton=new T.CanvasTexture(sheet)
   carton.colorSpace=T.SRGBColorSpace;carton.flipY=false
   carton.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy())
   object.traverse(o=>{
    if(!o.isMesh)return
    const m=o.material,k=m.name.split('_')[0]
    m.color.set(0xffffff);m.side=T.DoubleSide
    if(!trimShoe(o,rubber)){
     cartonUV(o,k==='BoxTop1')
     m.map=carton;m.roughness=.88;m.metalness=0
     return
    }
    m.normalMap=normal;m.normalScale.set(.46,.46)
    textile.push(m)
   })

  }else if(model.profile==='porsche'){
   scene.environmentIntensity=.47
   key.intensity=1.07;rim.intensity=1.36
   object.traverse(o=>{
    if(!o.isMesh)return
    const m=o.material
    if(m.name.startsWith('Body_Paint')){
     bodywork.push(carPaint(m))
    }
    if(m.name==='Metal_-_Chrome'){m.color.set('#73767c');m.roughness=.32}
    if(m.name==='material_42'){m.color.set('#646871');m.roughness=.37}
    if(m.name==='Caliper')m.color.set('#adc747')
    if(m.transparent)m.forceSinglePass=true
   })
  }else if(model.profile==='gpu'){
   setLED=strix(object)
  }else if(model.profile==='aorus'){
   setLED=aorus(object)
  }else if(model.profile==='phone'){
   const seen=new Set()
   object.traverse(o=>{
    if(!o.isMesh||seen.has(o.material))return
    const m=o.material
    seen.add(m)
    if(m.transparent)m.forceSinglePass=true
    if(m.name==='SLmJkLdkhbbuEfG'){
     m.side=T.FrontSide;m.roughness=.56;m.metalness=.59
     m.roughnessMap?.dispose();m.metalnessMap=m.roughnessMap=null
    }
    if(m.name==='BsXHDwLKqtDOfrW'){
     screens.push(m)
     m.emissiveIntensity=1.18
     m.roughness=.38
     m.clearcoat=.08
    }
    if(['SMUhrjUPCjJkPUK','hqDUrVMlYhzYusu'].includes(m.name)){
     const tone={value:new T.Color()},coat={value:0}
     m.onBeforeCompile=shader=>{
      shader.uniforms.uShell=tone;shader.uniforms.uCoat=coat
      shader.fragmentShader='uniform vec3 uShell; uniform float uCoat;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
       #include <map_fragment>
       if (diffuseColor.r>diffuseColor.g*1.35 && diffuseColor.r>.035)
        diffuseColor.rgb=mix(diffuseColor.rgb,uShell*(diffuseColor.r*.75+.13),uCoat);
      `)
     }
     coatings.push([tone,coat])
    }
    if(m.color.r>.12&&m.color.r>2*m.color.g&&!m.map)anodized.push([m,m.color.clone(),m.metalness,m.roughness,m.envMapIntensity])
   })
  }
  async function tint(i=0){
   const ticket=++serial
   if(applied===i)return true
   if(model.profile==='off'){
    const next=await texture(lines[0][i].map)
    if(ticket!==serial){next.dispose();return false}
    if(applied<0){boxAtlas(carton.image);carton.needsUpdate=true}
    rubber.value=lines[0][i].rubber
    textile.forEach(m=>{if(!m.map)m.needsUpdate=true;m.map=next})
    currentMap?.dispose();currentMap=next
   }
   if(model.profile==='phone'&&screens.length){
    const wallpaper=await texture(lines[1][i].screen)
    if(ticket!==serial){wallpaper.dispose();return false}
    for(const m of screens){if(!m.emissiveMap)m.needsUpdate=true;m.emissiveMap?.dispose();m.emissiveMap=wallpaper}
   }
   if(model.profile==='phone')for(const [m,c,metal,rough,env] of anodized){
    m.color.set(lines[1][i].light).multiplyScalar(.2+.75*c.r)
    m.metalness=i===3?.48:i===4?.82:metal
    m.roughness=i===3?.55:i===4?.39:rough
    m.envMapIntensity=i===3?.36:i===4?.68:env
   }
   for(const [tone,coat] of coatings){tone.value.set(lines[1][i].light);coat.value=1}
   for(const paint of bodywork)paint(i)
   if(setLED)setLED(lines[model.profile==='gpu'?3:4][i])
   applied=i;return true
  }
  object.traverse(o=>{if(o.isMesh)for(const m of [o.material].flat())m.dithering=!m.transparent})
  await tint(model.id)
  const bounds=new T.Box3()
  object.updateMatrixWorld(true)
  object.traverse(o=>{if(o.isMesh&&!o.material.isMeshBasicMaterial)bounds.expandByObject(o,true)})
  const size=bounds.getSize(new T.Vector3())
  const mid=bounds.getCenter(new T.Vector3())
  const unit=rigScale(model.profile,size)
  object.position.sub(new T.Vector3(mid.x,bounds.min.y,mid.z))
  if(model.profile==='off'){
   // An ambient contact patch on the actual lid, rotating with the geometry.
   const texEl=document.createElement('canvas')
   texEl.width=256;texEl.height=96
   const c=texEl.getContext('2d')
   c.filter='blur(5px)';c.fillStyle='#000d'
   c.beginPath();c.roundRect(16,12,222,72,35);c.fill()
   const tex=new T.CanvasTexture(texEl)
   const patch=new T.Mesh(new T.PlaneGeometry(4.22,1.66),new T.MeshBasicMaterial({map:tex,transparent:true,opacity:.8,depthWrite:false}))
   patch.rotation.order='YXZ';patch.rotation.set(-Math.PI/2,-.23,0)
   patch.position.set(0,1.558,0)
   object.add(patch)
  }
  rig.add(object);rig.scale.setScalar(unit)
  // Contact on the base in object space. The sole of the phone and the
  // rotated footprint of BoxBottom stay locked to the same plane at every angle.
  if(model.profile==='phone'&&!studio){
    const contact=new T.Group()
    contact.name='floor'
    const map=document.createElement('canvas')
    map.width=512;map.height=80
    const ctx=map.getContext('2d')
    for(const [blur,alpha] of [[11,.65],[4,.96]]){
     ctx.filter='blur('+blur+'px)';ctx.fillStyle='rgba(0,0,0,'+alpha+')'
     ctx.beginPath();ctx.roundRect(32,32,448,16,8);ctx.fill()
    }
    const mat=new T.MeshBasicMaterial({map:new T.CanvasTexture(map),transparent:true,depthWrite:false,opacity:.88})
    for(const phone of object.children){
     const box=new T.Box3().setFromObject(phone,true)
     const width=phone===object.children[0]?size.y*.478:size.y
     const plane=new T.Mesh(new T.PlaneGeometry(width*512/448,size.y*.24),mat)
     const c=box.getCenter(new T.Vector3()).add(object.position)
     plane.rotation.order='YXZ';plane.rotation.set(-Math.PI/2,phone.rotation.y,0)
     plane.position.set(c.x,-.0002,c.z)
     contact.add(plane)
    }
    rig.add(contact)
  }else{
    const box=model.profile==='off',car=model.profile==='porsche',board=model.profile==='aorus' 
    const width=box?4.225:size.x,depth=box?2.633:size.z
    const map=document.createElement('canvas')
    map.width=640;map.height=432
    const ctx=map.getContext('2d')
    for(const [blur,a,x,y] of [[48,.48,18,-8],[16,.58,5,0],[4,.9,1,0]]){
      ctx.fillStyle='rgba(0,0,0,'+a+')';ctx.filter='blur('+blur+'px)'
      ctx.beginPath();ctx.roundRect(160+x,108+y,320,216,box?3:65);ctx.fill()
    }
    if(board){
      // Narrow contact under the PCB edge, broader diffuse occlusion
      // towards the sockets. The old shadow used the entire heatsink depth.
      ctx.clearRect(0,0,640,432)
      for(const [blur,a,x,y,w,h] of [[40,.37,149,106,342,132],[15,.69,158,104,324,49],[3,.95,161,110,318,19],[3,.78,341,127,107,24]]){
       ctx.filter='blur('+blur+'px)';ctx.fillStyle='rgba(0,0,0,'+a+')'
       ctx.beginPath();ctx.roundRect(x,y,w,h,7);ctx.fill()
      }
    }
    if(car){
      // Four fixed contact patches underneath the wheels.
      ctx.filter='blur(3px)';ctx.fillStyle='#000'
      for(const x of [-1.35,1.38])for(const z of [-.83,.83]){
        ctx.beginPath();ctx.ellipse(320+x*320/width,216+z*216/depth,14,16,0,0,Math.PI*2);ctx.fill()
      }
    }
    const tex=new T.CanvasTexture(map)
    const plane=new T.Mesh(new T.PlaneGeometry(2*width,2*depth),new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,opacity:studio?.94:.76}))
    plane.rotation.order='YXZ';plane.rotation.set(-Math.PI/2,box?.285:0,0)
    plane.position.set(box?-.028:0,-.0002,box?-.039:0)
    const contact=new T.Group()
    contact.add(plane)
    contact.name='floor';rig.add(contact)
  }
  const {center:centerY,distance}=optics(size,unit)
  // Only studio shots need a gate. Keep a small set of support points
  // on the actual silhouette. The light/shadow planes never enter the gate.
  const supports=[],eye=new T.Vector3(),matrix=new T.Matrix4(),aim=new T.Vector3()
  if(studio){
   object.updateWorldMatrix(true,true)
   const dirs=[]
   for(let j=-2;j<=2;j++)for(let i=0;i<16;i++){
    const a=i*Math.PI/8
    dirs.push([Math.cos(a),[ -3,-.56,0,.56,3 ][j+2],Math.sin(a)])
   }
   dirs.push([0,-1,0],[0,1,0])
   const depth=new Float32Array(dirs.length).fill(-Infinity)
   for(const d of dirs)supports.push(new T.Vector3())
   object.traverse(o=>{
    if(!o.isMesh||o.material.isMeshBasicMaterial)return
    const points=o.geometry.attributes.position
    for(let i=0;i<points.count;i++){
     eye.fromBufferAttribute(points,i).applyMatrix4(o.matrixWorld)
     for(let k=0;k<dirs.length;k++){
      const d=dirs[k],v=eye.x*d[0]+eye.y*d[1]+eye.z*d[2]
      if(v>depth[k]){depth[k]=v;supports[k].copy(eye)}
     }
    }
   })
  }
  const floor=rig.getObjectByName('floor')
  // The campaign uses the same camera as the rotating viewer with a
  // centred 2:1 crop, without the shadow or the mirror.
  const still=new T.PerspectiveCamera(20,2,.2,65)
  if(!studio)podium=makeFloor(model,scene,floor,renderer)
  function film(s,tall){
   const preview=s.thumbnail
   const h=preview?preview.h:canvas.height,w=preview?preview.w:tall?Math.round(h*9/16):canvas.width
   const aspect=w/h
   renderer.setViewport(0,canvas.height-h,w,h)
   if(preview){renderer.setScissor(0,canvas.height-h,w,h);renderer.setScissorTest(true)}
   const tilt=T.MathUtils.degToRad(s.tilt),rot=T.MathUtils.degToRad(s.deg)
   const r=distance
   rig.rotation.y=rot
   // The frame follows a point in product space for detail shots.
   aim.set(...s.target).applyAxisAngle(up,rot)
   camera.position.set(aim.x,aim.y+r*Math.sin(tilt),aim.z+r*Math.cos(tilt))
   camera.lookAt(aim)
   camera.rotateZ(T.MathUtils.degToRad(s.roll))
   camera.updateMatrixWorld()
   floor.visible=s.showFloor
   let cx=0,cy=0,span
   if(s.full){
    matrix.copy(camera.matrixWorldInverse).multiply(rotation.makeRotationY(rot))
    let l=Infinity,b=Infinity,t=-Infinity,rgt=-Infinity
    for(const point of supports){
     eye.copy(point).applyMatrix4(matrix)
     const k=r/(-eye.z),x=eye.x*k,y=eye.y*k
     l=Math.min(l,x);rgt=Math.max(rgt,x);t=Math.max(t,y);b=Math.min(b,y)
    }
    const wide=(rgt-l)/aspect,high=t-b
    // A soft maximum avoids a hard change of speed at the limiting axis.
    span=Math.max(Math.pow(wide**10+high**10,.1),s.minimum)/s.fill
    cx=(l+rgt)*.5;cy=(b+t)*.5
   }else{
    // A detail has a fixed field at the focal plane, not a crop of the
    // landscape monitor. Wide reveals more context, tall follows the detail.
    span=s.field/(tall?aspect:1)
   }
   cx-=s.offset[0]*span*aspect*.5
   cy-=s.offset[1]*span*.5
   setGate(camera,r,span*aspect,span,cx,cy)
   renderer.render(scene,camera)
   if(preview)renderer.setScissorTest(false)
   if(s.monitor)submitted()
  }
  const up=new T.Vector3(0,1,0),rotation=new T.Matrix4()
  function render(deg, tilt=model.tilt, zoom=1, panX=0, panY=0, isolated=false){
    rig.rotation.y=T.MathUtils.degToRad(deg)
    if(isolated){
     const a=T.MathUtils.degToRad(tilt),size=3.025/zoom
     still.position.set(0,centerY+distance*Math.sin(a),distance*Math.cos(a))
     still.lookAt(0,centerY,0)
     setGate(still,distance,size*2,size)
     floor.visible=podium.plate.visible=false
     try{renderer.render(scene,still)}
     finally{floor.visible=podium.plate.visible=true}
    }else podium.show()
    submitted()
  }
  function resize(w,h,framing=w/h){
    renderer.setSize(w,h,false)
    if(podium){podium.resize(w,framing);return}
  }
  try{
    if(renderer.extensions.has('KHR_parallel_shader_compile'))await renderer.compileAsync(scene,podium?.camera??camera)
  }catch(error){destroy();throw error}
  return {get tone(){return applied},profile:model.profile,renderer,render,film,resize,destroy,pending,rig,scene,camera:podium?.camera??camera,key,rim,centerY,tint}
}

