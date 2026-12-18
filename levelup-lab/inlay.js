import * as T from 'three'
import {readModel} from './loader'
import {trimShoe} from './shoe'
import {offMaps,lines} from './media'
import {pair,trayX,trayY,itemTurn,itemScale,trayHeight} from './carton'

const vec=(x,y,z=0)=>new T.Vector3(x,y,z)
function dispose(root){
 const refs=new Set()
 root.traverse(o=>{
  if(o.geometry)refs.add(o.geometry)
  if(o.material)for(const m of [o.material].flat()){
   refs.add(m);if(m.map)refs.add(m.map);if(m.normalMap)refs.add(m.normalMap)
  }
 })
 refs.forEach(r=>r.dispose())
}
// The GLB and selected atlas are the same as the 360° chapter, with the
// retail box removed. The product rests on its side, logo facing the lid.
export async function makeShoe(id){
 const style=lines[0][id],loader=new T.TextureLoader()
 const [{scene},map,normal]=await Promise.all([
   readModel(style.file),loader.loadAsync(style.map),loader.loadAsync(offMaps[0])
 ])
 const skipped=[],materials=[],rubber={value:style.rubber}
 normal.flipY=map.flipY=false;map.colorSpace=T.SRGBColorSpace
 scene.traverse(o=>{
  if(!o.isMesh)return
  if(!trimShoe(o,rubber)){skipped.push(o);return}
  const m=o.material;materials.push(m)
  m.color.set(0xffffff);m.side=T.DoubleSide
  m.map=map;m.normalMap=normal;m.normalScale.set(.44,.44)
 })
 for(const o of skipped){o.removeFromParent();dispose(o)}

 scene.rotation.y=itemTurn
 scene.scale.setScalar(itemScale)
 const box=new T.Box3().setFromObject(scene,true),mid=box.getCenter(vec())
 scene.position.set(-mid.x,-mid.y,-box.min.z)
 const mount=new T.Group()
 const sole=new T.Group()
 sole.add(scene)
 const opposite=sole.clone(true)
 // Reuse every geometry, texture and material. Three reverses winding
 // on the mirrored instance. Bounding depths meet the same foam floor.
 for(const [k,obj] of [sole,opposite].entries()){
  const {x,y,sign}=pair[k]
  obj.position.set(x,y,sign<0?box.max.z-box.min.z:0)
  obj.rotation.z=k*Math.PI
  obj.scale.z=sign
  mount.add(obj)
 }
 return {mount,materials,dispose:()=>dispose(mount)}
}
const chamfer=(x,y,k)=>[[-x,-y],[-x,y-k],[-x+k,y],[x,y],[x,-y+k],[x-k,-y]]
const shape=points=>new T.Shape(points.map(([x,y])=>new T.Vector2(x,y)))
const physical=(color,roughness=.83)=>new T.MeshStandardMaterial({color,roughness})
function extrude(shape,depth,mat,parent,z,bevel=.014){
 const geo=new T.ExtrudeGeometry(shape,{depth,bevelEnabled:true,bevelSegments:2,bevelThickness:bevel,bevelSize:bevel,curveSegments:5})
 const mesh=new T.Mesh(geo,mat)
 mesh.position.z=z
 parent.add(mesh)
 return mesh
}
export function makeInsert(scene,fibre){
 const local=new T.Group(),tray=new T.Group(),goods=new T.Group()
 local.matrixAutoUpdate=false
 scene.add(local);local.add(tray,goods)
 const foam=physical('#343336'),wall=physical('#181619'),cushion=physical('#100f11')
 foam.bumpMap=fibre;foam.bumpScale=.009
 const hot=new T.MeshStandardMaterial({color:'#d65d2a',roughness:.36,metalness:.22,emissive:'#ff6225'})
 const outer=chamfer(trayX,trayY,.115)
 extrude(shape(outer),.034,cushion,tray,0,.009)
 const rim=shape(outer)
 for(const {socket} of pair)rim.holes.push(shape(socket))
 extrude(rim,trayHeight-.06,[foam,wall],tray,.042)
 // A copper keyline follows the cavity. Two stops slide against the heel and toe.
 for(const slot of pair){
 const path=slot.socket.map(([x,y])=>vec(x+(x-slot.x)*.016,y+(y-slot.y)*.028,trayHeight+.005))
 path.push(path[0])
 const curve=new T.CurvePath()
 for(let i=1;i<path.length;i++)curve.add(new T.LineCurve3(path[i-1],path[i]))
 const seam=new T.Mesh(new T.TubeGeometry(curve,path.length*6,.012,4,true),hot)
 tray.add(seam)
 }
 const clips=[-1,1].map(side=>{
  const root=new T.Group()
  const block=new T.Mesh(new T.BoxGeometry(.14,.41,.118),wall)
  root.add(block)
  for(const x of [-.04,.035]){
   const stripe=new T.Mesh(new T.BoxGeometry(.026,.32,.01),hot)
   stripe.position.set(x,0,.063);root.add(stripe)
  }
  root.position.set(side*2.18,side*.48,trayHeight+.06)
  tray.add(root);return root
 })
 // No resizing. Keep depth testing and a fixed render order while fading.
 const insertMaterials=[foam,wall,cushion,hot]
 function prepare(group,materials,order){
  group.traverse(o=>{if(o.isMesh)o.renderOrder=order})
  for(const m of materials){m.transparent=true;m.forceSinglePass=true}
 }
 prepare(tray,insertMaterials,1)
 let shoe=null,version=0
 async function dress(tone,cancelled){
  const token=++version
  const next=await makeShoe(tone)
  if(version!==token||cancelled?.()){next.dispose();return false}
  if(shoe){goods.remove(shoe.mount);shoe.dispose()}
  prepare(next.mount,next.materials,2)
  goods.add(next.mount);shoe=next
  return true
 }
 const matrix=new T.Matrix4(),xAxis=vec(),yAxis=vec(),zAxis=vec(),origin=vec()
 function update(p,pose){
  // The orientation is recovered from the real base, so orbiting, seeking
  // backwards or changing the aperture cannot detach the product.
  xAxis.subVectors(p[1],p[0]).normalize()
  yAxis.subVectors(p[0],p[3]).normalize()
  zAxis.crossVectors(xAxis,yAxis).normalize()
  origin.lerpVectors(p[0],p[2],.5)
  local.matrix.copy(matrix.makeBasis(xAxis,yAxis,zAxis).setPosition(origin))
  local.matrixWorldNeedsUpdate=true
  local.visible=pose.trayAlpha>0&&pose.fold<.893
  if(!local.visible)return
  for(const m of insertMaterials)m.opacity=pose.trayAlpha
  tray.position.z=pose.trayZ
  goods.visible=pose.shoeAlpha>0
  goods.position.z=pose.shoeZ
  if(shoe)for(const m of shoe.materials)m.opacity=pose.shoeAlpha
  clips[0].position.x=-2.18+.102*pose.latch
  clips[1].position.x=2.18-.102*pose.latch
  hot.emissiveIntensity=.08+.51*pose.latch+1.6*pose.shine
 }
 return {update,dress,dispose(){version++;dispose(local);scene.remove(local)}}
}
