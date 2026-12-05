// Planar travel in metres. The renderer's forward vector points from the scene to the eye.
export function moveInside(camera, lateral, forward, seconds, clearance) {
  if (camera.mode !== 'inside' || !camera.interior) return false;
  const length = Math.hypot(lateral, forward);
  if (!Number.isFinite(length) || length < .001 || !(seconds > 0)) return false;
  const sin = Math.sin(camera.yaw), cos = Math.cos(camera.yaw);
  const direction = [(lateral*cos-forward*sin)/length, 0, (-lateral*sin-forward*cos)/length];
  const distance = Math.min(1,length) * Math.min(.075, seconds) * 1.15;
  const step = clearance(camera.interior,camera.eye,direction,distance);
  if (!(step > .00001)) return false;
  camera.eye = camera.eye.map((value,i) => value + step*direction[i]);
  camera.dollyOrigin = camera.eye.slice();
  camera.targetDepth = camera.depth = 0;
  camera.trail.length = 0;
  return true;
}

export function installJoystick(move) {
  const pad = document.querySelector('#walk-stick'), nub = pad.firstElementChild;
  let pointer = null, x = 0, y = 0, previous = 0, frame = 0;
  function reset() {
    cancelAnimationFrame(frame); frame = previous = 0;
    const captured = pointer;
    pointer = null; x = y = 0;
    if (captured !== null && pad.hasPointerCapture(captured)) pad.releasePointerCapture(captured);
    nub.style.transform = '';
  }
  function update(event) {
    const box = pad.getBoundingClientRect(), radius = Math.max(12,box.width * .32);
    let dx = (event.clientX - box.left - box.width/2)/radius, dy = (event.clientY-box.top-box.height/2)/radius;
    const scale = Math.max(1,Math.hypot(dx,dy));
    dx /= scale; dy /= scale;
    nub.style.transform = `translate(${dx*radius}px,${dy*radius}px)`;
    const length = Math.hypot(dx,dy), gain = length > .1 ? (length-.1)/(.9*length) : 0;
    x = dx*gain; y = -dy*gain;
  }
  function tick(now) {
    if (pointer === null || pad.hidden) return;
    if (previous) move(x,y,(now-previous)/1000);
    previous=now;frame=requestAnimationFrame(tick);
  }
  pad.addEventListener('pointerdown', e => {
    if (pointer !== null || e.button !== 0) return;
    e.preventDefault(); pointer=e.pointerId;pad.setPointerCapture(pointer);
    update(e);frame=requestAnimationFrame(tick);
  });
  pad.addEventListener('pointermove', e=>{if(e.pointerId===pointer)update(e);});
  for (const type of ['pointerup','pointercancel','lostpointercapture']) pad.addEventListener(type,e=>{if(e.pointerId===pointer)reset();});
  pad.addEventListener('keydown',e=>{
    const v={ArrowUp:[0,1],w:[0,1],ArrowDown:[0,-1],s:[0,-1],ArrowLeft:[-1,0],a:[-1,0],ArrowRight:[1,0],d:[1,0]}[e.key];
    if (v){e.preventDefault();move(...v,.075);}
  });
  window.addEventListener('blur',reset);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)reset();});
  return visible=>{reset();pad.hidden=!visible;};
}
