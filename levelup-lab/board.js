import * as T from 'three'
import {press,sheetUV} from './print-sheet'
import {setGate} from './framing'
import {makeInsert} from './inlay'
import {fold,viewWidth,assembly} from './carton'

// Millboard panels have two printed surfaces, four edge strips and distinct UVs.
// Only the corner positions change, so the mesh buffers and textures stay resident.
export function makeBoard(canvas,stock,initialLook){
 const context=canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power'})
 if(!context)throw Error('WebGL2')
 const renderer=new T.WebGLRenderer({canvas,context,alpha:true,antialias:true})
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(18,1,1,90)
 const main=new T.DirectionalLight('#fff8ef',2.2),rim=new T.DirectionalLight('#dae5ff',1.62)
 main.position.set(-4,7,5);rim.position.set(6,4,-3)
 scene.add(new T.HemisphereLight('#fff','#ece7e2',1.38),main,rim)
 const lightEdge=new T.MeshStandardMaterial({color:'#695f57',roughness:.83,side:T.DoubleSide})
 const panels=new Map()
 const fibres=stock?new T.Texture(stock):null
 if(fibres){fibres.wrapS=fibres.wrapT=T.RepeatWrapping;fibres.needsUpdate=true}
 const sheet=press(canvas.clientWidth<600?1440:2304,stock)
 function material(canvas,inside){
  const tex=new T.CanvasTexture(canvas)
  tex.flipY=false;tex.colorSpace=T.SRGBColorSpace
  tex.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy())
  return new T.MeshStandardMaterial({map:tex,roughness:inside?.91:.78,bumpMap:fibres,bumpScale:inside?.012:.003,metalness:0})
 }
 const outer=material(sheet.front,false),inside=material(sheet.back,true)
 function reprint(look){
  const finish=sheet.update(look)
  outer.roughness=finish.roughness;outer.metalness=finish.metal
  outer.map.needsUpdate=true
 }
 reprint(initialLook)
 const insert=makeInsert(scene,fibres)
 const idx=[0,2,1,0,3,2,4,5,6,4,6,7]
 for(let j=0;j<4;j++){const k=4+j,n=(j+1)%4;idx.push(j,n,k,k,n,4+n)}
 for(const f of fold(0,0,true)){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.BufferAttribute(new Float32Array(24),3).setUsage(T.DynamicDrawUsage))
  const uv=sheetUV[f.key].flat()
  g.setAttribute('uv',new T.Float32BufferAttribute(uv.concat(uv),2));g.setIndex(idx)
  g.addGroup(0,6,0);g.addGroup(6,6,1);g.addGroup(12,24,2)
  const mesh=new T.Mesh(g,[inside,outer,lightEdge]);mesh.frustumCulled=false
  scene.add(mesh);panels.set(f.key,{mesh})
 }
 // The column sets the physical scale of the stock. Folding and orbiting
 // never feed the changing bounding box back into the camera.
 function resize(w,h){
  renderer.setSize(w,h,false)
  camera.position.z=30
 }
 function render(progress,yaw,pitch){
  const pose=assembly(progress),t=pose.fold
  const faces=fold(t,yaw,true,pitch)
  const distance=camera.position.z
  const w=viewWidth(canvas,t,faces,distance)
  setGate(camera,distance,w,w*canvas.height/canvas.width)
  for(const f of faces){
    const {mesh}=panels.get(f.key)
    const p=f.p.map(([x,y,z])=>new T.Vector3(x,-y,z))
    if(f.key===0)insert.update(p,pose)
    if(f.flip)p.reverse()
    const pos=mesh.geometry.attributes.position
    const n=p[3].clone().sub(p[0]).cross(p[1].clone().sub(p[0])).normalize()

    for(let i=0;i<4;i++){
     const v=p[i]
     pos.setXYZ(i,v.x,v.y,v.z)
     pos.setXYZ(i+4,v.x-n.x*.016,v.y-n.y*.016,v.z-n.z*.016)
    }
    // Choose the printed side using the ray through the panel.
    const facing=distance*n.z-p[0].dot(n)
    mesh.geometry.groups[0].count=facing>=0?6:0
    mesh.geometry.groups[1].count=facing<=0?6:0
    pos.needsUpdate=true
    mesh.geometry.computeVertexNormals()
  }
  renderer.render(scene,camera)
  if(t<.19)return faces.map(f=>({...f,p:f.p.map(([x,y,z])=>{
    const point=new T.Vector3(x,-y,z).project(camera)
    return [(point.x+1)*canvas.width*.5,(1-point.y)*canvas.height*.5]
  })}))
 }
 // Reuse the paper, mesh and texture bindings across designs. A change of
 // ink does not disturb the insert, shoe finish, yaw or fold progression.
 return {render,resize,reprint,dress:insert.dress,destroy(){
   insert.dispose()
   for(const {mesh} of panels.values())mesh.geometry.dispose()
   for(const m of [inside,outer]){m.map.dispose();m.dispose()}
   lightEdge.dispose();fibres?.dispose();renderer.dispose();renderer.forceContextLoss()
 }}
}
