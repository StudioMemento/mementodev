import * as T from 'three'
import {readModel} from './loader'
import {softboxes} from './turntable'
import {models} from './media'

// The screens use the projection of the instances, so the YouTube iframe stays
// native and never needs to be sampled into a video texture.
export async function makePhones(canvas,count){
 const gl=canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power'})
 if(!gl)throw Error('WebGL2')
 const model=(await readModel(models[1].file)).scene
 const render=new T.WebGLRenderer({canvas,context:gl,alpha:true,antialias:true})
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,.5,-.5,.01,12)
 const box=new T.Box3().setFromObject(model,true),mid=box.getCenter(new T.Vector3())
 const height=box.max.y-box.min.y
 const base=new T.Matrix4().makeScale(1/height,1/height,1/height).multiply(new T.Matrix4().makeTranslation(-mid.x,-mid.y,-mid.z))
 const env=softboxes(render);scene.environment=env.texture
 const key=new T.DirectionalLight(0xfff1de,2.1);key.position.set(1,1,1)
 scene.add(key,new T.HemisphereLight(0xfffaff,0x443832,1.3));camera.position.z=3
 const parts=[]
 model.traverse(o=>{
  if(!o.isMesh)return
  const mesh=new T.InstancedMesh(o.geometry,o.material,count)
  mesh.frustumCulled=false
  scene.add(mesh); parts.push([mesh,new T.Matrix4().multiplyMatrices(base,o.matrixWorld)])
 })
 const m=new T.Matrix4(),v=new T.Matrix4(),scale=new T.Vector3(),shade=new T.Color()
 return {
  size(w,h){
   camera.right=w*.5/h;camera.left=-camera.right;camera.updateProjectionMatrix()
   const r=Math.min(1.7,devicePixelRatio,1800/w)
   render.setSize(Math.round(w*r),Math.round(h*r),false)
  },
  paint(pos){
   // Compact visible phones, including the entering and leaving devices.
   let i=0
   pos.forEach(({x,angle,s,fade})=>{
    if(Math.abs(x)>camera.right+s*.3)return
    m.makeRotationY(angle).scale(scale.setScalar(s)).setPosition(x,0,0)
    for(const [mesh,local] of parts){
     mesh.setMatrixAt(i,v.multiplyMatrices(m,local))
     mesh.setColorAt(i,shade.setScalar(fade*fade))
    }
    i++
   })
   for(const [mesh] of parts){mesh.count=i;mesh.instanceMatrix.needsUpdate=true;if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true}
   render.render(scene,camera)
  },
  dispose(){
   for (const [mesh] of parts){
    mesh.dispose();mesh.geometry.dispose()
    for(const v of Object.values(mesh.material))if(v?.isTexture)v.dispose()
    mesh.material.dispose()
   }
   env.dispose();render.dispose()
  }
 }
}
