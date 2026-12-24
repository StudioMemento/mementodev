// SETA in the wall display. The five scenes were rendered with the home shaders
// at a fixed clock, including the actual moving glass, labels and dock.
// One lossily compressed filmstrip also works in the CPU worker, with no player
// or second WebGL context. Only an in-view screen requests its next frame.
let atlas,loading;
export function loadScreen() {
  if(!loading) loading=(async()=>{
    try {
      const file=await fetch(new URL('./seta-idle.webp',import.meta.url),{priority:'low'});
      if(file.ok)atlas=await createImageBitmap(await file.blob());
    } catch { loading=null; }
  })();
  return loading;
}
export function clearScreen(ctx) {
  ctx.fillStyle='#090909';
  ctx.fillRect(0,0,960,550);
}
export function drawScreen(ctx,time){
  if(!atlas){
    loadScreen();
    ctx.fillStyle='#f9f8f6';
    ctx.font='500 33px sans-serif';ctx.textAlign='center';
    ctx.fillText('M   E   M   E   N   T   O',480,284);
    return;
  }
  const i=Math.floor(time*7+.5)%120;
  const x=i%8*448, y=Math.floor(i/8)*256;
  ctx.imageSmoothingEnabled=true;
  ctx.drawImage(atlas,x+.5,y+13,447,242.5,0,27,960,523);
  // The screen uses its own centred wordmark within the TV bezel.
  ctx.drawImage(atlas,x+125,y+.5,309,12.5,150,0,660,27);
}

// Ray hits on two volumes that follow the head and chest of the deformed rig.
export function castData(actor){
  if(!actor?.center || actor.opacity<.24)return null;
  return {x:actor.x,z:actor.z,center:actor.center,sit:actor.sit};
}
export function pickAvatar(ray,actors,view) {
  const {origin,back}=ray;
  let first=Infinity, target='';
  for(let id=0;id<2;id++){
    const actor=actors[id];
    if(!actor?.center || actor.opacity<.24)continue;
    const [x,y,z]=actor.center;
    const pad=Math.min(.12,12*view.opticalBase/view.height);
    if(view.mode==='inside' && Math.hypot(origin[0]-x,origin[1]-y,origin[2]-z)<.38)continue;
    for(const [cx,cy,cz,rx,ry] of [
      [x,y+.19,z,.253+pad,.265+pad],
      [(x+actor.x)/2,y-.161,(z+actor.z)/2,.208+pad,.278+pad],
      [actor.x,y-.48,actor.z,.173+pad,.295-.15*actor.sit]
    ]){
      const o=[(origin[0]-cx)/rx,(origin[1]-cy)/ry,(origin[2]-cz)/rx];
      const b=[back[0]/rx,back[1]/ry,back[2]/rx];
      const dot=(u,v)=>u[0]*v[0]+u[1]*v[1]+u[2]*v[2];
      const a=dot(b,b),m=dot(o,b),disc=m*m-a*(dot(o,o)-1);
      if(disc<0)continue;
      const t=(m-Math.sqrt(disc))/a;
      if(t>.035 && t<first){first=t;target='actor/'+id}
    }
  }
  return target;
}
