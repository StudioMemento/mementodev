import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
import {MeshoptDecoder} from 'three/examples/jsm/libs/meshopt_decoder.module.js'

// Share the compressed bytes only. Each renderer owns its materials and GPU resources.
const source=new Map()
export function preloadModel(file,priority='auto'){
 if(!source.has(file)){
  // Drop a stalled transfer so the 24-frame fallback can take over and a
  // later request can try again. A timeout never marks a model as ready.
  const controller=new AbortController()
  const timer=setTimeout(()=>controller.abort(),30000)
  const request=fetch(file,{priority,signal:controller.signal}).then(r=>{
   if(!r.ok)throw Error('GLB '+r.status)
   return r.arrayBuffer()
  }).catch(e=>{source.delete(file);throw e}).finally(()=>clearTimeout(timer))
  source.set(file,request)
 }
 return source.get(file)
}
export async function readModel(file){
 const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
 return loader.parseAsync(await preloadModel(file),'')
}
