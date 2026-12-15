import { d as dot, m as modelURLs } from "./studio.mjs";

const clamp = (n, low, high) => Math.min(high, Math.max(low, n));
const guard = 1.10;

function capture(camera) {
  return {
    radius: camera.radius, eye: camera.eye.slice(), right: camera.right.slice(), up: camera.up.slice(), back: camera.forward.slice(),
    base: camera.opticalBase, slope: camera.opticalSlope, half: camera.halfHeight, mode: camera.mode
  };
}

function sameOrientation(a, b) {
  return a.right.every((v, i) => v === b.right[i] && a.up[i] === b.up[i]);
}

function different(a, b) {
  if (!a || !b || a.mode !== b.mode || a.base !== b.base || a.slope !== b.slope) return true;
  return !sameOrientation(a, b) || a.eye.some((v, i) => v !== b.eye[i]);
}

// The worker provides the depth of the subject under the centre of the frame.
// Between completed 3D frames, track that world point at the display refresh rate.
// A small overscan at the same texel density covers the edges while zooming out.
function placement(frame, camera, width, height) {
  const { pose, image, depth } = frame;
  let x = width * .5, y = height * .5, scale = 1;
  if (sameOrientation(pose, camera) && different(pose, camera)) {
    const world = pose.eye.map((v, i) => v - pose.back[i] * depth - camera.eye[i]);
    const oldHalf = pose.base + pose.slope * depth;
    const newHalf = camera.base - camera.slope * dot(world, camera.back);
    if (newHalf > .001 && oldHalf > .001) {
      scale = clamp(oldHalf / newHalf, Math.max(width/image.width, height/image.height), 1.55);
      x += height * .5 * dot(world, camera.right) / newHalf;
      y -= height * .5 * dot(world, camera.up) / newHalf;
    }
  }
  const hw = image.width * scale * .5, hh = image.height * scale * .5;
  x = clamp(x, width - hw, hw);
  y = clamp(y, height - hh, hh);
  return [x-hw, y-hh, 2*hw, 2*hh];
}

export function createCPU(canvas, redraw, fail, coarse, {startupURL, onPresent} = {}) {
  const ctx = canvas.getContext("2d", { alpha: true });
  if (!ctx || !globalThis.OffscreenCanvas || !globalThis.Worker) throw Error("Visore non disponibile");
  const worker = new Worker(new URL("./studio-worker.mjs", import.meta.url), { type: "module" });
  let pending = {}, inside, active = null, frame = null, queued = null, disposed = false;
  let pose = null, lastPresented = null, serial = 0, width = 0, height = 0;

  function renderLatest(options) {
    const renderH = Math.max(height + 2, Math.round(height * guard));
    const renderW = Math.max(width + 2, Math.round(width * renderH / height));
    const overscan = renderH / height;
    active = { serial, pose, releaseSerial: options.releaseSerial };
    worker.postMessage({
      type: "draw", serial, w: renderW, h: renderH,
      offset: [dot(pose.eye, pose.right), dot(pose.eye, pose.up)], eyeDepth: dot(pose.eye, pose.back),
      radius: pose.radius, overscan, right: pose.right, up: pose.up, back: pose.back, base: pose.base * overscan,
      slope: pose.slope * overscan, half: pose.half, inside: pose.mode === "inside",
      seconds: options.seconds, reduced: options.reduced, settled: options.settled
    });
  }

  function present() {
    if (!frame || frame.serial !== serial || !pose) return;
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    // Replaces transparent pixels in one pass so animated fog never accumulates.
    ctx.globalCompositeOperation = "copy";
    ctx.drawImage(frame.image, ...placement(frame, pose, width, height));
    canvas.dataset.frame = "ready";
    lastPresented = pose;
    onPresent?.(frame.pose.mode);
  }

  function onError(error) {
    if (disposed) return;
    for (const wait of Object.values(pending)) wait.reject(error);
    pending = {};
    fail(error);
  }
  worker.onerror = event => onError(Error(event.message));
  worker.onmessage = ({ data }) => {
    if (disposed) { data.image?.close(); return; }
    if (data.type === 'progress') { window.dispatchEvent(new CustomEvent('studio-model-progress',{detail:data.value})); return; }
    if (data.type === 'error') {
      const error = Error(data.message);
      if (data.phase === 'inside' && pending.insideReady) {
        pending.insideReady.reject(error); delete pending.insideReady;
      } else onError(error);
      return;
    }
    if (pending[data.type]) {
      pending[data.type].resolve(); delete pending[data.type]; return;
    }
    if (data.type === "refresh") { redraw(); return; }
    if (data.type !== "frame") return;
    const request = active;
    active = null;
    const next = queued;
    queued = null;
    if (next) renderLatest(next);
    // At rest, only the final angle may replace the last visible frame.
    const obsoleteTurn = frame && request && next && next.releaseSerial !== request.releaseSerial
      && !sameOrientation(request.pose, pose);
    if (!obsoleteTurn && request && data.serial === serial && request.serial === serial) {
      frame?.image.close();
      frame = { image: data.image, pose: request.pose, serial,
                depth: clamp(data.focusDepth ?? Math.max(.4, request.pose.half * 2.2), .045, 120) };
      present();
    } else data.image.close();
  };
  async function load(type, which) {
    const url=startupURL ?? new URL(modelURLs[which], document.baseURI).href;
    const bytes=await document.getElementById('studio').arrivalInput.takeOverview(url);
    if(disposed)throw Error('Visore chiuso');
    return new Promise((resolve, reject) => {
      pending[type+"Ready"] = { resolve, reject };
      worker.postMessage({type,url,bytes,coarse,en:document.documentElement.lang.startsWith("en"),startup:!!startupURL},bytes?[bytes]:[]);
    });
  }
  return {
    name: "cpu",
    init: () => load("init", "room"),
    prepareInside() {
      return inside ??= load("inside", "shell").catch(error => { inside = null; throw error; });
    },
    draw(camera, options) {
      if (disposed) return;
      const cap = coarse ? 1100000 : 1850000;
      const ratio = Math.min(1, Math.sqrt(cap / (options.width * options.height)));
      const w = Math.max(2, Math.round(options.width * ratio));
      const h = Math.max(2, Math.round(options.height * ratio));
      const next = capture(camera);
      if (next.mode !== pose?.mode || w !== width || h !== height) {
        serial++;
        if (frame) { frame.image.close(); frame = null; }
        lastPresented = null;
      }
      width = w; height = h; pose = next;
      if (frame && sameOrientation(frame.pose, pose) && different(lastPresented, pose)) present();
      if (active) queued = options;
      else renderLatest(options);
    },
    dispose() {
      disposed = true;
      for (const wait of Object.values(pending)) wait.reject(Error("Visore chiuso"));
      pending = {};
      frame?.image.close();
      worker.terminate();
    }
  };
}
