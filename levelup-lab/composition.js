import {finishRails} from './phone-frame.js'
import {Box3,Group,Vector3} from 'three'

// The rear of the phone faces local -Z. The upright screen faces +Z. Rotate the rear
// handset by a half turn and stand it on its long edge. No negative scale.
function pair(source){
 const box=new Box3().setFromObject(source,true)
 const {x:breadth,y:length,z:depth}=box.getSize(new Vector3())
 const centre=box.getCenter(new Vector3())
 const pair=new Group()
 const landscape=source.clone()
 for(const phone of [source,landscape]){
  const wide=phone===landscape
  phone.rotation.order='YXZ'
  phone.rotation.set(0,wide?Math.PI:0,wide?Math.PI/2:0)
  phone.position.copy(centre).applyQuaternion(phone.quaternion).negate()
  const bounds=new Box3().setFromObject(phone,true)
  phone.position.y-=bounds.min.y
  // Register the left edges of both bodies into an L. The two
  // camera plateaus face each other, with a 0.7 mm clearance.
  phone.position.x+=(wide?0:(breadth-length)/2)
  phone.position.z+=(wide?-.5:.5)*(depth+.0007)
  pair.add(phone)
 }
 return pair
}

// Find the common support line of the I/O bracket toe and the opposite
// shroud corner. Rotation is applied before the turntable's vertical yaw.
function seatCard(object){
 object.rotation.x=-Math.PI/2
 object.updateMatrixWorld(true)
 const point=new Vector3(),xs=[],ys=[]
 object.traverse(o=>{
  if(!o.isMesh)return
  const p=o.geometry.attributes.position
  for(let i=0;i<p.count;i++){
   point.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld)
   if(point.y<0){xs.push(point.x);ys.push(point.y)}
  }
 })
 let lo=-.24,hi=0
 for(let k=0;k<23;k++){
  const m=(lo+hi)/2
  let pin=Infinity,nose=Infinity
  for(let i=0;i<xs.length;i++){
   const h=ys[i]+m*xs[i]
   if(xs[i]<0)pin=Math.min(pin,h)
   else nose=Math.min(nose,h)
  }
  if(pin<nose)hi=m
  else lo=m
 }
 object.rotation.order='ZXY'
 object.rotation.z=Math.atan((lo+hi)*.5)
}

export function composeProduct(object,profile,studio=false){
 if(profile==='phone'){
  finishRails(object)
  if(!studio)return pair(object)
 }
 if(profile==='gpu')seatCard(object)
 if(profile==='porsche')object.rotation.y=-Math.PI/2
 return object
}
