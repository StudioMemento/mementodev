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
const reference = slope(32);
export function studioView(camera) {
  if (camera.mode === 'inside') return camera;
  const {eye, forward, opticalBase, radius, mobileFov} = camera;
  if (!mobileFov) return {...camera, eye:eye.map((v,k) => v + forward[k] * 8)};
  // Match the existing composition at the orbit centre at 32 degrees.
  // Pinch changes camera distance. Only the slider changes vertical FOV.
  const distance = opticalBase / reference;
  const opticalSlope = slope(mobileFov);
  return {
    ...camera, eye:eye.map((v,k) => v + forward[k] * (distance - radius)),
    opticalBase:0, opticalSlope, halfHeight:distance * opticalSlope
  };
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

export function mountStudioControls(camera, redraw) {
  const language = document.querySelector('.mm-lang');
  language.setAttribute('aria-label', document.documentElement.lang.startsWith('en') ? 'Language and audio' : 'Lingua e audio');
  language.append(document.getElementById('sound'));
  const mobile = matchMedia('(max-width:767px), (pointer:coarse)');
  const slider = document.getElementById('studio-fov');
  const label = document.getElementById('studio-angle');
  function changeLens() {
    const value = slider.valueAsNumber;
    camera.mobileFov = mobile.matches ? value : null;
    label.value = value + '°';
    slider.setAttribute('aria-valuetext', label.value);
    slider.style.setProperty('--fill', (value - slider.min) / (slider.max - slider.min) * 100 + '%');
    redraw();
  }
  slider.addEventListener('input', changeLens);
  // A second press on the active exterior view resets both orbit and lens.
  // Switching to the interior and back keeps the chosen field of view.
  const exterior = document.querySelector('button[data-view="outside"]');
  exterior.addEventListener('click', () => {
    if (camera.mode !== 'outside' || !mobile.matches) return;
    slider.value = slider.defaultValue;
    changeLens();
  }, {capture:true});
  if (mobile.addEventListener) mobile.addEventListener('change', changeLens);
  else mobile.addListener(changeLens);
  changeLens();
}

// Same order as the two rows of four UV tiles in posters.webp.
export const billboardPaths = [
  'footwear-lvx', 'studio-2026', 'via-roma', 'cardoheaven',
  'clothing-rage', 'hypercity', 'auren', 'visualref'
].map(id => '/portfolio/' + id + '/');
