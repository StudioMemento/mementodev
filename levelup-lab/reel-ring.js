import * as T from 'three'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import {readModel} from './loader'
import {models} from './media'
import {softboxes} from './turntable'

// Front glass is the XY plane. An orthographic camera makes CSS video overlays
// share the exact same projection as the chassis without per-frame video uploads.
export async function makeRing(canvas,n){
 const {scene:phone}=await readModel(models[1].file)
 const context=canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power'})
 if(!context)throw Error('WebGL2')
 const renderer=new T.WebGLRenderer({canvas,context,alpha:true,antialias:true})
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.1,80)
 camera.position.z=30
 const env=softboxes(renderer)
 scene.environment=env.texture;scene.environmentIntensity=.82
 const lamps=new T.DirectionalLight('#fff8ee',2)
 lamps.position.set(-5,7,3);scene.add(lamps)
 const piles=[[],[],[],[],[]],groups=[]
 const origin=new T.Matrix4().makeTranslation(-.00002,.00329,.00452)
 const scale=new T.Matrix4().makeScale(1/.16294,1/.16294,1/.16294)
 phone.updateMatrixWorld(true)
 const disposable=new Set()
 phone.traverse(o=>{
  if(!o.isMesh)return
  const m=o.material,id=+o.name.split('_')[1]
  disposable.add(m);disposable.add(o.geometry)
  for(const a of Object.values(m))if(a?.isTexture)disposable.add(a)
  // Outer parts only. Group by finish before instancing the nine devices.
  const metal=m.color.r>m.color.g*1.35,back=m.name==='SMUhrjUPCjJkPUK'
  const idx=back?1:id===139?4:[11,49,39,63].includes(id)?2:metal?0:3
  const g=o.geometry,src=g.getAttribute('position'),norm=g.getAttribute('normal')
  const pts=new Float32Array(src.count*3),norms=new Float32Array(pts.length),v=new T.Vector3()
  for(let i=0;i<src.count;i++){
   v.fromBufferAttribute(src,i).toArray(pts,3*i)
   if(norm)v.fromBufferAttribute(norm,i).toArray(norms,3*i)
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.BufferAttribute(pts,3))
  geo.setAttribute('normal',new T.BufferAttribute(norms,3))
  if(g.index)geo.setIndex(g.index.clone());else geo.setIndex(Array.from({length:src.count},(_,i)=>i))
  if(!norm)geo.computeVertexNormals()
  geo.applyMatrix4(scale.clone().multiply(origin).multiply(o.matrixWorld))
  piles[idx].push(geo)
 })
 for(const x of disposable)x.dispose()
 const finishes=[['#333337',.74,.22],['#18181c',.25,.44],['#030304',.08,.35],['#10121f',.68,.105],['#fff2dc',.12,.46]]
 piles.forEach((parts,i)=>{
  if(!parts.length)return
  const [color,metalness,roughness]=finishes[i]
  const g=mergeGeometries(parts),mat=new T.MeshStandardMaterial({color,metalness,roughness,side:T.DoubleSide})
  const obj=new T.InstancedMesh(g,mat,n)
  obj.frustumCulled=false;obj.instanceMatrix.setUsage(T.DynamicDrawUsage)
  groups.push(obj);scene.add(obj);parts.forEach(p=>p.dispose())
 })
 const unit=new T.Object3D()
 let aspect=0
 function paint(poses,width,height){
  if(!width||!height)return
  const ratio=Math.min(devicePixelRatio,1.8,1776/width)
  if(canvas.width!==Math.round(width*ratio)||canvas.height!==Math.round(height*ratio)){
   renderer.setSize(Math.round(width*ratio),Math.round(height*ratio),false)
  }
  if(aspect!==width/height){
   aspect=width/height;camera.left=-aspect/2;camera.right=aspect/2;camera.top=.5;camera.bottom=-.5;camera.updateProjectionMatrix()
  }
  poses.forEach(({x,angle,phase,h},i)=>{
   unit.position.set(x/height,0,Math.cos(phase)*1.25)
   unit.rotation.y=angle;unit.scale.setScalar(h/height);unit.updateMatrix()
   for(const g of groups)g.setMatrixAt(i,unit.matrix)
  })
  for(const g of groups)g.instanceMatrix.needsUpdate=true
  renderer.render(scene,camera)
 }
 return {paint,destroy(){for(const g of groups){g.dispose();g.geometry.dispose();g.material.dispose()}env.dispose();renderer.dispose()}}
}
