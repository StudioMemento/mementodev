const DEG = Math.PI / 180;
const VIEW = [0, 1.28, -.48];
const ENTRANCE = [.39080102, 1.58, -.67];
// Orthographic registration of the 2047 × 797 opening shot to the room mesh.
const INITIAL_YAW = 39.697051 * DEG;
const INITIAL_PITCH = 24.871278 * DEG;
const OPENING_HALF_HEIGHT = 4.6121555;
const OPENING_LIFT = 1.4661095;
const OPENING_OFFSET_RIGHT = .0593533;
const START_RADIUS = 9;
const MAX_RADIUS = 10.8;
export const CAMERA_CLEARANCE = .4;
export const OUTSIDE_ANGLES = { minYaw: 0, maxYaw: 90 * DEG, minPitch: 11 * DEG, maxPitch: 32 * DEG };
const guard = CAMERA_CLEARANCE + .0005;
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const smoothstep = x => x * x * (3 - 2 * x);
const addScaled = (start, dir, d) => start.map((x, i) => x + dir[i] * d);

function direction(yaw, pitch) {
  const c = Math.cos(pitch);
  return [Math.sin(yaw) * c, Math.sin(pitch), Math.cos(yaw) * c];
}
function cameraUp(yaw, pitch) {
  const s = Math.sin(pitch);
  return [-Math.sin(yaw) * s, Math.cos(pitch), -Math.cos(yaw) * s];
}
function overviewFraction(radius) {
  return smoothstep(clamp((radius - 3.5) / (START_RADIUS - 3.5), 0, 1));
}
function overviewFraming(aspect) {
  const ramp = Math.max(0, Math.min(1, (aspect - .75) / .32));
  const vertical = 1 - smoothstep(clamp((aspect - .49) / .48,0,1));
  const lift = 1.15 + 1.13 * vertical + (OPENING_LIFT - 1.15) * smoothstep(ramp);
  const widthShare = .89 - .156 * vertical - .44 * Math.max(0, Math.min(1, (aspect - .85) / .93));
  // Reveal the terraces and the return of the viaduct on narrow displays.
  // Blend back to the registered composition in landscape.
  const rail = 4.18 + (6.35-4.18)*smoothstep(clamp((aspect-.735)/.59,0,1));
  const half = Math.max(OPENING_HALF_HEIGHT, 7.57 / (2 * widthShare * aspect), rail / aspect);
  return { half, lift };
}
function outsideEye(yaw, pitch, radius, aspect) {
  const overview = overviewFraction(radius);
  const lift = overview * overviewFraming(aspect).lift;
  const orbit = addScaled(VIEW, direction(yaw, pitch), radius);
  orbit[0] += overview * OPENING_OFFSET_RIGHT * Math.cos(yaw);
  orbit[2] -= overview * OPENING_OFFSET_RIGHT * Math.sin(yaw);
  return addScaled(orbit, cameraUp(yaw, pitch), -lift);
}

// Distances come from real triangles. Near a tangent a short forward probe lets the
// eye move away from contact or alongside it without an artificial push backwards.
export function travelToClearance(field, from, unitDir, length, clearance = guard) {
  if (!field || !(length > 0) || !Number.isFinite(length)) return 0;
  let t = 0;
  const distanceAt = d => field.distance(from[0] + unitDir[0] * d, from[1] + unitDir[1] * d, from[2] + unitDir[2] * d);
  let nearest = distanceAt(0);
  for (let i = 0; t < length && i < 2048; i++) {
    const gap = nearest - clearance;
    if (gap >= length - t + .00002) return length;
    const next = Math.min(length, t + Math.max(.018, .94 * gap));
    const distance = distanceAt(next);
    if (distance + .00002 < clearance && distance < nearest - .000002) {
      let lo = t, hi = next;
      // The safety allowance is greater than quantization and chord error.
      const threshold = Math.min(nearest, clearance);
      while (hi - lo > .00003) {
        const mid = (lo + hi) / 2;
        if (distanceAt(mid) < threshold) hi = mid;
        else lo = mid;
      }
      return lo;
    }
    t = next;
    nearest = distance;
  }
  return t;
}

