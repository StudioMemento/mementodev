import * as T from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'

// Le sorgenti luminose di studio compaiono solo nella mappa di riflessione.
export function softboxes(renderer) {
  const w=512,h=256, data=new Uint16Array(w*h*4)
  const panels=[
    [-2.4,.51,.51,.048,7.7],[-2.2,.64,.52,.025,4.2],[-1.38,.26,.055,.34,4.6],
    [-.59,.77,.56,.14,4.8],[.16,.52,.15,.25,3],[1.56,1.08,1.3,.17,3.8],
    [1.71,.19,.28,.044,3.3],[2.46,.65,.38,.065,7],[2.46,.53,.38,.022,5],[2.96,.21,.03,.35,4]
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
  const hdr=new T.DataTexture(data,w,h,T.RGBAFormat,T.HalfFloatType)
  hdr.mapping=T.EquirectangularReflectionMapping
  hdr.needsUpdate=true
  const pmrem=new T.PMREMGenerator(renderer)
  const rt=pmrem.fromEquirectangular(hdr)
  pmrem.dispose(); hdr.dispose()
  return rt
}

export async function makeView(canvas,model) {
  const gl=canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power'})
  if(!gl) throw Error('WebGL2')
  const renderer=new T.WebGLRenderer({canvas,context:gl,alpha:true,antialias:true})
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(18,2,.1,65)
  const rig=new T.Group()
  const key=new T.DirectionalLight('#fff8eb',2.2),rim=new T.DirectionalLight('#ffbb93',3.8)
  const env=softboxes(renderer)
  scene.environment=env.texture
  renderer.toneMapping=T.ACESFilmicToneMapping
  renderer.toneMappingExposure=1.08
  key.position.set(4,5,2)
  rim.position.set(-4,2,-3)
  scene.add(key,rim,new T.HemisphereLight(0xfffaf5,0x423429,.54),rig)
  let object
  function destroy(){
    const refs=new Set()
    scene.traverse(o=>{ if(o.geometry)refs.add(o.geometry)
      if(o.material) for(const m of [o.material].flat()){refs.add(m);for(const v of Object.values(m))if(v?.isTexture)refs.add(v)}
    })
    for(const r of refs)r.dispose()
    env.dispose();renderer.dispose()
  }
  try{
    object=(await new GLTFLoader().loadAsync(model.file)).scene
  }catch(e){destroy();throw e}
  if(model.profile==='auren') finishAuren(object)
  const bounds=new T.Box3().setFromObject(object,true),size=bounds.getSize(new T.Vector3())
  const mid=bounds.getCenter(new T.Vector3())
  const unit=Math.min(4.7/Math.max(size.x,size.z),2.12/size.y)
  object.position.sub(new T.Vector3(mid.x,bounds.min.y,mid.z))
  rig.add(object);rig.scale.setScalar(unit)
  const centerY=size.y*unit*.5
  function render(deg, tilt=13, zoom=1, panX=0, panY=0){
    const ang=T.MathUtils.degToRad(tilt),r=9.35/zoom
    camera.position.set(panX,centerY+r*Math.sin(ang)+panY,r*Math.cos(ang))
    camera.lookAt(panX,centerY+panY,0)
    rig.rotation.y=T.MathUtils.degToRad(deg)
    renderer.render(scene,camera)
    // Project the base and the edge of its orbit through the exact same camera as the model.
    const bottom=new T.Vector3().project(camera)
    const edge=new T.Vector3(0,0,model.profile==='lvx'?2.04:1.55).project(camera)
    return {cy:(1-bottom.y)*50, ry:Math.abs(bottom.y-edge.y)*50, rx:(model.profile==='lvx'?2.04:1.55)*zoom/6.05*100}

  }
  function resize(w,h){
    renderer.setSize(w,h,false);camera.aspect=w/h
    camera.fov=T.MathUtils.radToDeg(2*Math.atan(3.025/(9.35*camera.aspect)))
    camera.updateProjectionMatrix()
  }
  return {renderer,render,resize,destroy,rig,scene,camera,key,rim,centerY}
}

export function finishAuren(object,index=0) {
  // Restore the left-to-right print of the original UV map.
  object.scale.z=-Math.abs(object.scale.z)
  object.traverse(m=>{
    if(!m.isMesh)return
    const a=m.material
    if(a.name==='CAP_CHROME'){a.metalness=.87;a.roughness=.235;a.color.set(['#ffe0ab','#efe1ff','#ece59e'][index])}
    if(a.name==='BOTTIGLIA_DARK_CHROME'){
      a.metalness=.49;a.roughness=.19;a.color.set(['#9b480f','#4e305e','#46512a'][index]);a.clearcoat=.88
    }
  })
}
