import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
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
    object=(await readModel(model.file)).scene
  }catch(e){destroy();throw e}
  if(model.profile==='auren') finishAuren(object,model.scent)
  const bounds=new T.Box3().setFromObject(object,true),size=bounds.getSize(new T.Vector3())
  const mid=bounds.getCenter(new T.Vector3())
  const unit=Math.min(4.7/Math.max(size.x,size.z),(model.profile==='lvx'?1.76:2.12)/size.y)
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
    const radius=model.profile==='lvx'?2.04:1.55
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
  const tint=i=>{if(model.profile==='auren')finishAuren(object,i)}
  return {renderer,render,resize,destroy,rig,scene,camera,key,rim,centerY,tint}
}

// The shoulders and polished foot follow the original GLB's dimensions.
// Local distances approximate the liquid seen through the thick glass, avoiding
// another full-resolution transmission pass on each of the mobile canvases.
function cutGlass(mesh) {
  const mat=mesh.material
  const shade={value:new T.Color()}
  mat.userData.tint=shade
  const body=new RoundedBoxGeometry(.14024,.22188,.29436,7,.0146)
  body.translate(0,0,.1485)
  mesh.geometry.dispose();mesh.geometry=body
  mat.metalness=.92;mat.roughness=.123;mat.clearcoat=1;mat.clearcoatRoughness=.072
  mat.color.set('#645349')
  mat.onBeforeCompile=shader=>{
   shader.uniforms.uHue=shade
   shader.vertexShader='varying vec3 vBody;\n'+shader.vertexShader.replace('#include <begin_vertex>',
    '#include <begin_vertex>\n vBody=vec3(position.xy,position.z-.1485)/vec3(.07012,.11094,.14718);')
   shader.fragmentShader='varying vec3 vBody;uniform vec3 uHue;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
     vec3 q=abs(vBody);
     float lateral=min(q.x,q.y);
     float y=vBody.z;
     float facing=clamp(dot(normal,normalize(vViewPosition)),0.,1.);
     float rim=pow(1.-facing,2.);
     vec2 cavity=vec2(lateral-.82,abs(y-.022)-.80);
     float sd=length(max(cavity,0.))+min(max(cavity.x,cavity.y),0.)-.053;
     float edge=1.-smoothstep(-.012,.013,sd);
     float base=smoothstep(-1.,-.928,y)*(1.-smoothstep(-.926,-.81,y));
     float strip=exp(-abs(sd+.013)*81.);
     float crown=exp(-abs(y-.806)*120.);
     float warm=(.12+pow(max(0.,1.-lateral),2.)*.19+pow(max(0.,-y),2.)*.65);
     vec3 liquid=uHue*(edge*warm + .13*rim+.046+1.12*strip+.57*crown*edge);
     vec3 foot=mix(uHue,vec3(1.,.89,.71),.58)*base*(.24+1.95*pow(lateral,3.));
     outgoingLight=outgoingLight*(.59+.87*rim)+liquid+foot;
     #include <opaque_fragment>
   `)
  }
}
export function finishAuren(object,index=0) {
  object.scale.z=-Math.abs(object.scale.z)
  const gold=['#ffd08d','#e3d9fc','#e4df94'][index]
  let cap
  object.traverse(m=>{
    if(!m.isMesh)return
    const a=m.material
    if(a.name==='CAP_CHROME'||a.name==='BAND'){
      a.metalness=.97;a.roughness=a.name==='BAND'?.14:.24;a.color.set(gold)
      if(a.name==='CAP_CHROME')cap=m
    }
    if(a.name==='BOTTIGLIA_DARK_CHROME'){
      if(!a.userData.tint)cutGlass(m)
      a.userData.tint.value.set(['#ff8b23','#bb70fc','#c4dc34'][index])
    }
    if(a.name==='ETICHETTA_AUREN'){
      a.roughness=.78;a.metalness=.85;a.map.anisotropy=4
    }
  })
  if(cap&&!cap.children.length){
   const mat=new T.MeshStandardMaterial({name:'BAND',color:gold,metalness:.97,roughness:.14})
   for(const h of [.3065,.3105,.383]){
    const band=new T.Mesh(new T.TorusGeometry(.04645,.00087,8,68),mat)
    band.position.z=h;cap.add(band)
   }
  }
}
