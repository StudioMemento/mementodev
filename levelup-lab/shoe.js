import * as T from 'three'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'

  // UV cells have fixed borders. Only the base colour atlas changes with the edition.
  const layout={UPPER:[0,0,3],SOLE:[3,0,3],TONGUE:[0,3,2],CERNIERA:[2,3,2],LACES:[4,3,2],LOGODX:[0,5,1],LOGOSX:[1,5,1],TIP:[2,5,1],BACK:[3,5,1],INNER:[4,5,1]}

export function trimShoe(o,remapped,rubber){
    const m=o.material,k=m.name.split('_')[0]
    if(!layout[k])return false
    const uv=o.geometry.attributes.uv,[x,y,w]=layout[k]
    if(!remapped.has(uv)){
     for(let i=0;i<uv.count;i++)uv.setXY(i,(x+uv.getX(i)*w)/6,(y+uv.getY(i)*w)/6)
     uv.needsUpdate=true;remapped.add(uv)
    }
    // Replace just the gum rubber on the sole. The stitched edge, grain,
    // normal map, coloured uppers and the metallic emblems keep their detail.
    if(k==='SOLE'){
     m.onBeforeCompile=shader=>{
      shader.uniforms.uRubber=rubber
      shader.fragmentShader='uniform float uRubber;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
       #include <map_fragment>
       vec3 albedo=diffuseColor.rgb;
       float gum=smoothstep(.04,.23,(albedo.r-albedo.b)/max(.028,albedo.r));
       float grain=dot(albedo,vec3(.3,.56,.14));
       vec3 finish=uRubber>0.0?vec3(.69,.69,.685)*clamp(.65+grain,.57,1.27):
                                 vec3(.022,.022,.024)*clamp(.53+grain*1.6,.36,1.7);
       diffuseColor.rgb=mix(albedo,finish,gum*abs(uRubber));
      `)
     }
    }
    m.roughness=k==='SOLE'?.77:k.startsWith('LOGO')?.39:.67
    m.metalness=k.startsWith('LOGO')?.15:.02
    return true
}

// Only the unskinned OFF groups in the fixed atlas share a draw. Translate
// into the root's coordinate system before merging, ignoring the carton.
export function batchShoe(root){
 const bins=new Map(),materials=[]
 root.updateWorldMatrix(true,true)
 const inverse=root.matrixWorld.clone().invert()
 root.traverse(o=>{
  if(!o.isMesh||!layout[o.material.name.split('_')[0]])return
  const key=o.material.roughness
  if(!bins.has(key))bins.set(key,[])
  bins.get(key).push(o)
 })
 for(const group of bins.values()){
   const m=group[0].material
   if(group.length>1){
    const geometries=group.map(o=>o.geometry.clone().applyMatrix4(inverse.clone().multiply(o.matrixWorld)))
    const joined=mergeGeometries(geometries,false)
    geometries.forEach(g=>g.dispose())
    if(!joined){materials.push(...group.map(o=>o.material));continue}
    const mesh=new T.Mesh(joined,m)
    mesh.name='OFF_'+m.name;root.add(mesh)
    for(const o of group){
      o.removeFromParent()
      o.geometry.dispose()
      if(o.material!==m)o.material.dispose()
    }
   }
   materials.push(m)
 }
 return materials
}
