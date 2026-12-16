import * as T from 'three'
import {fold} from './carton'

// Millboard panels have two printed surfaces, four edge strips and distinct UVs.
// Only the corner positions change, so the mesh buffers and textures stay resident.
export function makeBoard(canvas,branding){
 const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'})
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(22,1,.1,140)
 const main=new T.DirectionalLight('#fff8ef',2.55),rim=new T.DirectionalLight('#dae5ff',1.85)
 main.position.set(-4,7,5);rim.position.set(6,4,-3)
 scene.add(new T.HemisphereLight('#fff','#b7acaa',1.34),main,rim)
 const lightEdge=new T.MeshStandardMaterial({color:'#695f57',roughness:.83,side:T.DoubleSide})
 const maps=new Map(),panels=new Map()
 function ink(f,inside,die=false){
   const key=f.id+f.lid+inside+die
   if(maps.has(key))return maps.get(key)
   const {id,lid}=f,side=id==='label'||id==='right',ear=id==='ear'
   const paper=document.createElement('canvas'),ctx=paper.getContext('2d')
   const W=paper.width=ear?96:side?400:768
   const H=paper.height=ear?70:id==='main'?480:side?(lid?384:608):lid?70:274
   const grad=ctx.createLinearGradient(0,0,W,H)
   const [base,to]=die?['#faf3e9','#dacfbd']:inside?['#b89979','#967458']:id==='main'?['#343436','#141416']:lid?['#212123','#101012']:['#38383a','#252527']
   grad.addColorStop(0,base);grad.addColorStop(1,to);ctx.fillStyle=grad;ctx.fillRect(0,0,W,H)
   if(die){
    ctx.lineWidth=ear?1.35:7;ctx.strokeStyle='#101010';ctx.strokeRect(0,0,W,H)
    const p=[[0,0],[W,0],[W,H],[0,H]]
    ctx.lineWidth=lid&&id!=='main'?7:9;ctx.strokeStyle='#fe271e'
    for(const i of f.crease){ctx.beginPath();ctx.moveTo(...p[i]);ctx.lineTo(...p[(i+1)%4]);ctx.stroke()}
   }else if(!inside&&!ear){
    if(id==='label'){ctx.translate(0,H);ctx.rotate(-Math.PI/2);branding(ctx,H,W,f)}
    else branding(ctx,W,H,f)
   }
   const texture=new T.CanvasTexture(paper)
   texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy())
   const mat=new T.MeshStandardMaterial({map:texture,roughness:.78,metalness:inside?0:.09})
   maps.set(key,mat)
   return mat
 }
 const idx=[0,2,1,0,3,2,4,5,6,4,6,7],uv=[0,1,1,1,1,0,0,0,0,0,1,0,1,1,0,1]
 for(let j=0;j<4;j++){const k=4+j,n=(j+1)%4;idx.push(j,n,k,k,n,4+n)}
 for(const f of fold(0,0,true)){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.BufferAttribute(new Float32Array(24),3).setUsage(T.DynamicDrawUsage))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx)
  g.addGroup(0,6,0);g.addGroup(6,6,1);g.addGroup(12,24,2)
  const inside=ink(f,true),tech=ink(f,true,true)
  const mesh=new T.Mesh(g,[inside,ink(f,false),lightEdge]);mesh.frustumCulled=false
  scene.add(mesh);panels.set(f.key,{mesh,inside,tech})
 }
 function render(t,yaw){
  const faces=fold(t,yaw,true),bounds=new T.Box3()
  for(const f of faces){
    const {mesh,inside,tech}=panels.get(f.key)
    const p=f.p.map(([x,y,z])=>new T.Vector3(x,-y,z))
    if(f.flip)p.reverse()
    const pos=mesh.geometry.attributes.position
    const n=p[3].clone().sub(p[0]).cross(p[1].clone().sub(p[0])).normalize()
    mesh.material[0]=t<.14?tech:inside
    mesh.visible=true
    for(let i=0;i<4;i++){
     if(mesh.visible)bounds.expandByPoint(p[i])
     const v=p[i]
     pos.setXYZ(i,v.x,v.y,v.z)
     pos.setXYZ(i+4,v.x-n.x*.016,v.y-n.y*.016,v.z-n.z*.016)
    }
    pos.needsUpdate=true
    mesh.geometry.computeVertexNormals()
  }
  const mid=bounds.getCenter(new T.Vector3()),aspect=canvas.width/canvas.height
  const factor=Math.tan(Math.PI*camera.fov/360)
  let distance=0
  for(const f of faces)for(const [x,y,z] of f.p){
   distance=Math.max(distance,z+Math.max(Math.abs(x-mid.x)/aspect,Math.abs(y+mid.y))/(factor*.89))
  }
  camera.aspect=aspect;camera.position.set(mid.x,mid.y,distance);camera.updateProjectionMatrix()
  renderer.render(scene,camera)
 }
 return {render,resize:(w,h)=>renderer.setSize(w,h,false),destroy(){
   for(const {mesh} of panels.values())mesh.geometry.dispose()
   for(const m of maps.values()){m.map.dispose();m.dispose()}
   lightEdge.dispose();renderer.dispose()
 }}
}
