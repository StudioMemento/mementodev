import assert from 'node:assert/strict'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
import {MeshoptDecoder} from 'three/examples/jsm/libs/meshopt_decoder.module.js'
import {Vector3,Box3} from 'three'
import {fold,assembly,openPose,itemTurn,itemScale,socket,trayX,trayY} from '../levelup-lab/carton.js'

// Use the same geometry and centring as the renderer, in the floor frame.
export async function checkInsert(bytes){
 const data=bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength)
 const {scene}=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(data,'')
 const points=[]
 scene.rotation.y=itemTurn
 scene.scale.setScalar(itemScale)
 scene.updateMatrixWorld(true)
 scene.traverse(o=>{
   if(!o.isMesh||o.material.name.includes('Box'))return
   const pos=o.geometry.attributes.position
   for(let i=0;i<pos.count;i++)points.push(new Vector3().fromBufferAttribute(pos,i).applyMatrix4(o.matrixWorld))
 })
 assert.ok(points.length>0)
 const box=new Box3().setFromPoints(points),mid=box.getCenter(new Vector3())
 const height=box.max.z-box.min.z
 mid.z=box.min.z
 const pose=assembly(openPose),closed=fold(1,0,'local')
 const lid=closed.find(f=>f.id==='main'&&f.lid)
 const [cap,depth,ceiling]=lid.p[2]
 const room=ceiling-pose.shoeZ-height
 assert.ok(room>.03,'Lid clearance')
 assert.ok(trayX+.02<cap&&trayY+.02<Math.abs(depth),'Insert under lid')
 assert.ok(pose.trayZ+.042<pose.shoeZ,'Shoe above cushion')
 function inside(x,y){
   let ok=false
   for(let i=0,j=socket.length-1;i<socket.length;j=i++){
     const [a,b]=socket[i],[c,d]=socket[j]
     if((b>y)!==(d>y)&&x<a+(c-a)*(y-b)/(d-b))ok=!ok
   }
   return ok
 }
 const bad=points.map(p=>p.sub(mid)).filter(({x,y})=>!inside(x,y))
 if(bad.length){
   const b=new Box3().setFromPoints(bad)
   console.log('outside',bad.length, b.min.toArray(),b.max.toArray())
 }
 assert.equal(bad.length,0,'Product outside insert cut')
 assert.ok(Math.max(box.max.x-mid.x,mid.x-box.min.x)<2.15-.167-.12,'Retainers clear the product')
 for(let i=0;i<=1000;i++){
   const p=assembly(i/1000)
   if(p.trayScale>0)assert.ok(p.fold>=.65)
   if(p.shoeScale>0)assert.equal(p.trayScale,1)
   if(p.fold>.65){
     assert.ok(p.latch===1&&p.shoeScale===1&&p.shoeZ+height<ceiling)
     for(const [, ,z] of fold(p.fold,0,'local')[lid.key].p)assert.ok(z>=ceiling-1e-6)
   }
 }
 console.log('OFF · '+points.length+' vertici nel profilo sagomato · inserimento e fermagli prima della chiusura')
}
