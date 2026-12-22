// A 32-unit drawing grid. Stroke profiles are sampled with the same optics
// and bevels as the five navigation marks, including their displacement maps.
const stroke=(width,...points)=>{
  const edges=points.slice(1).map(([u,v],i)=>{
    const [x,y]=points[i], dx=u-x, dy=v-y;
    return [x,y,dx,dy,1/(dx*dx+dy*dy)];
  });
  return (x,y)=>{
    let best=Infinity;
    for (const [u,v,dx,dy,inv] of edges) {
      const px=x-u,py=y-v,t=Math.max(0,Math.min(1,(px*dx+py*dy)*inv));
      best=Math.min(best,(px-t*dx)**2+(py-t*dy)**2);
    }
    return width/2-Math.sqrt(best);
  };
};
const union=(...fields)=>(x,y)=>Math.max(...fields.map(f=>f(x,y)));
const loop=(w,...p)=>stroke(w,...p,p[0]);
const ellipse=(x,y,w,h,t)=>loop(t,...Array.from({length:48},(_,i)=>[x+w*Math.cos(i*Math.PI/24),y+h*Math.sin(i*Math.PI/24)]));
const ring=(r,t)=>(x,y)=>t/2-Math.abs(Math.hypot(x-16,y-16)-r);
const cross=(x,y)=>loop(2.6,[x+1.6,y],[x+9,y],[x+9,y+7.4],[x+7.4,y+9],[x,y+9],[x,y+1.6]);
const blade=i=>{
  const a=i*Math.PI/3,c=Math.cos(a),s=Math.sin(a);
  const rotate=(x,y)=>[16+x*c-y*s,16+x*s+y*c];
  return stroke(2.4,rotate(-.6,-12.1),rotate(6.6,0));
};
export const symbols={
  all:union(cross(4.5,4.5),cross(18.5,4.5),cross(4.5,18.5),cross(18.5,18.5)),
  web:union(ring(12.1,2.7),ellipse(16,16,5.5,11.9,2.35),stroke(2.5,[4,16],[28,16])),
  '3d':union(loop(2.8,[16,3],[27.5,9.6],[27.5,22.4],[16,29],[4.5,22.4],[4.5,9.6]),
    stroke(2.6,[4.5,9.6],[16,16.3],[27.5,9.6]),stroke(2.6,[16,16.5],[16,28.7])),
  video:union(loop(2.7,[5.7,5.5],[29,5.5],[29,23.8],[26.3,26.5],[3,26.5],[3,8.2]),
    loop(2.5,[13.4,11.2],[21.5,16],[13.4,20.8])),
  visual:union(ring(12.25,2.6),...Array.from({length:6},(_,i)=>blade(i))),
  design:union(loop(2.7,[3.5,28.5],[7.2,12.7],[18.6,6.6],[25.4,13.4],[19.3,24.8]),
    stroke(2.7,[4,28],[13.7,18.3]),ellipse(14.8,17.2,2,2,2.45),stroke(3.1,[22.1,3.3],[28.7,9.9])),
  branding:union(loop(2.7,[16,3],[28,9.5],[28,22.5],[16,29],[4,22.5],[4,9.5]),
    stroke(2.65,[10,20.5],[10,12.2],[16,17.1],[22,12.2],[22,20.5]))
};
