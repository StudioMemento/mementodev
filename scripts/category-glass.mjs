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
const pointer=shape([13,12],[30,18],[23,20.5],[28.8,27],[25,30],[19.4,23.2],[15.2,29])
const slash=x=>shape([x,3],[x+3.1,3],[x-1,10],[x-4.1,10])
export const symbols={
  all:union(cut(2,2,11,16),cut(16,2,14,9),cut(2,21,11,9),cut(16,14,14,16)),
  web:union(shape([4,3],[30,3],[30,15],[26.5,13.8],[26.5,9.5],[5,9.5],[5,22],[12,22],[12.5,25.5],[1.5,25.5],[1.5,5.5]),pointer),
  '3d':union(shape([16,1],[29,8],[16,15],[3,8]),shape([2.5,10.8],[14.5,17.4],[14.5,31],[2.5,24.3]),
    shape([17.5,17.4],[29.5,10.8],[29.5,24.3],[17.5,31])),
  video:union(punch(cut(2,3,28,6,1.8),slash(11),slash(20),slash(29)),
    punch(cut(2,11.3,28,18,2),shape([12,14.4],[23,20.3],[12,26.2]))),
  visual:union(punch(cut(2,3,28,26,3),shape([5,6],[27,6],[27,21],[21,15],[17.7,18.3],[12.2,12.8],[5,20])),disk(21.3,10.5,2.7)),
  design:union(shape([2,22],[18.5,5.5],[24,11],[7.5,27.5],[1,29]),
    shape([20.4,3.6],[23,1],[28.5,6.5],[25.9,9.1]),
    punch(shape([11,30],[30,11],[30,30]),shape([20,26.5],[26.5,20],[26.5,26.5]))),
  branding:punch(shape([2,4.5],[4.5,2],[16.8,2],[31,16.2],[16.2,31],[2,16.8]),
    disk(8.1,8.1,2.45),shape([17,9],[19.4,14.6],[25,17],[19.4,19.4],[17,25],[14.6,19.4],[9,17],[14.6,14.6]))
}
