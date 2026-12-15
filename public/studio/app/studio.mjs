import {installFocus} from './facade-focus.mjs';
import {facadeZ} from './facade.mjs';
import { t } from '/js/lang.mjs';
import {installJoystick} from '../joystick.mjs';
import {modelBytes as studioBytes} from './studio-stream.mjs';
import {StudioCamera as Bt,travelToClearance as $} from "./studio-camera.mjs";
import {readClearance, clearanceQuery} from "./clearance.mjs";
import { MEDIA } from '../../js/media.mjs';
let hasSceneMotion = () => false;
const Pt=(function(){const t=typeof document<"u"&&document.createElement("link").relList;return t&&t.supports&&t.supports("modulepreload")?"modulepreload":"preload"})(),Ct=function(e,t){return new URL(e,t).href},dt={},it=function(t,i,n){let a=Promise.resolve();if(i&&i.length>0){let d=function(u){return Promise.all(u.map(s=>Promise.resolve(s).then(c=>({status:"fulfilled",value:c}),c=>({status:"rejected",reason:c}))))};const o=document.getElementsByTagName("link"),h=document.querySelector("meta[property=csp-nonce]"),l=h?.nonce||h?.getAttribute("nonce");a=d(i.map(u=>{if(u=Ct(u,n),u in dt)return;dt[u]=!0;const s=u.endsWith(".css"),c=s?'[rel="stylesheet"]':"";if(n)for(let g=o.length-1;g>=0;g--){const p=o[g];if(p.href===u&&(!s||p.rel==="stylesheet"))return}else if(document.querySelector(`link[href="${u}"]${c}`))return;const m=document.createElement("link");if(m.rel=s?"stylesheet":Pt,s||(m.as="script"),m.crossOrigin="",m.href=u,l&&m.setAttribute("nonce",l),document.head.appendChild(m),s)return new Promise((g,p)=>{m.addEventListener("load",g),m.addEventListener("error",()=>p(new Error(`Unable to preload CSS for ${u}`)))})}))}function r(o){const h=new Event("vite:preloadError",{cancelable:!0});if(h.payload=o,window.dispatchEvent(h),!h.defaultPrevented)throw o}return a.then(o=>{for(const h of o||[])h.status==="rejected"&&r(h.reason);return t().catch(r)})},Ut=""+new URL("studio-room.glb.gz",import.meta.url).href,Et=""+new URL("studio-interior.glb.gz",import.meta.url).href,Nt=""+new URL("room-clearance.bin",import.meta.url).href,At=""+new URL("shell-clearance.bin",import.meta.url).href,It=[{name:"Dyson",pivot:[2.6647797,.5322186,-1.7861425],axis:[0,1,0]},{name:"PC_GIAN-1",pivot:[2.1055036,1.1405636,-2.413059],axis:[0,-1,0]},{name:"PC_GIAN-2",pivot:[2.1055036,1.1405636,-2.5265577],axis:[0,-1,0]},{name:"PC_GIAN-3",pivot:[2.1055036,1.1405635,-2.6403046],axis:[0,-1,0]},{name:"PC_GIAN-4",pivot:[2.1037869,.786262,-2.4018514],axis:[0,1,0]},{name:"PC_GIAN-5",pivot:[2.1041608,.7862621,-2.5142591],axis:[0,1,0]},{name:"PC_GIAN-6",pivot:[2.1045346,.7861781,-2.626579],axis:[0,1,0]},{name:"PC_GIAN-7",pivot:[2.2334867,.8516154,-2.3953741],axis:[-1,0,0]},{name:"PC_GIAN-8",pivot:[2.2329221,.9639354,-2.3950002],axis:[-1,0,0]},{name:"PC_GIAN-9",pivot:[2.2329221,1.076347,-2.3946302],axis:[-1,0,0]},{name:"PC_GIAN-10",pivot:[2.0738721,1.0498042,-2.7061195],axis:[0,0,1]},{name:"PC_GIAN-11",pivot:[2.1205029,.8898005,-2.6449964],axis:[0,-1,0]},{name:"PC_GIAN-12",pivot:[2.1205029,.8898006,-2.5479963],axis:[0,-.9999993,.0012034]},{name:"PC_GIAN-13",pivot:[2.1205029,.8898006,-2.4509962],axis:[0,-1,0]},{name:"PC_NURU-1",pivot:[-1.1997375,1.1407903,-2.8262501],axis:[0,-1,0]},{name:"PC_NURU-2",pivot:[-1.3132324,1.1407903,-2.8262501],axis:[0,-1,0]},{name:"PC_NURU-3",pivot:[-1.4269791,1.1408056,-2.8262501],axis:[0,-1,0]},{name:"PC_NURU-4",pivot:[-1.1885301,.786489,-2.8245335],axis:[0,1,0]},{name:"PC_NURU-5",pivot:[-1.300934,.786489,-2.8249073],axis:[0,1,0]},{name:"PC_NURU-6",pivot:[-1.4132539,.7864203,-2.8252811],axis:[0,1,0]},{name:"PC_NURU-7",pivot:[-1.1820451,.85185,-2.954237],axis:[0,0,1]},{name:"PC_NURU-8",pivot:[-1.1816789,.9641699,-2.9536648],axis:[0,0,1]},{name:"PC_NURU-9",pivot:[-1.1813051,1.0765737,-2.9536648],axis:[0,0,1]},{name:"PC_NURU-10",pivot:[-1.4927902,1.0500311,-2.7946224],axis:[1,0,0]},{name:"PC_NURU-11",pivot:[-1.4316713,.8900427,-2.8412495],axis:[0,-1,0]},{name:"PC_NURU-12",pivot:[-1.3346711,.8900351,-2.8412495],axis:[0,-1,0]},{name:"PC_NURU-13",pivot:[-1.237671,.8900351,-2.8412495],axis:[0,-1,0]}],St={centerXZ:[2.66478,-1.786142],radius:.118634,minY:.497862,maxY:1.338807},Lt={atelier:{vertexCount:200555,runs:[{motor:2,spans:[26444,308]},{motor:3,spans:[26752,310]},{motor:4,spans:[27062,308]},{motor:5,spans:[27370,310]},{motor:6,spans:[27680,310]},{motor:7,spans:[27990,310]},{motor:8,spans:[28300,310]},{motor:9,spans:[28610,310]},{motor:10,spans:[28920,310]},{motor:11,spans:[29230,310]},{motor:12,spans:[32784,308]},{motor:13,spans:[33092,310]},{motor:14,spans:[33402,310]},{motor:15,spans:[78927,308]},{motor:16,spans:[79235,310]},{motor:17,spans:[79545,308]},{motor:18,spans:[79853,310]},{motor:19,spans:[80163,310]},{motor:20,spans:[80473,310]},{motor:21,spans:[80783,310]},{motor:22,spans:[81093,310]},{motor:23,spans:[81403,308]},{motor:24,spans:[81711,310]},{motor:25,spans:[85265,308]},{motor:26,spans:[85573,310]},{motor:27,spans:[85883,310]}]},lounge:{vertexCount:131057,runs:[{motor:1,spans:[85476,2935]}]}},rt={motors:It,dysonSweep:St,batches:Lt},C=rt.dysonSweep,zt=rt.motors,kt=18;function Kt(e,t){const i=e?.startsWith("Baked | ")?rt.batches[e.slice(8)]:null;return i?.vertexCount===t?i:null}function Wt(e,t){let i=0;for(let n=0;n<e.length;n+=2){const a=i+e[n];i=a+e[n+1],t(a,i)}}function $t(e,t){if(e===1)return Math.PI/2*Math.sin(2*Math.PI*t/kt);const i=47+e*7%14+e*3%5;return-(t*i*Math.PI/30)%(2*Math.PI)}function Jt(){let e=0,t=0;return i=>(t=i>=e?t+Math.min(i-e,.058):0,e=i,t)}function Qt(e,t,i,n,a){const[r,o,h]=n,[l,d,u]=i,s=Math.sin(a),c=Math.cos(a),m=1-c,g=m*r*r+c,p=m*r*o,f=m*r*h,x=m*o*o+c,P=m*o*h,R=m*h*h+c;e[t]=g,e[t+1]=p+s*h,e[t+2]=f-s*o,e[t+3]=0,e[t+4]=p-s*h,e[t+5]=x,e[t+6]=P+s*r,e[t+7]=0,e[t+8]=f+s*o,e[t+9]=P-s*r,e[t+10]=R,e[t+11]=0,e[t+12]=l-(g*l+e[t+4]*d+e[t+8]*u),e[t+13]=d-(e[t+1]*l+x*d+e[t+9]*u),e[t+14]=u-(e[t+2]*l+e[t+6]*d+R*u),e[t+15]=1}const Y=(e,t)=>e[0]*t[0]+e[1]*t[1]+e[2]*t[2];
class mt {
  constructor(buffer, decoded) { this.surface = decoded ? clearanceQuery(decoded) : readClearance(buffer); }
  distance(x,y,z) {
    // The swept Dyson column also covers its animated positions between rest samples.
    const across = Math.max(0, Math.hypot(x-C.centerXZ[0],z-C.centerXZ[1])-C.radius);
    const above = Math.max(0,C.minY-y,y-C.maxY);
    const xPanel=Math.max(-1.952,Math.min(x,1.264));
    const distance=Math.hypot(x-xPanel,Math.max(-2.605-y,0,y+.53),Math.max(0,Math.abs(z-facadeZ(xPanel)-.067)-.071));
    return Math.min(this.surface.distance(x,y,z), Math.hypot(across,above), distance*.986);
  }
}
const te={room:Ut,shell:Et};async function ee(e,t){const i=await fetch(e,{signal:t,credentials:"same-origin"});if(!i.ok)throw Error("Caricamento del modello interrotto ("+i.status+")");return studioBytes(i,()=>{},e)}const X=new Map;async function localClearance(e){const t=await fetch(e,{credentials:"same-origin"});if(!t.ok)throw Error("Dati metrici non disponibili");if(typeof DecompressionStream=="function"&&t.body){const a=t.body.pipeThrough(new DecompressionStream("gzip"));return new mt(await new Response(a).arrayBuffer())}const{gunzipSync:i}=await it(async()=>{const{gunzipSync:a}=await import("./fflate.module-C8a6xEvh.js");return{gunzipSync:a}},[],import.meta.url),n=i(new Uint8Array(await t.arrayBuffer()));return new mt(n.buffer.slice(n.byteOffset,n.byteOffset+n.byteLength))}async function Dt(url) {
  if (typeof Worker === 'function') {
    let worker;
    try { worker = new Worker(new URL('./collision-worker.mjs', import.meta.url), {type:'module'}); } catch {}
    if (worker) {
      const result = await new Promise(resolve => {
        worker.onmessage = ({data}) => { worker.terminate(); resolve(data); };
        worker.onerror = () => { worker.terminate(); resolve(null); };
        worker.postMessage({url});
      });
      if (result?.error) throw Error(result.error);
      if (result?.decoded) return new mt(null, result.decoded);
    }
  }
  return localClearance(url);
}
function wt(e){const t=e==="inside"?At:Nt;return X.has(t)||X.set(t,Dt(t).catch(i=>{throw X.delete(t),i})),X.get(t)}const ie=.035;
const Ft=[[1.197,1.051,-2.69,.49],[-.416,1.051,-2.69,.49],[1.807,1.079,-2.585,.32],[-1.03,1.079,-2.621,.32],[.374,1.722,-2.917,.85],[C.centerXZ[0],(C.minY+C.maxY)/2,C.centerXZ[1],.46],...zt.slice(1).map(e=>[...e.pivot,.1])];function Tt(e){const t=e.width/e.height;return Ft.some(([i,n,a,r])=>{const o=[i-e.eye[0],n-e.eye[1],a-e.eye[2]],h=-Y(o,e.forward),l=e.opticalBase+e.opticalSlope*(h+r);return h>-r&&Math.abs(Y(o,e.right))<l*t+r&&Math.abs(Y(o,e.up))<l+r})}function Vt(e,t){let i=!0,n=!document.hidden;const a=()=>{const o=i&&!document.hidden;o!==n&&(n=o,t(o))},r=typeof IntersectionObserver=="function"?new IntersectionObserver(([o])=>{i=o.isIntersecting,a()}):null;return r?.observe(e),document.addEventListener("visibilitychange",a),()=>{r?.disconnect(),document.removeEventListener("visibilitychange",a)}}const studio = document.getElementById('studio');
const experience = document.getElementById('experience');
const status = document.getElementById('status');
const loadMessage = document.getElementById('arrivo-label');
const mark = document.querySelector('.studio-mark');
let loadingProgress = 0;
function progress(value) {
  if (value <= loadingProgress) return;
  loadingProgress = value; mark.style.setProperty('--progress', value + '%');
}
window.addEventListener('studio-model-progress', event => progress(8 + event.detail * .69));
const coarse = matchMedia(MEDIA.coarse).matches;
const reduced = matchMedia(MEDIA.reducedMotion);
// Rounded outward from the root of the final collision tree. Until the tree is
// available the camera can orbit and dolly safely outside this enclosure.
const envelope = { distance(x, y, z) {
  return Math.hypot(Math.max(-3.3495 - x, 0, x - 3.2375), Math.max(-13.0645 - y, 0, y - 2.697), Math.max(-3.108 - z, 0, z - 2.1825));
} };
const camera = new Bt(envelope, coarse ? .4 : .6);
// Keep the two site navigation rows clear of the lower edge of the display.
camera.hasSiteDock=!!document.querySelector('.mm-dock');
camera.setInteriorField(envelope);
let canvas = studio.querySelector('canvas.surface'), backend, aborter, fieldTask;
let view = 'outside', viewVersion = 0, generation = 0;
let roomLoaded = false, shellLoaded = false, exactRoom, exactShell, drawable = false, presented = false;
let deferredRadius, insideZoom = 1, insideSlide = 0;
let frame = 0, wake = 0, priorTime = 0, seconds = 0, releaseSerial = 0;
let dirty = true, moving = false, visible = !document.hidden, failed = false, closed = false, width = 1, height = 1;
let walkX = 0, walkForward = 0;
const setStick = installJoystick((lateral, forward) => {
  walkX = lateral; walkForward = forward;
  if (!moving && !frame) priorTime = performance.now();
  requestDraw();
});

