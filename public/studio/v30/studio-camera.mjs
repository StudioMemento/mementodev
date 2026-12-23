// Model coordinates in metres (X,Z). Keep both openings between partitions.
// The separate shell supplies the curved window and its return on the right.
const plan = [
  [-3.282,-3.04,-3.282,1.413],[-3.282,-3.04,2.438,-3.04],
  [2.438,-3.04,2.438,-2.125],[2.438,-2.125,3.21,-2.125],
  [3.21,-2.125,3.21,.016],[2.61,.016,3.21,.016],
  [-1.848,-3.04,-1.731,-1.036],
  [-3.282,-2.155,-2.687,-2.038],[-1.901,-2.155,-1.848,-2.038],
  [-3.282,-1.153,-2.687,-1.036],[-1.901,-1.153,-1.848,-1.036]
];
export const wallRadius = .16;
export function studioWalls(glass) {
  function horizontal(x,z) {
    // Sample the structural shell through the panes. Skip the room mesh,
    // the animated furniture volumes and floor trim even when dollying down.
    let nearest = glass ? glass.distance(x, 1.58, z) ** 2 : Infinity;
    for (const [left, back, right, front] of plan) {
      const dx = Math.max(left - x, 0, x - right);
      const dz = Math.max(back - z, 0, z - front);
      nearest = Math.min(nearest, dx * dx + dz * dz);
    }
    return Math.sqrt(nearest);
  }
  return {horizontal, distance:(x,y,z) => Math.min(y, 2.696 - y, horizontal(x,z))};
}

// Sweep the whole step, then slide the remainder along the local wall tangent.
export function studioWalk(camera, side, ahead, sweep) {
  const {interior, yaw, eye} = camera;
  if (camera.mode !== 'inside' || !interior || !Number.isFinite(side + ahead)) return false;
  const sin = Math.sin(yaw), cos = Math.cos(yaw);
  let dx = side * cos - ahead * sin, dz = -side * sin - ahead * cos;
  let [x, y, z] = eye;
  const {horizontal} = interior;
  for (let pass = 0; pass < 3; pass++) {
    const length = Math.hypot(dx, dz);
    if (length < 1e-6) break;
    const step = sweep(interior, [x, y, z], [dx / length, 0, dz / length], length, wallRadius);
    x += dx * step / length;
    z += dz * step / length;
    if (step >= length - 1e-6) break;
    const h = .001;
    const nx = horizontal(x + h, z) - horizontal(x - h, z);
    const nz = horizontal(x, z + h) - horizontal(x, z - h);
    const norms = nx * nx + nz * nz;
    if (norms < 1e-12) break;
    const along = (dx * nx + dz * nz) / norms;
    dx = (dx - along * nx) * (1 - step / length);
    dz = (dz - along * nz) * (1 - step / length);
  }
  if (Math.hypot(x - eye[0], z - eye[2]) < 1e-6) return false;
  camera.eye = [x, y, z];
  camera.dollyOrigin = camera.eye.slice();
  camera.depth = camera.targetDepth = camera.zoomSpeed = 0;
  camera.trail.length = 0;
  return true;
}

const slope = angle => Math.tan(angle * Math.PI / 360);
// V30 used parallel rays throughout the exterior. Zoom changes the
// orthographic extent in syncLens(), never the direction of a fog ray.
// Move only the clip origin along the parallel ray. The outer loop reaches
// 21 m from the centre. Leave room for the rotors even at maximum zoom.
// The world-space height samples of the fog are unchanged.
export const clipOffset=22;
export function studioView(camera) {
  if(camera.mode==='inside') return camera;
  return {...camera, eye:camera.eye.map((v,k)=>v+clipOffset*camera.forward[k]),
    opticalBase:camera.opticalBase,opticalSlope:0,halfHeight:camera.opticalBase};
}

// Project the pointer back through the same lens as the GPU and CPU renderers.
export function studioRay(view, x, y) {
  const {eye, width, height, right, up, forward, opticalBase, opticalSlope} = view;
  const u = (2 * x - width) / height, v = 1 - 2 * y / height;
  const screen = right.map((n,k) => n * u + up[k] * v);
  return {
    origin:eye.map((n,k) => n + screen[k] * opticalBase),
    back:forward.map((n,k) => n - screen[k] * opticalSlope)
  };
}

export function studioOccluded(origin, back, limit, boxes) {
  for (const [min, max] of boxes) {
    let entry = 0, exit = limit;
    for (let axis = 0; axis < 3; axis++) {
      const p = origin[axis], d = back[axis];
      if (Math.abs(d) < 1e-8) {
        if (p < min[axis] || p > max[axis]) { exit = -1; break; }
        continue;
      }
      const a = (p - max[axis]) / d, b = (p - min[axis]) / d;
      entry = Math.max(entry, Math.min(a,b));
      exit = Math.min(exit, Math.max(a,b));
    }
    if (exit > entry) return true;
  }
  return false;
}

