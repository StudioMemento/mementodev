import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
import {MeshoptDecoder} from 'three/examples/jsm/libs/meshopt_decoder.module.js'
import {Vector3,Box3} from 'three'
import {readFileSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {models} from '../levelup-lab/media.js'
import {composeProduct} from '../levelup-lab/composition.js'
import {frame,rigScale} from '../levelup-lab/framing.js'

// Exact envelope of the rotating meshes. For any angle the vertical
// projection of a vertex is bounded by y cos(tilt) + hypot(x,z) sin(tilt).
// Discard material references before parsing so Node needs no image decoder.
const measurements={}
for(const model of models){
 const bytes=readFileSync(new URL('../public'+model.file,import.meta.url))
 const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
 loader.register(parser=>({name:'geometryOnly',beforeRoot(){
   for(const mesh of parser.json.meshes)for(const p of mesh.primitives)delete p.material
 }}))
 const {scene:source}=await loader.parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'')
 const scene=composeProduct(source,model.profile)
 scene.updateMatrixWorld(true)
 const bounds=new Box3().setFromObject(scene,true),mid=bounds.getCenter(new Vector3()),size=bounds.getSize(new Vector3())
 const scale=rigScale(model.profile,size)
 mid.y=bounds.min.y
 const eye=new Vector3(),angle=model.tilt*Math.PI/180,center=size.y*scale/2
 let radius=0,top=0,lowest=0,pin=Infinity,nose=Infinity
 scene.traverse(o=>{
  if(!o.isMesh)return
  const p=o.geometry.attributes.position
  for(let i=0;i<p.count;i++){
   eye.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld).sub(mid).multiplyScalar(scale)
   if(eye.x<0)pin=Math.min(pin,eye.y)
   else nose=Math.min(nose,eye.y)
   const r=Math.hypot(eye.x,eye.z),y=eye.y*Math.cos(angle)
   radius=Math.max(radius,r)
   top=Math.max(top,y+r*Math.sin(angle))
   lowest=Math.min(lowest,y-r*Math.sin(angle))
  }
 })
 if(model.profile==='gpu')assert.ok(Math.max(pin,nose)<1e-5,'RTX must rest on both supports')
 if(model.profile==='phone'){
  assert.equal(scene.children.length,2)
  const [upright,wide]=scene.children.map(o=>new Box3().setFromObject(o,true))
  assert.ok(Math.max(Math.abs(upright.min.y),Math.abs(wide.min.y))<1e-6 && wide.max.z<upright.min.z)
 }
 const row=measurements[model.profile]={radius,top,center}
 assert.ok(radius>0 && top>0)
 for(const [w,h] of [[256,350],[312,570],[720,940],[865,560],[820,518],[1190,315]]){
  const f=frame(model,row,w,h)
  const stage=frame(models[0],measurements.off,w,h)
  for(const name of ['diameter','dy','span','rise','cap','y'])assert.equal(f[name],stage[name],'Stage drift '+name)
  assert.ok(Math.abs(f.rim*f.scale*2-f.diameter)<1e-6)
  assert.ok(f.diameter<=w&&f.diameter>=2*radius*f.scale&&f.y+f.dy<=h&&f.y-f.upper>=0)
  assert.ok(f.cap>=0 && f.y-f.dy-f.rise>=f.cap-1e-5 && f.span<=w)
  if(w<h)assert.ok(f.y-f.upper-f.cap>.17*f.rise,'Illeggibile '+model.profile)
 }
 const axis=center*Math.cos(angle),half=1.5125/model.zoom
 assert.ok(top-axis<half && axis-lowest<half,'Campaign frame clips '+model.name)
}
writeFileSync(new URL('../levelup-lab/measurements.json',import.meta.url),JSON.stringify(measurements,null,2)+'\n')