function requestDraw() {
  dirty = true;
  if (!frame && visible && !closed) {
    clearTimeout(wake);
    frame = requestAnimationFrame(draw);
  }
}
function stopFrame() {
  cancelAnimationFrame(frame); clearTimeout(wake);
  frame = wake = priorTime = 0;
}
function state(next) {
  if (experience.dataset.phase === next) return;
  if (next === 'loading') { loadingProgress = 0; progress(5); }
  experience.dataset.phase = next;
  studio.setAttribute('aria-busy', String(next === 'loading'));
  loadMessage.textContent = next === 'error' ? t('Caricamento interrotto') : next === 'poster' ? t('Studio pronto da esplorare') : t('Caricamento studio');
}
function didPresent(node, cameraMode) {
  if (closed || cameraMode !== view || !drawable || node !== canvas || presented) return;
  presented = true;
  progress(100); state('ready');
  if (!exactRoom) void outsideField().catch(() => {});
  status.textContent = view === 'inside' ? t('Vista interna') : t('Vista esterna');
}
function outsideField() {
  if (!fieldTask) {
    const run = generation;
    fieldTask = wt('outside').then(collision => {
      if (!closed && run === generation) { exactRoom = collision; applyFields(); }
      return collision;
    }).catch(error => { if (run === generation) fieldTask = null; throw error; });
  }
  return fieldTask;
}
const screenFocus = installFocus(studio,camera,experience.querySelector('.studio-intro a'),open=>{
  if(open)stopFrame();
  else { priorTime=0;requestDraw(); }
});
function draw(time) {
  frame = 0;
  if (closed || !visible || screenFocus.open) return;
  // An input handler can run after this frame's rAF timestamp was sampled.
  const elapsed=priorTime?Math.max(.001,(time-priorTime)/1000):1/60;
  const dt=Math.min(.12,elapsed);
  priorTime = time;
  const cameraMoved = camera.step(dt, reduced.matches);
  const stride = 1.25 * Math.min(.085, dt);
  const walked = drawable && exactRoom && exactShell && (walkX || walkForward)
    && camera.walk(walkX * stride, walkForward * stride);
  const stepped = cameraMoved || walked;
  const live = drawable && !reduced.matches && (Tt(camera) || hasSceneMotion(camera));
  if (live) seconds += Math.min(.5,elapsed);
  if (dirty || stepped || moving || live) {
    dirty = false;
    const cap = coarse ? 1650000 : 2850000;
    const dpr = Math.min(window.devicePixelRatio || 1, coarse ? 1.65 : 1.9, Math.sqrt(cap / (width * height)));
    const options = {width: Math.max(2, Math.round(width * dpr)), height: Math.max(2, Math.round(height * dpr)),
      seconds: reduced.matches ? 0 : seconds, reduced: reduced.matches, live, settled: !stepped, releaseSerial};
    if (drawable) {
      try {
        backend.draw(camera, options);
        if (backend.name === 'gpu') { canvas.dataset.frame = 'ready'; didPresent(canvas, view); }
      } catch (error) { rendererError(error, backend?.name === 'gpu'); return; }
    }
  }
  moving = stepped;
  if (stepped) requestDraw();
  else if (live && !frame) wake = setTimeout(requestDraw, backend.name === 'cpu' ? 92 : coarse ? 43 : 30);
  else if (!frame) priorTime = 0;
}
function input(action, a, b) {
  if (action === 'view' || action === 'reset') { selectView(action === 'reset' ? view : a); return; }
  if (action === 'retry') { if (failed) startGraphics(true); return; }
  if (action === 'touch') return;
  if (action === 'release') { releaseSerial++; requestDraw(); return; }
  if (action === 'rotate') camera.rotate(a, b);
  if (action === 'zoom') {
    if (presented && view === 'outside' && !exactRoom) void outsideField().catch(() => {});
    if (view === 'inside' && (!exactRoom || !exactShell)) insideZoom = Math.min(1e6, Math.max(1e-6, insideZoom * a));
    else {
      if (view === 'outside' && deferredRadius !== undefined) camera.targetRadius = deferredRadius;
      camera.magnify(a);
      if (view === 'outside' && !exactRoom) deferredRadius = camera.targetRadius;
    }
  }
  if (action === 'slide' && view === 'inside') {
    if (exactRoom && exactShell) camera.slide(a);
    else insideSlide = Math.max(-.25, Math.min(.25, insideSlide + a));
  }
  if (!moving && !frame) priorTime = performance.now();
  requestDraw();
}
function applyFields() {
  camera.exterior = exactRoom || envelope;
  camera.setInteriorField(exactShell || envelope);
  if (view === 'outside' && exactRoom && deferredRadius !== undefined) {
    camera.targetRadius = deferredRadius; deferredRadius = undefined;
  } else if (view === 'inside' && exactRoom && exactShell) {
    if (insideSlide) camera.slide(insideSlide);
    if (insideZoom !== 1) camera.magnify(insideZoom);
    insideZoom = 1; insideSlide = 0;
  }
  requestDraw();
}
async function selectLoadedMode() {
  if (!roomLoaded || closed) return;
  const id = viewVersion, run = generation, inside = view === 'inside', engine = backend;
  try {
    if (inside && !shellLoaded) {
      const [collision] = await Promise.all([wt('inside'), engine.prepareInside(), outsideField()]);
      if (closed || run !== generation) return;
      exactShell = collision; shellLoaded = true; applyFields();
    }
    if (closed || run !== generation || id !== viewVersion) return;
    drawable = true;
    setStick(inside);
    requestDraw();
  } catch (error) { if (id === viewVersion && generation === run) rendererError(error, engine.name === 'gpu'); }
}
function selectView(next) {
  view = next; viewVersion++;
  drawable = false;
  moving = false; insideZoom = 1; insideSlide = 0; deferredRadius = undefined;
  camera.setView(view);
  setStick(false); studio.arrivalInput.setView(view);
  if (!roomLoaded || (view === 'inside' && !shellLoaded)) {
    presented = false;
    delete canvas.dataset.frame;
    state(failed ? 'error' : 'loading');
  } else if (presented) {
    status.textContent = view === 'inside' ? t('Vista interna') : t('Vista esterna');
  }
  if (failed) startGraphics(true);
  else selectLoadedMode();
  requestDraw();
}
function resize() {
  const r = studio.getBoundingClientRect();
  width = Math.max(1, r.width); height = Math.max(1, r.height);
  camera.resize(width, height); requestDraw();
}
function rendererError(error, canFallback) {
  if (closed || !aborter || aborter.signal.aborted) return;
  console.warn('Studio Memento', error?.message || error);
  setStick(false); drawable = roomLoaded = shellLoaded = presented = false;
  generation++; fieldTask = null;
  aborter.abort(); aborter = null; backend?.dispose(); backend = null;
  const next = canvas.cloneNode(false); delete next.dataset.frame;
  canvas.replaceWith(next); canvas = next;
  if (canFallback) startGraphics(false);
  else {
    failed = true; state('error'); status.textContent = t('Caricamento interrotto. Puoi riprovare.');
  }
}
async function startGraphics(tryGPU) {
  const run = ++generation, controller = new AbortController();
  aborter = controller; failed = false; state('loading');
  let useGPU = false;
  try {
    const motion = import('./scene.mjs').then(module => { hasSceneMotion = module.hasSceneMotion; });
    motion.catch(() => {});
    progress(8);
    let gl;
    if (tryGPU) try { gl = canvas.getContext('webgl2', {alpha:true, antialias:true, premultipliedAlpha:true, stencil:false, powerPreference:'default'}); } catch {}
    useGPU = !!gl;
    const node = canvas;
    if (gl) {
      const {createGPU} = await import('./gpu.mjs');
      if (closed || run !== generation) return;
      backend = createGPU(node, gl, requestDraw, controller.signal, coarse);
      node.addEventListener('webglcontextlost', e => { e.preventDefault(); if (run === generation) rendererError(Error('Contesto grafico interrotto'), true); }, {signal:controller.signal});
    } else {
      const {createCPU} = await import('./software-renderer.mjs');
      if (closed || run !== generation) return;
      backend = createCPU(node, requestDraw, e => { if (run === generation) rendererError(e, false); }, coarse,
        {onPresent: mode => didPresent(node, mode)});
    }
    await Promise.all([backend.init(), motion]);
    progress(93);
    if (closed || run !== generation) return;
    roomLoaded = true; studio.dataset.renderer = backend.name;
    await selectLoadedMode();
  } catch (error) { if (!closed && run === generation && !controller.signal.aborted) rendererError(error, useGPU); }
}
new ResizeObserver(resize).observe(studio);
Vt(studio, on => { visible = on; if (on) { priorTime = 0; requestDraw(); } else stopFrame(); });
reduced.addEventListener('change', requestDraw);
window.addEventListener('pagehide', e => {
  stopFrame();
  if (e.persisted) return;
  closed = true; generation++;
  aborter?.abort(); backend?.dispose();
});
window.addEventListener('pageshow', () => { if (!closed) { requestDraw(); } });
resize();
studio.arrivalInput.connect(input);
// Phones, small-memory devices and data saver: the poster stays until the visitor asks for the 3D,
// so nobody downloads the model (about 5 MB) without wanting it.
const lightDevice = coarse || navigator.connection?.saveData || (navigator.deviceMemory > 0 && navigator.deviceMemory <= 4);
const startButton = document.getElementById('studio-start');
if (lightDevice && startButton) {
  state('poster');
  startButton.hidden = false;
  startButton.addEventListener('click', () => { startButton.hidden = true; startGraphics(true); studio.focus({preventScroll:true}); }, {once:true});
} else startGraphics(true);

export{zt as M,ie as N,it as _,Kt as a,$t as b,Jt as c,Y as d,Wt as f,ee as g,te as m,Qt as w};