// Normalise the lens on the long side of the viewport. A wide desktop
// window must not turn a portrait setting into a telephoto crop on rotation.
// Interpolate tan(FOV/2), the extent covered at unit distance.
const degrees=s=>Math.atan(s)*360/Math.PI;
const span=aspect=>Math.max(1,aspect);
export function interiorLens(aspect,position) {
  const maxAngle=aspect>1?110+8*Math.min(1,(aspect-1)/.78):110;
  const min=slope(78),max=slope(maxAngle);
  return degrees((min+(max-min)*clamp(position,0,1))/span(aspect));
}
export function defaultInsideFov(aspect) {
  return interiorLens(aspect,.53);
}
export function magnifiedFov(fov,ratio,aspect=1) {
  const r=Number.isFinite(ratio)&&ratio>0?ratio:1;
  return clamp(degrees(slope(fov)/r),interiorLens(aspect,0),interiorLens(aspect,1));
}
function lensPosition(fov,aspect){
  const min=slope(interiorLens(aspect,0)),max=slope(interiorLens(aspect,1));
  return clamp((slope(fov)-min)/(max-min),0,1);
}
export function orbitByStick(camera, x, y, dt) {
  if(camera.mode!=='outside'||!(x||y)) return false;
  const rate=Math.min(.06,dt);
  camera.rotate(-x*rate*1.1,y*rate*.55);
  return camera.yaw!==camera.targetYaw || camera.pitch!==camera.targetPitch;
}
// The range controls orbit distance. The travel limit is sampled against the
// existing wall sweep for this direction, so the end of the rail is reachable.
// Even along the cutaway (where no wall is hit), keep the rotating
// eye outside the 4.4 m diagonal envelope of the studio at full zoom.
export const nearRadius=3.65, farRadius=10.8;
const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
export function radiusAt(value,near) {
  return farRadius * Math.pow(near/farRadius,clamp(value,0,1));
}
export function sliderAt(radius,near) {
  return clamp(Math.log(radius/farRadius)/Math.log(near/farRadius),0,1);
}

export function mountStudioControls(camera, redraw, cancelQueuedZoom) {
  const slider=document.getElementById('studio-lens');
  const stick=document.getElementById('walk-stick');
  const en=document.documentElement.lang.startsWith('en');
  let interior=null, near=5, lastField, yaw, pitch, aspect, shown;

  function travelLimit() {
    const ratio=camera.width/camera.height;
    if(lastField===camera.exterior && yaw===camera.yaw && pitch===camera.pitch && aspect===ratio) return;
    lastField=camera.exterior; yaw=camera.yaw; pitch=camera.pitch; aspect=ratio;
    near=clamp(camera.reachableRadius(yaw,pitch,farRadius,nearRadius)+.002,nearRadius,farRadius-.01);
  }
  function display(value,text) {
    if(shown===value && slider.getAttribute("aria-valuetext")===text) return;
    shown=value;
    slider.value=String(value);
    slider.setAttribute('aria-valuetext',text);
    slider.style.setProperty('--fill',String((value-Number(slider.min))/(Number(slider.max)-Number(slider.min))));
  }
  function reflectZoom() {
    const value=Math.round(1000*sliderAt(camera.targetRadius,near));
    display(value,Math.round(value/10)+'%');
  }
  function reflectInside() {
    const aspect=camera.width/camera.height;
    camera.insideFov=interior===null?defaultInsideFov(aspect):interiorLens(aspect,interior);
    const position=interior??.53;
    const label=position<.15?(en?'Natural':'Naturale'):position>.84?'Ultrawide':(en?'Wide':'Grandangolo');
    const angle=Math.round(degrees(slope(camera.insideFov)*span(aspect)));
    display(Math.round(1000*position),label+' · '+angle+'°');
  }
  function sync() {
    const inside=camera.mode==='inside';
    shown=undefined;
    slider.min=0;
    slider.max=1000;
    slider.setAttribute('aria-label',inside?(en?'Interior field of view':'Campo visivo interno'):(en?'Exterior zoom':'Zoom esterno'));
    stick.setAttribute('aria-label',inside?(en?'Walk. Drag or use arrow keys.':'Cammina. Trascina o usa le frecce.'):(en?'Orbit. Drag or use arrow keys.':'Ruota lo studio. Trascina o usa le frecce.'));
    if(inside) reflectInside();
    else {travelLimit();reflectZoom();}
    camera.syncLens();
  }
  camera.refreshControls=sync;
  camera.resetLens=()=>{
    if(camera.mode==='inside') interior=null;
  };
  camera.pinchLens=ratio=>{
    if(camera.mode!=='inside') return;
    const aspect=camera.width/camera.height;
    interior=lensPosition(magnifiedFov(camera.insideFov,ratio,aspect),aspect);
    reflectInside(); camera.syncLens(); redraw();
  };
  camera.stepLens=()=>{
    if(camera.mode==='outside'){travelLimit();reflectZoom();}
    return false;
  };
  slider.addEventListener('input',()=>{
    const value=slider.valueAsNumber;
    if(camera.mode==='outside') {
      cancelQueuedZoom();
      travelLimit();
      const goal=radiusAt(value/1000,near);
      // Sliding is direct manipulation. Use the swept, reachable bounds
      // and reset any spring left over from the preceding wheel or pinch.
      camera.hold({mode:'outside',yaw:camera.yaw,pitch:camera.pitch,radius:goal});
      reflectZoom();
    } else {
      interior=value/1000;
      reflectInside(); camera.syncLens();
    }
    redraw();
  });
  sync();
}