function safeFraction(field, from, to, clearance) {
  const delta = to.map((v, i) => v - from[i]);
  const distance = Math.hypot(...delta);
  if (distance < .000001) return 1;
  return Math.min(1, travelToClearance(field, from, delta.map(x => x / distance), distance, clearance) / distance);
}

// Closed form of a critically damped spring. High-frequency trackpad events change the
// destination, while position and velocity remain continuous between rendered frames.
function approach(value, target, velocity, dt, frequency, speedLimit) {
  const error = value - target;
  if (error === 0 || (Math.abs(error) < .000035 && Math.abs(velocity) < .0009)) return [target, 0];
  const horizon = 2 * speedLimit / frequency;
  const localError = clamp(error, -horizon, horizon);
  const slope = velocity + frequency * localError;
  const decay = Math.exp(-frequency * dt);
  const position = value - localError + (localError + slope * dt) * decay;
  if ((position - target) * error < 0) return [target, 0];
  return [position, (velocity - frequency * slope * dt) * decay];
}

export class StudioCamera {
  constructor(field, outsideClearance = CAMERA_CLEARANCE) {
    this.outsideClearance = outsideClearance + .0005;
    this.exterior = field;
    this.width = 1280;
    this.height = 850;
    this.setView('outside');
  }
  setInteriorField(field) {
    const room = this.exterior;
    this.interior = { distance(x, y, z) { return Math.min(room.distance(x, y, z), field.distance(x, y, z)); } };
  }
  setView(mode) {
    if (!['inside', 'outside'].includes(mode) || (mode === 'inside' && !this.interior)) return;
    this.mode = mode;
    const inside = mode === 'inside';
    this.yaw = this.targetYaw = inside ? 0 : INITIAL_YAW;
    this.pitch = this.targetPitch = inside ? .095 : INITIAL_PITCH;
    this.radius = this.targetRadius = START_RADIUS;
    this.depth = this.targetDepth = 0;
    this.zoomSpeed = 0;
    this.trail = [];
    this.dollyOrigin = ENTRANCE.slice();
    this.eye = inside ? ENTRANCE.slice() : outsideEye(this.yaw, this.pitch, this.radius, this.width / this.height);
    this.syncLens();
  }
  resize(width, height) {
    this.width = Math.max(1, width);
    this.height = Math.max(1, height);
    if (this.mode === 'outside') this.eye = outsideEye(this.yaw, this.pitch, this.radius, this.width / this.height);
    this.syncLens();
  }
  rotate(horizontal, vertical) {
    if (!Number.isFinite(horizontal) || !Number.isFinite(vertical)) return;
    if (this.mode === 'outside') {
      this.targetYaw = clamp(this.targetYaw + horizontal, OUTSIDE_ANGLES.minYaw, OUTSIDE_ANGLES.maxYaw);
      this.targetPitch = clamp(this.targetPitch + vertical, OUTSIDE_ANGLES.minPitch, OUTSIDE_ANGLES.maxPitch);
    } else {
      this.targetYaw -= horizontal;
      this.targetPitch = clamp(this.targetPitch - vertical, -72 * DEG, 72 * DEG);
    }
  }
  // Check eye, torso and shin height so the walk also respects tables and seats.
  walk(lateral, forward) {
    if (this.mode !== 'inside' || !this.interior) return false;
    const length = Math.hypot(lateral, forward);
    if (!Number.isFinite(length) || length < .000001) return false;
    const sin = Math.sin(this.yaw), cos = Math.cos(this.yaw);
    const dx = lateral * cos - forward * sin, dz = -lateral * sin - forward * cos;
    const sweep = (direction, distance) => {
      const eye = this.eye, field = this.interior;
      let allowed = travelToClearance(field, eye, direction, distance);
      for (const height of [.34, .86]) {
        if (allowed < .000001) break;
        allowed = travelToClearance(field, [eye[0], height, eye[2]], direction, allowed, .24);
      }
      if (allowed > 0) this.eye = addScaled(eye, direction, allowed);
      return allowed;
    };
    const fraction = sweep([dx / length, 0, dz / length], length) / length;
    let moved = fraction * length;
    if (fraction < .999 && Math.abs(dx) > .00001 && Math.abs(dz) > .00001) {
      // Keep the unobstructed component when a diagonal meets a wall or a desk.
      moved += sweep([Math.sign(dx), 0, 0], Math.abs(dx) * (1 - fraction));
      moved += sweep([0, 0, Math.sign(dz)], Math.abs(dz) * (1 - fraction));
    }
    if (moved < .000001) return false;
    this.dollyOrigin = this.eye.slice();
    this.depth = this.targetDepth = this.zoomSpeed = 0;
    this.trail.length = 0;
    return true;
  }
  slide(metres) { return this.walk(clamp(metres, -.25, .25), 0); }
  magnify(factor) {
    if (!(factor > 0) || !Number.isFinite(factor)) return;
    const change = Math.log(factor);
    if (!change) return;
    if (this.mode === 'outside') {
      // On reversal, take the new input from the displayed pose. A queued inward
      // destination behind an obstacle must never swallow the first outward detent.
      const reversing = (this.targetRadius - this.radius) * change > 0;
      const current = reversing ? this.radius : this.targetRadius;
      if (reversing) this.zoomSpeed = 0;
      const scale = (current > 3 ? Math.log(current / 3) : current / 3 - 1) - change;
      this.targetRadius = clamp(scale > 0 ? 3 * Math.exp(scale) : 3 * (1 + scale), .6, MAX_RADIUS);
    } else {
      const reversing = (this.targetDepth - this.depth) * change < 0;
      if (reversing) this.zoomSpeed = 0;
      this.targetDepth = clamp((reversing ? this.depth : this.targetDepth) + 1.35 * change, 0, 12);
    }
  }
  reachableRadius(yaw, pitch, start, end) {
    if (start === end) return end;
    const aspect = this.width / this.height;
    const steps = Math.max(1, Math.ceil(Math.abs(end - start) / .12));
    let last = start, eye = outsideEye(yaw, pitch, start, aspect);
    for (let i = 1; i <= steps; i++) {
      const next = start + (end - start) * i / steps;
      const dest = outsideEye(yaw, pitch, next, aspect);
      const fraction = safeFraction(this.exterior, eye, dest, this.outsideClearance);
      if (fraction < .99999) return last + (next - last) * fraction;
      last = next;
      eye = dest;
    }
    return end;
  }
  step(elapsed, reduced = false) {
    const zooming = this.mode === 'outside' ? this.radius !== this.targetRadius : this.depth !== this.targetDepth;
    if (!zooming && this.yaw === this.targetYaw && this.pitch === this.targetPitch) {
      this.zoomSpeed = 0;
      return false;
    }
    const dt = clamp(elapsed, 0, .085);
    const oldYaw = this.yaw, oldPitch = this.pitch, oldZoom = this.mode === 'outside' ? this.radius : this.depth;
    // Even with decorative motion disabled, one wheel detent must not teleport the eye.
    const dolly = (v, t, speed, maxSpeed) => approach(v, t, speed, dt, reduced ? 25 : 20, maxSpeed);
    // A short time-based follow filters noisy touch samples at any refresh rate.
    const follow = reduced ? 1 : -Math.expm1(-32 * dt);
    const turn = (angle, goal) => Math.abs(goal - angle) < .00012 ? goal : angle + (goal - angle) * follow;
    let yaw = turn(oldYaw, this.targetYaw);
    let pitch = turn(oldPitch, this.targetPitch);
    const turning = yaw !== oldYaw || pitch !== oldPitch;
    if (this.mode === 'outside') {
      const aspect = this.width / this.height;
      if (turning) {
        // A fast drag can cross an obstacle even when both endpoints are clear.
        const arc = Math.max(Math.abs(yaw - oldYaw), Math.abs(pitch - oldPitch));
        const count = Math.max(1, Math.ceil(arc / (.12 / Math.sqrt(Math.max(1, this.radius)))));
        let previous = this.eye;
        for (let i = 1; i <= count; i++) {
          const t = i / count;
          const eye = outsideEye(oldYaw + (yaw - oldYaw) * t, oldPitch + (pitch - oldPitch) * t, this.radius, aspect);
          const fraction = safeFraction(this.exterior, previous, eye, this.outsideClearance);
          if (fraction < .99999) {
            const f = (i - 1 + fraction) / count;
            yaw = this.targetYaw = oldYaw + (yaw - oldYaw) * f;
            pitch = this.targetPitch = oldPitch + (pitch - oldPitch) * f;
            break;
          }
          previous = eye;
        }
      }
      const [nextRadius, speed] = dolly(this.radius, this.targetRadius, this.zoomSpeed, clamp(this.radius * .95, 1.45, 8.5));
      // Sweep only this frame's displacement. Checking the entire queued wheel
      // gesture every frame caused long BVH traversals during a fast pinch.
      this.radius = this.reachableRadius(yaw, pitch, this.radius, nextRadius);
      this.zoomSpeed = speed;
      if (Math.abs(this.radius - nextRadius) > .000001) {
        this.targetRadius = this.radius;
        this.zoomSpeed = 0;
      }
      this.eye = outsideEye(yaw, pitch, this.radius, aspect);
    } else {
      const dir = direction(yaw, pitch).map(v => -v);
      const [next, speed] = dolly(this.depth, this.targetDepth, this.depth === this.targetDepth ? 0 : this.zoomSpeed, 1.65);
      this.zoomSpeed = speed;
      const delta = next - this.depth;
      if (delta > 0) {
        const move = travelToClearance(this.interior, this.eye, dir, delta);
        if (move > .0000001) {
          const previous = this.trail.at(-1);
          if (previous && dir.every((v, i) => Math.abs(v - previous.dir[i]) < 1e-8)) previous.length += move;
          else this.trail.push({ from: this.eye.slice(), dir, length: move });
          this.eye = addScaled(this.eye, dir, move);
        }
        this.depth += move;
        if (move < delta - .000001) { this.targetDepth = this.depth; this.zoomSpeed = 0; }
      } else if (delta < 0) {
        let amount = -delta;
        while (amount > 1e-9 && this.trail.length) {
          const section = this.trail.at(-1);
          const back = Math.min(amount, section.length);
          amount -= back;
          section.length -= back;
          this.eye = addScaled(section.from, section.dir, section.length);
          if (section.length < 1e-9) this.trail.pop();
        }
        this.depth = next;
        if (next === 0) this.eye = this.dollyOrigin.slice();
      }
    }
    this.yaw = yaw;
    this.pitch = pitch;
    this.syncLens();
    return oldYaw !== yaw || oldPitch !== pitch || oldZoom !== (this.mode === 'outside' ? this.radius : this.depth);
  }
  syncLens() {
    this.right = [Math.cos(this.yaw), 0, -Math.sin(this.yaw)];
    this.up = cameraUp(this.yaw, this.pitch);
    this.forward = direction(this.yaw, this.pitch);
    const aspect = this.width / this.height;
    if (this.mode === 'inside') {
      const u = clamp((aspect - .65) / (16 / 9 - .65), 0, 1);
      const mobile = Math.tan(49 * DEG);
      this.opticalSlope = Math.min(mobile + (Math.tan(53 * DEG) / (16 / 9) - mobile) * u, Math.tan(59 * DEG) / aspect);
      this.opticalBase = 0;
    } else {
      const framing=overviewFraming(aspect);
      // The independent viewer only has one control row. The site includes
      // a second one as well as a wordmark over the opening view.
      const fit=this.hasSiteDock
        ? clamp(3.12/(.5-139/Math.max(520,this.height)),4.91,5.83)
        : OPENING_HALF_HEIGHT;
      const distantFrame = Math.max(framing.half,fit);
      const closeFrame = Math.max(10.05 / (aspect * (aspect < .9 ? 1.15 : 1)), 6.673828125) / 2;
      const half = closeFrame + (distantFrame - closeFrame) * overviewFraction(this.radius);
      const perspective = smoothstep(clamp((START_RADIUS - this.radius) / (START_RADIUS - 2), 0, 1));
      this.opticalBase = (1 - perspective) * half * Math.max(0, this.radius) / START_RADIUS;
      this.opticalSlope = perspective * half / START_RADIUS;
    }
    this.halfHeight = this.opticalBase + this.opticalSlope;
  }
}
