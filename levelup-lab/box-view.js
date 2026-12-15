import * as T from 'three'
import {readModel} from './loader'
import {fold,assembly} from './carton'
import {finishAuren,softboxes} from './turntable'
import {models} from './media'

const vec=a=>new T.Vector3(...a)
const mix=T.MathUtils.lerp, smooth=(t,a,b)=>T.MathUtils.smoothstep(t,a,b)
// Make an actual 0.4 mm sheet. Each panel keeps its two paper faces and
// cut edges, and moves as a rigid body about the crease shared with its parent.
function stock(face,outer){
 const pts=face.poly.map(([x,y])=>new T.Vector2(x*face.w,y*face.h))
 const geo=new T.ExtrudeGeometry(new T.Shape(pts),{depth:.04,bevelEnabled:false})
 geo.translate(0,0,-.02)
 const {position:p,uv,normal}=geo.attributes
 geo.clearGroups()
 for(let i=0;i<p.count;i++){
  const n=normal.getZ(i)
  // Reading direction on the outer face, as seen from outside the sleeve.
  const x=p.getX(i)/face.w,y=p.getY(i)/face.h
  uv.setXY(i,outer<0?x:1-x,1-y)
  if(i%3===0){
   const material=Math.abs(n)<.5?2:n*outer>0?0:1
   const previous=geo.groups[geo.groups.length-1]
   if(previous?.materialIndex===material)previous.count+=3
   else geo.addGroup(i,3,material)
  }
 }
 return geo
}
export async function makeCarton(el){
 const gl=el.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power'})
 if(!gl)throw Error('WebGL2')
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-16,16,14,-14,.1,180)
 const renderer=new T.WebGLRenderer({canvas:el,context:gl,alpha:true,antialias:true})
 const env=softboxes(renderer)
 scene.environment=env.texture;scene.environmentIntensity=.38
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
 const key=new T.DirectionalLight('#fff4e8',1.72)
 key.position.set(-11,27,17);key.castShadow=true;key.shadow.mapSize.set(1024,1024)
 Object.assign(key.shadow.camera,{left:-24,right:24,top:24,bottom:-24,near:.1,far:78})
 key.shadow.camera.updateProjectionMatrix();key.shadow.normalBias=.023
 const fill=new T.DirectionalLight('#ffe9ca',1.02)
 fill.position.set(6,-18,8)
 scene.add(key,fill,new T.HemisphereLight('#fff9ec','#fff6f2',1.3))
 const table=new T.Mesh(new T.PlaneGeometry(90,90),new T.ShadowMaterial({opacity:.43}))
 table.rotation.x=-Math.PI*.5;table.position.y=-.028;table.receiveShadow=true;scene.add(table)
 const edge=new T.MeshStandardMaterial({color:'#bc9e72',roughness:1})
 const blank=fold(0)
 const sheets=blank.map((panel,i)=>{
  const side=-Math.sign(vec(panel.u).cross(vec(panel.v)).y)
  const m=new T.Mesh(stock(panel,side),[])
  m.userData.ink=i===2?'back':panel.material
  m.matrixAutoUpdate=false;m.receiveShadow=true;m.castShadow=true;scene.add(m)
  return m
 })
 let materials={},bottle,dead=false,state
 const disposePaper=()=>Object.values(materials).forEach(m=>{m.map.dispose();m.dispose()})
 const releaseGlass=g=>g.traverse(m=>{if(m.isMesh){m.geometry.dispose();m.material.dispose();m.material.map?.dispose()}})
 let theme=0
 function paper(texture,index){
  disposePaper();theme=index
  materials=Object.fromEntries(Object.entries(texture).map(([k,c])=>{
   const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
   const mat=new T.MeshStandardMaterial({map,roughness:k==='inside'?.97:.81,metalness:0})
   // Extract the warm foil from the printed artwork. The paper stays diffuse
   // when the user turns the box under the softboxes.
   if(k!=='inside'&&k!=='tab')mat.onBeforeCompile=shader=>{
    const tag='#include <metalnessmap_fragment>'
    shader.fragmentShader=shader.fragmentShader.replace(tag,tag+`
     float foil = smoothstep(.19,.62,diffuseColor.r) * smoothstep(.10,.31,diffuseColor.g)
                  * (1.-smoothstep(.76,1.,diffuseColor.b/max(.01,diffuseColor.r)));
     metalnessFactor=mix(.025,.73,foil);
     roughnessFactor=mix(.81,.30,foil);`)
   }
   return [k,mat]
  }))
  sheets.forEach(m=>{m.material=[materials[m.userData.ink],materials.inside,edge]})
  if(bottle)finishAuren(bottle.children[0].children[0],theme)
 }
 readModel(models[0].file).then(({scene:g})=>{
  if(dead)return releaseGlass(g)
  finishAuren(g,theme)
  g.rotation.y=Math.PI/2
  g.traverse(o=>{if(o.isMesh)o.castShadow=true})
  const frame=new T.Group();frame.add(g);frame.rotation.x=-Math.PI/2
  const bb=new T.Box3().setFromObject(frame,true),dim=bb.getSize(new T.Vector3())
  const scale=Math.min(7.7/dim.x,4.35/dim.y,13/dim.z)
  frame.position.copy(bb.getCenter(new T.Vector3())).negate().multiplyScalar(scale)
  frame.scale.setScalar(scale)
  bottle=new T.Group();bottle.add(frame);scene.add(bottle)
  if(state)render(...state)
 }).catch(()=>{})
 function render(t,yaw,pitch,flip){
  state=[t,yaw,pitch,flip]
  if(!materials.front)return
  const {phase,z,opacity}=assembly(t)
  const panels=fold(phase)
  for(const [i,p] of panels.entries()){
   const mesh=sheets[i],u=vec(p.u),v=vec(p.v)
   mesh.matrix.makeBasis(u,v,new T.Vector3().crossVectors(u,v)).setPosition(vec(p.p))
   mesh.matrixWorldNeedsUpdate=true
  }
  if(bottle){
   bottle.visible=opacity>.001
   bottle.position.set(0,2.35,z)
  }
  // Orbit the physical base. Start on the print side, then reveal the fibre side.
  const e=flip?1:-1
  const insertion=smooth(t,.34,.463)*(1-smooth(t,.57,.71))
  const h=(1.34-2.03*smooth(t,.018,.29)-.14*insertion-.36*smooth(t,.67,1))*e
  const a=T.MathUtils.clamp(h+pitch,-1.553,1.553)
  const rot=yaw+Math.PI*(flip?smooth(t,.028,.28):1-smooth(t,.028,.28))-.09+.76*smooth(t,.08,.54)-.33*smooth(t,.65,1)
  const pivot=new T.Vector3(3.52*(1-smooth(t,.05,.39)),2.35*smooth(t,.1,.38),5.35*smooth(t,.34,.46)*(1-smooth(t,.51,.67)))
  const vector=new T.Vector3(Math.sin(rot)*Math.cos(a),Math.sin(a),Math.cos(rot)*Math.cos(a))
  camera.position.copy(pivot).addScaledVector(vector,62);camera.lookAt(pivot)
  table.visible=a>0
  const ar=el.width/el.height
  // Fit the projected blank and bottle, including the free flaps and manual orbit.
  // Reserve the entire insertion path before the bottle starts to appear.
  const right=new T.Vector3().crossVectors(camera.up,vector).normalize()
  const up=new T.Vector3().crossVectors(vector,right)
  const pt=new T.Vector3()
  let reach=0
  function include(x,y,z){
   pt.set(x,y,z).sub(pivot)
   reach=Math.max(reach,Math.abs(pt.dot(right))/ar,Math.abs(pt.dot(up)))
  }
  for(const panel of panels)for(const p of panel.points)include(...p)
  const lead=smooth(t,.375,.445)*(1-smooth(t,.655,.705))
  if(lead>0){
   for(const x of [-3.85,3.85])for(const y of [.175,4.525])include(x,y,6.6+lead*(Math.min(13.6,z)-.1))
  }
  const height=Math.max(16.6+10.3*(1-smooth(t,.14,.37))+10.5*insertion,reach*2.19)
  camera.left=-height*ar*.5;camera.right=-camera.left;camera.top=height*.5;camera.bottom=-camera.top
  camera.updateProjectionMatrix()
  renderer.render(scene,camera)
 }
 return {paper,render,resize(w,h){renderer.setSize(w,h,false)},destroy(){
  dead=true;disposePaper();env.dispose();edge.dispose();key.shadow.dispose()
  table.geometry.dispose();table.material.dispose()
  sheets.forEach(o=>o.geometry.dispose());if(bottle)releaseGlass(bottle);renderer.dispose()
 }}
}
