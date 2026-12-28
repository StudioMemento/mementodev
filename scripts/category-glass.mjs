// Signed distances on the same 32-unit grid as the dock. A positive sample
// is glass. Holes, bevels and refraction all use the same boundary.
function shape(...points) {
  const edges=points.map(([x,y],i)=>{
    const [u,v]=points[(i+1)%points.length],dx=u-x,dy=v-y
    return [x,y,dx,dy,1/(dx*dx+dy*dy)]
  })
  return (x,y)=>{
    let inside=false,best=Infinity
    for(const [u,v,dx,dy,inv] of edges){
      const px=x-u,py=y-v,t=Math.max(0,Math.min(1,(px*dx+py*dy)*inv))
      best=Math.min(best,(px-t*dx)**2+(py-t*dy)**2)
      if((v>y)!==(v+dy>y)&&px<dx*py/dy)inside=!inside
    }
    return (inside?1:-1)*Math.sqrt(best)
  }
}
const disk=(u,v,r)=>(x,y)=>r-Math.hypot(x-u,y-v)
const cut=(x,y,w,h,d=2)=>shape([x+d,y],[x+w,y],[x+w,y+h-d],[x+w-d,y+h],[x,y+h],[x,y+d])
const union=(...fields)=>(x,y)=>Math.max(...fields.map(f=>f(x,y)))
const punch=(base,...holes)=>(x,y)=>Math.min(base(x,y),...holes.map(f=>-f(x,y)))
// Each mark has the same optical weight on a 32-unit square. Leave
// open channels for the backdrop and keep the counters visible at 22px.
const bar=(x,y,w,h)=>cut(x,y,w,h,.03)
const oval=(rx,ry)=>(x,y)=>(1-Math.hypot((x-16)/rx,(y-16)/ry))*Math.min(rx,ry)
const turn=(field,i,n)=>(x,y)=>{
  const t=-i*2*Math.PI/n,c=Math.cos(t),s=Math.sin(t)
  return field(16+c*(x-16)-s*(y-16),16+s*(x-16)+c*(y-16))
}
const repeat=(field,n)=>union(...Array.from({length:n},(_,i)=>turn(field,i,n)))
const ring=(u,v,r,t)=>punch(disk(u,v,r),disk(u,v,r-t))
const tile=(x,y)=>punch(cut(x,y,12.25,12.25,2.65),cut(x+2.8,y+2.8,6.65,6.65,.98))
const hex=shape([16,1],[29.5,8.5],[29.5,23.5],[16,31],[2.5,23.5],[2.5,8.5])
const prism=shape([16,4.35],[25.2,9.42],[16,14.55],[6.8,9.42])
const left=shape([5.35,11.86],[14.57,17.05],[14.57,26.84],[5.35,21.77])
const right=(x,y)=>left(32-x,y)
const petal=shape([16,1],[20.6,9.8],[16,13.2],[11.4,9.8])
const nib=shape([1.25,30.75],[6.1,13.4],[18.8,7.15],[24.85,13.2],[18.6,25.9])
const slit=shape([1,29],[12.9,17.1],[14.9,19.1],[3,31])
export const symbols={
  all:union(cut(2.1,2.1,12.25,12.25,2.65),tile(17.65,2.1),tile(2.1,17.65),tile(17.65,17.65)),
  web:union(ring(16,16,14.4,2.75),punch(oval(7.5,13.5),oval(4.85,11.95)),bar(2.7,14.6,26.6,2.8)),
  '3d':punch(hex,prism,left,right),
  video:union(punch(cut(1.15,4.5,29.7,23,4.5),cut(4.15,7.5,23.7,17,2.5)),shape([12,10],[22.4,16],[12,22])),
  visual:union(ring(16,16,14.5,2.7),repeat(shape([10.8,3.8],[13.7,3.4],[21.5,17.5],[19.1,18.9]),6)),
  design:union(punch(nib,disk(14,18,3.4),slit),shape([18.95,3.7],[22.1,.55],[31.45,9.9],[28.3,13.05])),
  branding:union(repeat(petal,4),repeat(shape([3,3],[11.3,5.7],[8.95,10.05],[5.7,11.3]),4))
}
