const dot = (a, b) => a[0]*b[0] + a[1]*b[1] + a[2]*b[2];

// Bounds are used only for fixed geometry. The Dyson and all desktop fans retain their original animated draw path.
export function fixedBounds(batch) {
  if (['Baked | atelier','Baked | lounge','V8 | ink','V8 | pen'].includes(batch.materialName)) return null;
  const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity];
  for (let i=0; i<batch.world.length; i+=4) {
    for (let axis=0; axis<3; axis++) {
      const p = batch.world[i+axis];
      lo[axis] = Math.min(lo[axis], p); hi[axis] = Math.max(hi[axis], p);
    }
  }
  return { c: lo.map((v,i)=>(v+hi[i])*0.5), e: lo.map((v,i)=>(hi[i]-v)*0.5) };
}

// Orthographic, perspective and hybrid camera all use the same lens equation.
export function viewPlanes(camera) {
  const {right, up} = camera, back = camera.forward || camera.back;
  const aspect = (camera.width || camera.w) / (camera.height || camera.h);
  const base = camera.opticalBase ?? camera.base, slope = camera.opticalSlope ?? camera.slope;
  const dx = camera.eye ? dot(camera.eye,right) : camera.offset[0];
  const dy = camera.eye ? dot(camera.eye,up) : camera.offset[1];
  const dz = camera.eye ? dot(camera.eye,back) : camera.eyeDepth;
  function side(axis, offset, sign, extent) {
    const k=extent*slope;
    return [sign*axis[0]+k*back[0], sign*axis[1]+k*back[1], sign*axis[2]+k*back[2], sign*offset+extent*base+k*dz];
  }
  return [side(right,dx,1,aspect),side(right,dx,-1,aspect),side(up,dy,1,1),side(up,dy,-1,1),[...back,dz-0.035]];
}

export function inView(box, planes) {
  if (!box) return true;
  const {c,e} = box;
  for (const [x,y,z,offset] of planes) {
    const minimum = x*c[0] + y*c[1] + z*c[2] - Math.abs(x)*e[0] - Math.abs(y)*e[1] - Math.abs(z)*e[2];
    if (minimum > offset+0.02) return false;
  }
  return true;
}
