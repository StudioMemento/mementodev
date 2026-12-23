import assert from 'node:assert/strict'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
import {MeshoptDecoder} from 'three/examples/jsm/libs/meshopt_decoder.module.js'
import {Vector3,Box3} from 'three'
import {fold,assembly,openPose,itemTurn,itemScale,pair,trayX,trayY} from '../levelup-lab/carton.js'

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
 function inside(socket,x,y){
   let ok=false
   for(let i=0,j=socket.length-1;i<socket.length;j=i++){
     const [a,b]=socket[i],[c,d]=socket[j]
     if((b>y)!==(d>y)&&x<a+(c-a)*(y-b)/(d-b))ok=!ok
   }
   return ok
 }
 const centred=points.map(p=>p.sub(mid))
 for(const {sign,x,y,socket} of pair){
   for(const [u,v] of socket)assert.ok(Math.abs(u)<trayX-.045&&Math.abs(v)<trayY-.045,'Foam rim')
   const other=pair.find(part=>part.sign!==sign)
   for(const p of centred){
    const u=p.x*sign+x,v=p.y*sign+y
    assert.ok(inside(socket,u,v)&&!inside(other.socket,u,v),'Each shoe stays within its own cavity')
    assert.ok(Math.abs(u)<2.18-.102-.07,'Clear retainers')
    const h=sign>0?p.z:height-p.z
    assert.ok(h>=-1e-6&&h+pose.shoeZ<ceiling-.03,'Pair below lid')
   }
   for(let j=0;j<socket.length;j++){
    const [a,b]=socket[j],[c,d]=socket[(j+1)%socket.length]
    for(let k=0;k<=100;k++)assert.ok(!inside(other.socket,a+(c-a)*k/100,b+(d-b)*k/100),'No cavity overlap')
   }
 }
 assert.equal(assembly(openPose).fold,.65)
 assert.equal(assembly(openPose).shoeAlpha,1)
 for(let i=0;i<=1000;i++){
   const p=assembly(i/1000)
   assert.ok(p.fold>=assembly(Math.max(i-1,0)/1000).fold)
   assert.equal(p.trayZ,.035)
   assert.ok(p.shoeZ>=.089&&p.shoeZ<=.27)
   assert.ok(p.trayAlpha>=0&&p.trayAlpha<=1&&p.shoeAlpha>=0&&p.shoeAlpha<=1)
   if(p.trayAlpha>0)assert.ok(p.fold>=.65)
   if(p.shoeAlpha>0)assert.equal(p.trayAlpha,1)
   if(p.fold>.65){
     assert.ok(p.latch===1&&p.shoeAlpha===1&&p.shoeZ+height<ceiling)
     for(const [, ,z] of fold(p.fold,0,'local')[lid.key].p)assert.ok(z>=ceiling-1e-6)
   }
 }
 console.log('OFF · '+(points.length*2)+' vertici nei due profili sagomati · inserimento e fermagli prima della chiusura')
}
