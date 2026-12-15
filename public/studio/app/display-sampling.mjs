const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];

// Group split primitives so both workstations of a shared display atlas are covered.
export function screenBounds(batches) {
  const ranges=new Map();
  for(const batch of batches){
    if(!/^display\s*\|/i.test(batch.materialName))continue;
    let box=ranges.get(batch.image);
    if(!box){box={min:[Infinity,Infinity,Infinity],max:[-Infinity,-Infinity,-Infinity]};ranges.set(batch.image,box);}
    const p=batch.world;
    for(let i=0;i<p.length;i+=4)for(let k=0;k<3;k++){
      box.min[k]=Math.min(box.min[k],p[i+k]);box.max[k]=Math.max(box.max[k],p[i+k]);
    }
  }
  for(const [id,b] of ranges) {
    const center=b.min.map((n,k)=>(n+b.max[k])/2);
    ranges.set(id,{center,radius:Math.hypot(...center.map((n,k)=>n-b.min[k]))});
  }
  return ranges;
}

export function screenVisible(bound,camera) {
  if(!bound || !camera)return true;
  const {center,radius}=bound, {right,up}=camera, back=camera.forward||camera.back;
  const x=dot(center,right)-(camera.eye?dot(camera.eye,right):camera.offset[0]);
  const y=dot(center,up)-(camera.eye?dot(camera.eye,up):camera.offset[1]);
  const d=(camera.eye?dot(camera.eye,back):camera.eyeDepth)-dot(center,back);
  if(d+radius<.035)return false;
  const aspect=(camera.width||camera.w)/(camera.height||camera.h);
  const slope=camera.opticalSlope??camera.slope;
  const half=(camera.opticalBase??camera.base)+slope*d;
  return Math.abs(x)<=aspect*half+radius*(1+aspect*Math.abs(slope))
    && Math.abs(y)<=half+radius*(1+Math.abs(slope));
}
