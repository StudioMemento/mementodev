import { motion, steamOrigins } from './studio-anchors.mjs';

export { steamOrigins };
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const smooth = x => x * x * (3 - 2 * x);

// Both the shader and software renderer use this one clock, in metres and seconds.
export function strokeAt(seconds, reduced) {
  const t = reduced ? motion.strokeEnd : ((seconds % motion.duration) + motion.duration) % motion.duration;
  const frames = motion.keyframes;
  let lo = 0, hi = frames.length - 1;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (frames[mid][0] <= t) lo = mid;
    else hi = mid;
  }
  const a = frames[lo], b = frames[hi];
  const fraction = clamp((t - a[0]) / (b[0] - a[0]), 0, 1);
  const delta = [1, 2, 3].map((k) => a[k] + (b[k] - a[k]) * fraction - motion.home[k - 1]);
  const fade = smooth(clamp((t - motion.resetStart) / (motion.duration - motion.resetStart), 0, 1));
  return { progress: t / motion.duration, opacity: 1 - fade, offset: [delta[0], delta[2], -delta[1]] };
}

// At close range the original navigation and its metric collision camera are used verbatim.
// The overview has a lower optical centre, so the room and the relief both fit on screen.
export function dioramaCamera(camera) {
  if (camera.mode !== 'outside' || camera.radius <= 3.5) return camera;
  const overview = smooth(clamp((camera.radius - 3.5) / 5.5, 0, 1));
  const aspect = camera.width / camera.height;
  const targetWidth = aspect <= .85 ? .89 : aspect >= 1.78 ? .45 : .89 - .44 * (aspect - .85) / .93;
  const targetHalf = Math.max(3.88, 7.57 / (2 * targetWidth * aspect));
  const defaultHalf = Math.max(10.05 / (aspect * (aspect < .9 ? 1.15 : 1)), 6.673828125) / 2;
  const scale = 1 + (targetHalf / defaultHalf - 1) * overview;
  const lift = (aspect < .85 ? 1.15 : 1.47) * overview;
  return { ...camera, eye: camera.eye.map((v, i) => v - camera.up[i] * lift), opticalBase: camera.opticalBase * scale,
    opticalSlope: camera.opticalSlope * scale, halfHeight: camera.halfHeight * scale };
}

export function hasSceneMotion(camera) {
  if (camera.mode === 'outside') return true;
  const targets = [...steamOrigins, [motion.home[0], motion.home[2], -motion.home[1]]];
  return targets.some((point) => {
    const p = point.map((v, i) => v - camera.eye[i]);
    const dot = axis => axis[0] * p[0] + axis[1] * p[1] + axis[2] * p[2];
    const depth = -dot(camera.forward);
    const half = camera.opticalBase + camera.opticalSlope * depth;
    return depth > .01 && Math.abs(dot(camera.up)) < half + .24 && Math.abs(dot(camera.right)) < half * camera.width / camera.height + .27;
  });
}

export function prepareSoftwareDetail(batch) {
  if (batch.materialName === 'V8 | pen') return { movingPen: batch.world.slice(), label: 'pen' };
  if (batch.materialName !== 'V8 | ink') return {};
  const times = new Float32Array(batch.indices.length / 3);
  for (let i = 0; i < times.length; i++) {
    times[i] = Math.max(...[0, 1, 2].map(j => batch.uv[2 * batch.indices[3 * i + j]]));
  }
  return { inkTimes: times, label: 'ink' };
}

export function animateSoftwareDetail(batches, memory, state) {
  for (const batch of batches) {
    if (!batch.movingPen) continue;
    const target = new Float32Array(memory, batch.pos, batch.n * 4);
    for (let i = 0; i < target.length; i += 4) {
      target[i] = batch.movingPen[i] + state.offset[0];
      target[i + 1] = batch.movingPen[i + 1] + state.offset[1];
      target[i + 2] = batch.movingPen[i + 2] + state.offset[2];
    }
  }
}

export function visibleInkIndexCount(batch, state) {
  const times = batch.inkTimes;
  if (!times) return batch.total;
  const limit = state.progress * state.opacity;
  let lo = 0, hi = times.length;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (times[mid] <= limit) lo = mid + 1;
    else hi = mid;
  }
  return lo * 3;
}
