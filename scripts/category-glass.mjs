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
const ring=(u,v,r,t)=>punch(disk(u,v,r),disk(u,v,r-t))
const tile=(x,y)=>punch(cut(x,y,12.25,12.25,2.65),cut(x+2.8,y+2.8,6.65,6.65,.98))
const hex=shape([16,1],[29.5,8.5],[29.5,23.5],[16,31],[2.5,23.5],[2.5,8.5])
const prism=shape([16,4.35],[25.2,9.42],[16,14.55],[6.8,9.42])
const left=shape([5.35,11.86],[14.57,17.05],[14.57,26.84],[5.35,21.77])
const right=(x,y)=>left(32-x,y)
// Landscape in a cut photographic frame. A strip of clear glass separates
// the two summits even at the smallest size in the mobile category rail.
const frame=punch(cut(1,3.55,30,24.9,4.35),cut(3.92,6.47,24.16,19.06,2.52))
const landscape=union(
  shape([3.2,23.2],[11.3,14.7],[20.6,24.8],[22,27],[3.2,27]),
  shape([16.35,16.75],[21.55,11.4],[29,19.6],[29,26.8],[25.5,26.8])
)
// Set square and drawing pencil. Both use a 45-degree diagonal.
const square=punch(shape([2.5,2.1],[29.9,29.5],[2.5,29.5]),shape([5.5,9.4],[22.6,26.5],[5.5,26.5]))
const pencil=union(shape([8.9,5.25],[12.68,1.47],[26.82,15.61],[23.04,19.39]),
  shape([24.62,20.97],[28.4,17.19],[30.13,22.7]))
// Tag with a punched registration hole and a four-point glint.
const tag=shape([1.7,4.9],[4.9,1.7],[16.85,1.7],[30.9,15.75],[15.75,30.9],[1.7,16.85])
const glint=shape([16.75,9.8],[18.7,14.8],[23.7,16.75],[18.7,18.7],[16.75,23.7],[14.8,18.7],[9.8,16.75],[14.8,14.8])
// Shared by the glass generator and the two localized catalogues.
export const filterRevision=id=>['visual','design','branding'].includes(id)?70:68;
export const symbols={
  all:union(cut(2.1,2.1,12.25,12.25,2.65),tile(17.65,2.1),tile(2.1,17.65),tile(17.65,17.65)),
  web:union(ring(16,16,14.4,2.75),punch(oval(7.5,13.5),oval(4.85,11.95)),bar(2.7,14.6,26.6,2.8)),
  '3d':punch(hex,prism,left,right),
  video:union(punch(cut(1.15,4.5,29.7,23,4.5),cut(4.15,7.5,23.7,17,2.5)),shape([12,10],[22.4,16],[12,22])),
  visual:union(frame,landscape,disk(9.15,11.2,2.22)),
  design:union(square,pencil),
  branding:punch(tag,disk(7.5,7.5,2.23),glint)
}
