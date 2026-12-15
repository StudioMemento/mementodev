import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
import {MeshoptDecoder} from 'three/examples/jsm/libs/meshopt_decoder.module.js'

// Share the compressed bytes only. Each renderer owns its materials and GPU resources.
const source=new Map()
export async function readModel(file){
 if(!source.has(file)){
  const request=fetch(file).then(r=>{
   if(!r.ok)throw Error('GLB '+r.status)
   return r.arrayBuffer()
  }).catch(e=>{source.delete(file);throw e})
  source.set(file,request)
 }
 const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
 return loader.parseAsync(await source.get(file),'')
}
