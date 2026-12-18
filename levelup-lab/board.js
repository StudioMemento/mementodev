import * as T from 'three'
import {makeInsert} from './inlay'
import {fold,viewWidth,assembly} from './carton'

// Millboard panels have two printed surfaces, four edge strips and distinct UVs.
// Only the corner positions change, so the mesh buffers and textures stay resident.
export function makeBoard(canvas,branding,stock){
 const context=canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power'})
 if(!context)throw Error('WebGL2')
 const renderer=new T.WebGLRenderer({canvas,context,alpha:true,antialias:true})
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.1,90)
 const main=new T.DirectionalLight('#fff8ef',2.2),rim=new T.DirectionalLight('#dae5ff',1.62)
 main.position.set(-4,7,5);rim.position.set(6,4,-3)
 scene.add(new T.HemisphereLight('#fff','#ece7e2',1.38),main,rim)
 const lightEdge=new T.MeshStandardMaterial({color:'#695f57',roughness:.83,side:T.DoubleSide})
 const maps=new Map(),panels=new Map()
 let label,printedTone=0
 const density=canvas.clientWidth<600?.625:1
 const fibres=stock?new T.Texture(stock):null
 if(fibres){fibres.wrapS=fibres.wrapT=T.RepeatWrapping;fibres.needsUpdate=true}
 function ink(f,inside){
   const key=f.id+f.lid+inside
   if(maps.has(key))return maps.get(key)
   const {id,lid}=f,side=id==='label'||id==='right',ear=['ear','dust','tongue'].includes(id)
   const paper=document.createElement('canvas'),ctx=paper.getContext('2d')
   const W=paper.width=Math.round(density*(ear?96:side?476:1024))
   const H=paper.height=Math.round(density*(ear?142:id==='main'?512:side?738:308))
   const grad=ctx.createLinearGradient(0,0,W,H)
   const [base,to]=inside?['#b89979','#967458']:id==='main'?['#343436','#141416']:lid?['#212123','#101012']:['#38383a','#252527']
   grad.addColorStop(0,base);grad.addColorStop(1,to);ctx.fillStyle=grad;ctx.fillRect(0,0,W,H)
   if(inside)branding(ctx,W,H,f,true)
   else if(side){
    if(id==='label'){ctx.translate(W,0);ctx.rotate(Math.PI/2)}
    else{ctx.translate(0,H);ctx.rotate(-Math.PI/2)}
    branding(ctx,H,W,f)
   }
   else branding(ctx,W,H,f)
   const texture=new T.CanvasTexture(paper)
   if(!inside&&id==='label')label={texture,print:tone=>branding(ctx,H,W,f,false,tone)}
   texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy())
   const mat=new T.MeshStandardMaterial({map:texture,roughness:inside?.91:.78,bumpMap:fibres,bumpScale:inside?.012:.003,metalness:inside?0:.05})
   maps.set(key,mat)
   return mat
 }
 const insert=makeInsert(scene,fibres)
 const idx=[0,2,1,0,3,2,4,5,6,4,6,7],uv=[0,1,1,1,1,0,0,0,0,0,1,0,1,1,0,1]
 for(let j=0;j<4;j++){const k=4+j,n=(j+1)%4;idx.push(j,n,k,k,n,4+n)}
 for(const f of fold(0,0,true)){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.BufferAttribute(new Float32Array(24),3).setUsage(T.DynamicDrawUsage))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx)
  g.addGroup(0,6,0);g.addGroup(6,6,1);g.addGroup(12,24,2)
  const inside=ink(f,true)
  const mesh=new T.Mesh(g,[inside,ink(f,false),lightEdge]);mesh.frustumCulled=false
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
  const x=viewWidth(canvas,t,faces)*.5,y=x*canvas.height/canvas.width
  Object.assign(camera,{left:-x,right:x,top:y,bottom:-y})
  camera.updateProjectionMatrix()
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
    // Orthographic projection and flat panels let us skip the hidden print.
    mesh.geometry.groups[0].count=n.z>=0?6:0
    mesh.geometry.groups[1].count=n.z<=0?6:0
    pos.needsUpdate=true
    mesh.geometry.computeVertexNormals()
  }
  renderer.render(scene,camera)
  if(t<.19)return faces.map(f=>({...f,p:f.p.map(([x,y,z])=>{
    const point=new T.Vector3(x,-y,z).project(camera)
    return [(point.x+1)*canvas.width*.5,(1-point.y)*canvas.height*.5]
  })}))
 }
 async function dress(tone,cancelled){
   if(!await insert.dress(tone,cancelled)||cancelled?.())return false
   if(label&&tone!==printedTone){
     label.print(tone)
     label.texture.needsUpdate=true
     printedTone=tone
   }
   return true
 }
 return {render,resize,dress,destroy(){
   insert.dispose()
   for(const {mesh} of panels.values())mesh.geometry.dispose()
   for(const m of maps.values()){m.map.dispose();m.dispose()}
   lightEdge.dispose();fibres?.dispose();renderer.dispose();renderer.forceContextLoss()
 }}
}
