import {offMaps,lines} from "./media.js"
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
  for(let i=0;i<w*h;i++) {
    const x=(i%w/w-.5)*Math.PI*2,y=(Math.floor(i/w)/h-.5)*Math.PI
    let l=.045+.14*Math.max(y,0)+.13*Math.exp(-((y+.05)**2)*25)
    for(const [a,b,xr,yr,power] of panels) {
      const t=Math.max(Math.abs(x-a)/xr,Math.abs(y-b)/yr)
      if(t<1.12) l+=power*Math.min(1,(1.12-t)*6)
    }
    data[4*i]=T.DataUtils.toHalfFloat(l*1.04)
    data[4*i+1]=T.DataUtils.toHalfFloat(l)
    data[4*i+2]=T.DataUtils.toHalfFloat(l*.977)
    data[4*i+3]=15360
  }
  return {w,h,data}
}

export async function makeView(canvas,model,studio=false) {
  const gl=canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power'})
  if(!gl) throw Error('WebGL2')
  const renderer=new T.WebGLRenderer({canvas,context:gl,alpha:true,antialias:true})
  renderer.setClearColor(0,0)
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(18,2,.1,65)
  const rig=new T.Group()
  const key=new T.DirectionalLight('#fff9f3',1.56),rim=new T.DirectionalLight('#e4efff',3.8)
  const env=softboxes(renderer)
  if(env)scene.environment=env.texture
  renderer.toneMapping=T.ACESFilmicToneMapping
  renderer.toneMappingExposure=1.08
  key.position.set(4,5,2)
  rim.position.set(-4,2,-3)
  scene.add(key,rim,new T.HemisphereLight(0xf6faff,0x423e38,.5),rig)
  let object,serial=0
  function destroy(){
    serial++
    const refs=new Set()
    scene.traverse(o=>{ if(o.geometry)refs.add(o.geometry)
      if(o.material) for(const m of [o.material].flat()){refs.add(m);for(const v of Object.values(m))if(v?.isTexture)refs.add(v)}
    })
    for(const r of refs)r.dispose()
    env?.dispose();renderer.dispose()
  }
  try{
    object=(await readModel(model.file)).scene
  }catch(e){destroy();throw e}
  // UV cells have fixed borders. Only the base colour atlas changes with the edition.
  const layout={UPPER:[0,0,3],SOLE:[3,0,3],TONGUE:[0,3,2],CERNIERA:[2,3,2],LACES:[4,3,2],LOGODX:[0,5,1],LOGOSX:[1,5,1],TIP:[2,5,1],BACK:[3,5,1],INNER:[4,5,1]}
  const textile=[],anodized=[],coatings=[],screens=[]
  const rubber={value:0}
  let currentMap=null,applied=-1
  const texture=async (url,normal=false)=>{
   const tex=await new T.TextureLoader().loadAsync(url)
   tex.flipY=false
   if(!normal)tex.colorSpace=T.SRGBColorSpace
   tex.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy())
   return tex
  }
  if(model.profile==='off'){
   const [normal,top,bottom]=await Promise.all(offMaps.map((p,i)=>texture(p,!i)))
   const remapped=new Set()
   object.traverse(o=>{
    if(!o.isMesh)return
    const m=o.material,k=m.name.split('_')[0]
    m.color.set(0xffffff);m.side=T.DoubleSide
    if(!layout[k]){
     m.map=k==='BoxTop1'?top:bottom;m.roughness=.76
     if(k==='BoxBottom1'){
       // The supplied back face points to the kraft side of the atlas.
       // Remap that island only, preserving the front lettering and end label.
       const {uv,position}=o.geometry.attributes
       for(let p=0;p<uv.count;p++){
         const x=uv.getX(p)*1280,y=uv.getY(p)*1280
         if(x>279&&x<441&&y>386&&y<832&&position.getZ(p)+.296*position.getX(p)<-1.28){
          uv.setXY(p,(989-(x-280.75)*.942)/1280,(1277-(y-389)*.985)/1280)
         }
       }
       uv.needsUpdate=true
     }
     return
    }
    const uv=o.geometry.attributes.uv,[x,y,w]=layout[k]
    if(!remapped.has(uv)){
     for(let i=0;i<uv.count;i++)uv.setXY(i,(x+uv.getX(i)*w)/6,(y+uv.getY(i)*w)/6)
     uv.needsUpdate=true;remapped.add(uv)
    }
    // Replace just the gum rubber on the sole. The stitched edge, grain,
    // normal map, coloured uppers and the metallic emblems keep their detail.
    if(k==='SOLE'){
     m.onBeforeCompile=shader=>{
      shader.uniforms.uRubber=rubber
      shader.fragmentShader='uniform float uRubber;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
       #include <map_fragment>
       vec3 albedo=diffuseColor.rgb;
       float gum=smoothstep(.04,.23,(albedo.r-albedo.b)/max(.028,albedo.r));
       float grain=dot(albedo,vec3(.3,.56,.14));
       vec3 finish=uRubber>0.0?vec3(.69,.69,.685)*clamp(.65+grain,.57,1.27):
                                 vec3(.022,.022,.024)*clamp(.53+grain*1.6,.36,1.7);
       diffuseColor.rgb=mix(albedo,finish,gum*abs(uRubber));
      `)
     }
    }
    m.normalMap=normal;m.normalScale.set(.46,.46)
    m.roughness=k==='SOLE'?.77:k.startsWith('LOGO')?.39:.67
    m.metalness=k.startsWith('LOGO')?.15:.02;textile.push(m)
   })
  }else if(model.profile==='phone'){
   const seen=new Set()
   object.traverse(o=>{
    if(!o.isMesh||seen.has(o.material))return
    const m=o.material
    seen.add(m)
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
    if(m.color.r>.12&&m.color.r>2*m.color.g&&!m.map)anodized.push([m,m.color.clone()])
   })
  }
  async function tint(i=0){
   const ticket=++serial
   if(applied===i)return true
   if(model.profile==='off'){
    const next=await texture(lines[0][i].map)
    if(ticket!==serial){next.dispose();return false}
    rubber.value=lines[0][i].rubber
    textile.forEach(m=>{m.map=next;m.needsUpdate=true})
    currentMap?.dispose();currentMap=next
   }
   if(model.profile==='phone'&&screens.length){
    const wallpaper=await texture(lines[1][i].screen)
    if(ticket!==serial){wallpaper.dispose();return false}
    for(const m of screens){m.emissiveMap?.dispose();m.emissiveMap=wallpaper;m.needsUpdate=true}
   }
   if(model.profile==='phone')for(const [m,c] of anodized){
    if(i===0)m.color.copy(c)
    else m.color.set(lines[1][i].light).multiplyScalar(.3+.81*c.r)
   }
   for(const [tone,coat] of coatings){tone.value.set(lines[1][i].light);coat.value=i?1:0}
   applied=i;return true
  }
  object.traverse(o=>{if(o.isMesh)for(const m of [o.material].flat())m.dithering=!m.transparent})
  await tint(model.id)
  const bounds=new T.Box3().setFromObject(object,true),size=bounds.getSize(new T.Vector3())
  const mid=bounds.getCenter(new T.Vector3())
  const unit=Math.min(4.7/Math.max(size.x,size.z),(model.profile==='off'?1.72:2.12)/size.y)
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
  {
    const box=model.profile==='off'
    const width=box?4.225:size.x,depth=box?2.633:size.z
    const map=document.createElement('canvas')
    map.width=640;map.height=432
    const ctx=map.getContext('2d')
    for(const [blur,a,x,y] of [[48,.48,18,-8],[16,.58,5,0],[4,.9,1,0]]){
      ctx.fillStyle='rgba(6,4,5,'+a+')';ctx.filter='blur('+blur+'px)'
      ctx.beginPath();ctx.roundRect(160+x,108+y,320,216,box?3:65);ctx.fill()
    }
    const tex=new T.CanvasTexture(map)
    const plane=new T.Mesh(new T.PlaneGeometry(2*width,2*depth),new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,opacity:.94}))
    plane.rotation.order='YXZ';plane.rotation.set(-Math.PI/2,box?.285:0,0)
    plane.position.set(box?-.028:0,-.0002,box?-.039:0)
    const contact=new T.Group()
    contact.add(plane)
    contact.name='floor';rig.add(contact)
  }
  const centerY=size.y*unit*.5
  // Project the corners of each actual mesh in rig space. Shadows are excluded.
  // Compute once per load and reuse for every camera move, pose and colour.
  const corners=[],eye=new T.Vector3(),matrix=new T.Matrix4()
  if(studio){
   object.updateWorldMatrix(true,true)
   const inv=rig.matrixWorld.clone().invert()
   object.traverse(o=>{
    if(!o.isMesh||o.material.isMeshBasicMaterial)return
    const g=o.geometry
    if(!g.boundingBox)g.computeBoundingBox()
    const {min,max}=g.boundingBox
    const local=inv.clone().multiply(o.matrixWorld)
    for(const x of [min.x,max.x])for(const y of [min.y,max.y])for(const z of [min.z,max.z])
     corners.push(new T.Vector3(x,y,z).applyMatrix4(local))
   })
  }
  function aperture(tall,zoom){
   const {width:w,height:h}=canvas
   if(!tall){
    renderer.setViewport(0,0,w,h)
    camera.aspect=16/9;camera.fov=T.MathUtils.radToDeg(2*Math.atan(3.025/(9.35*camera.aspect)))
    camera.updateProjectionMatrix();return
   }
   const pw=Math.round(h*9/16)
   renderer.setViewport(0,0,pw,h)
   camera.updateMatrixWorld();rig.updateMatrixWorld()
   matrix.multiplyMatrices(camera.matrixWorldInverse,rig.matrixWorld)
   let left=Infinity,right=-Infinity,bottom=Infinity,top=-Infinity
   for(const p of corners){
    eye.copy(p).applyMatrix4(matrix)
    const x=eye.x/-eye.z,y=eye.y/-eye.z
    left=Math.min(left,x);right=Math.max(right,x)
    bottom=Math.min(bottom,y);top=Math.max(top,y)
   }
   const aspect=pw/h,fill=.825+.083*Math.tanh((zoom-1)*3)
   const span=Math.max((right-left)/aspect,top-bottom)/fill
   camera.aspect=aspect;camera.fov=T.MathUtils.radToDeg(2*Math.atan(span*.5))
   camera.updateProjectionMatrix()
   camera.projectionMatrix.elements[8]=(right+left)/(span*aspect)
   camera.projectionMatrix.elements[9]=(top+bottom)/span-.018
   camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()
  }
  function render(deg, tilt=13, zoom=1, panX=0, panY=0, isolated=false, tall=false){
    const ang=T.MathUtils.degToRad(tilt),r=9.35/zoom
    camera.position.set(panX,centerY+r*Math.sin(ang)+panY,r*Math.cos(ang))
    camera.lookAt(panX,centerY+panY,0)
    rig.rotation.y=T.MathUtils.degToRad(deg)
    rig.getObjectByName("floor").visible=!isolated
    if(studio)aperture(tall,zoom)
    renderer.render(scene,camera)
    // Project the base and the edge of its orbit through the exact same camera as the model.
    const bottom=new T.Vector3().project(camera)
    const radius=model.profile==='phone'?.65:1.52
    const near=new T.Vector3(0,0,radius).project(camera)
    const far=new T.Vector3(0,0,-radius).project(camera)
    const end=new T.Vector3(radius,0,0).project(camera)
    return {cx:(bottom.x+1)*50,cy:(1-bottom.y)*50,ry:Math.abs(near.y-far.y)*25,rx:Math.abs(end.x-bottom.x)*50}

  }
  function resize(w,h,framing=w/h){
    renderer.setSize(w,h,false);camera.aspect=w/h
    camera.fov=T.MathUtils.radToDeg(2*Math.atan(3.025/(9.35*framing)))
    camera.updateProjectionMatrix()
  }
  if(renderer.extensions.has('KHR_parallel_shader_compile'))await renderer.compileAsync(scene,camera)
  return {get tone(){return applied},profile:model.profile,renderer,render,resize,destroy,rig,scene,camera,key,rim,centerY,tint}
}

