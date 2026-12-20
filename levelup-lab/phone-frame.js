import {Vector3} from 'three'

// The scan splits the outer rail at the antenna bands. Several vertices on
// the outside inherited the normal of the tiny end cap. Rebuild the outward
// normals from the metal profile, keeping the recess, keys and glass intact.
export function finishRails(root){
 const a=new Vector3(),b=new Vector3(),c=new Vector3(),n=new Vector3()
 for(const name of ['Frame','Antenna']){
  const mesh=root.getObjectByName(name)
  if(!mesh)continue
  const g=mesh.geometry,p=g.attributes.position,normal=g.attributes.normal
  const selected=new Set()
  const at=i=>g.index?g.index.getX(i):i
  for(let i=0;i<(g.index||p).count;i+=3){
   a.fromBufferAttribute(p,at(i));b.fromBufferAttribute(p,at(i+1));c.fromBufferAttribute(p,at(i+2))
   n.crossVectors(b.sub(a),c.sub(a)).normalize()
   if(Math.abs(n.x)<.30||n.x*a.x<=0)continue
   for(let j=0;j<3;j++)selected.add(at(i+j))
  }
  for(const i of selected){
   const x=p.getX(i)*1000-.02,y=p.getY(i)*1000+3.29,z=p.getZ(i)*1000+8.894
   const D=Math.abs(z),Y=Math.abs(y)
   if(Math.abs(x)<37.5||Y<51||D>4.18)continue
   const dy=Math.max(0,Y-66.1),dx=Math.abs(x)-24
   const r=Math.hypot(dx,dy)
   if(r<13.52)continue
   const roll=.026*D+.16*Math.max(0,D-1.86)**2+.84*Math.max(0,D-3.15)**2
   n.set(Math.sign(x)*dx/r,Math.sign(y)*dy/r,Math.sign(z)*roll).normalize()
   normal.setXYZ(i,n.x,n.y,n.z)
   // Use a continuous radius on both sides of the join. The two pieces
   // have different tessellation and share the same nominal outer edge.
   if(Y<67&&D<3.12&&r>14.78){
    const R=39.035-.018*D*D
    p.setX(i,(.02+Math.sign(x)*(R-.5*dy*dy/15))*.001)
   }
  }
  // Along the camera shoulder the chamfer blends into the back, then
  // rises again around the lens plate. Its two radii meet at the seam.
  for(let i=0;i<p.count;i++){
   const x=p.getX(i)*1000-.02,y=p.getY(i)*1000,z=-p.getZ(i)*1000
   const X=Math.abs(x)
   if(X<34.3||z<12.5||z>15.1||y<58||y>67.5)continue
   const t=Math.max(0,Math.abs(y+3.29)-66.1)
   const R=X+t*t/30
   const nx=R>37?.23+.36*(R-37):.23+.24*Math.max(0,37-R)**1.56
   const ny=Math.max(0,y-62.8)*.063
   n.set(Math.sign(x)*nx,ny*nx,-1).normalize()
   normal.setXYZ(i,n.x,n.y,n.z)
  }
  normal.needsUpdate=p.needsUpdate=true
  if(name==='Frame')mesh.material.normalMap=null
 }
}
