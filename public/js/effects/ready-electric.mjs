import { outlinePoints } from './surface-targets.mjs';
import { vertexShader, fragmentShader } from './ready-electric-shaders.mjs';
import { MEDIA } from '../media.mjs';

const speed = 0.44;
const bleed = 28;
const reduced = matchMedia(MEDIA.reducedMotion);
const forced = matchMedia(MEDIA.forcedColors);

function createRenderer(canvas, face) {
  const gl = canvas.getContext('webgl2', {alpha:true, antialias:false, depth:false, stencil:false, powerPreference:'low-power'});
  if (!gl) return null;
  const program = gl.createProgram();
  for (const [type,source] of [[gl.VERTEX_SHADER,vertexShader],[gl.FRAGMENT_SHADER,fragmentShader]]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader,source);
    gl.compileShader(shader);
    gl.attachShader(program,shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program,gl.LINK_STATUS)) { gl.deleteProgram(program); return null; }
  gl.useProgram(program);
  const orange = getComputedStyle(face).getPropertyValue('--memento-orange').trim();
  const channels = orange.slice(1).match(/../g).map(channel => parseInt(channel,16) / 255);
  gl.uniform3fv(gl.getUniformLocation(program,'uBrand'),channels);
  const uniforms = Object.fromEntries(['uSize','uRatio','uLines[0]','uLengths[0]','uLineCount','uPerimeter','uCells','uSoft','uHover','uTime'].map(name => [name,gl.getUniformLocation(program,name)]));
  function resize() {
    const box = face.getBoundingClientRect();
    const width = box.width + 2 * bleed, height = box.height + 2 * bleed;
    const ratio = Math.min(devicePixelRatio || 1,1.75,Math.sqrt(1000000 / (width * height)));
    canvas.width = Math.max(1,Math.round(width * ratio));
    canvas.height = Math.max(1,Math.round(height * ratio));
    gl.viewport(0,0,canvas.width,canvas.height);
    gl.uniform2f(uniforms.uRatio,canvas.width / width,canvas.height / height);
    gl.uniform2f(uniforms.uSize,width,height);
    const points = outlinePoints(getComputedStyle(face).clipPath,box.width,box.height);
    const lines = [], lengths = [];
    for (const [i,p] of points.entries()) {
      const next = points[(i+1) % points.length];
      const dx = next.x-p.x, dy = next.y-p.y, length = Math.hypot(dx,dy);
      if (!length) continue;
      lines.push(p.x+bleed,p.y+bleed,dx/length,dy/length);
      lengths.push(length);
    }
    const perimeter = lengths.reduce((total,len) => total+len,0);
    gl.uniform4fv(uniforms['uLines[0]'],lines);
    gl.uniform1fv(uniforms['uLengths[0]'],lengths);
    gl.uniform1i(uniforms.uLineCount,lengths.length);
    gl.uniform1f(uniforms.uPerimeter,perimeter);
    gl.uniform4fv(uniforms.uCells,[75,25,9,4].map((cell,i) => Math.max(i+1,Math.round(perimeter/cell))));
    gl.uniform2f(uniforms.uSoft,Math.max(1,Math.round(perimeter/150)),Math.max(1,Math.round(perimeter/50)));
  }
  function draw(time,pointer) {
    gl.uniform3f(uniforms.uHover,pointer.x,pointer.y,pointer.power);
    gl.uniform1f(uniforms.uTime,time);
    gl.drawArrays(gl.TRIANGLES,0,3);
  }
  return {resize,draw};
}

function mount(canvas) {
  if(document.documentElement.dataset.mementoNative==='levelup'&&matchMedia(MEDIA.coarse+', '+MEDIA.phone).matches)return;
  const card = canvas.parentElement, face = card.querySelector('.mm-ready-face');
  canvas.style.setProperty('--electric-bleed',bleed+'px');
  let renderer, attempted = false, inView = false, sizeChanged = true;
  let timer = 0, last = 0, time = 0;
  const pointer = {x:0,y:0,power:0,target:0};
  function tick(now) {
    timer = 0;
    if (!inView || document.hidden || reduced.matches || forced.matches) return;
    if (!attempted) {
      attempted = true;
      renderer = createRenderer(canvas,face);
      card.toggleAttribute('data-electric',Boolean(renderer));
    }
    if (!renderer) return;
    if (sizeChanged) { renderer.resize(); sizeChanged = false; }
    if (!last || now - last >= 1000/32) {
      const delta = last ? Math.min((now-last)/1000,.08) : 0;
      last = now;
      time += delta * speed;
      pointer.power += (pointer.target - pointer.power) * (1-Math.exp(-delta/.16));
      renderer.draw(time,pointer);
    }
    timer = requestAnimationFrame(tick);
  }
  function sync() {
    cancelAnimationFrame(timer);
    last = 0;
    timer = inView && !document.hidden && !reduced.matches && !forced.matches ? requestAnimationFrame(tick) : 0;
  }
  card.addEventListener('pointermove',event => {
    const rect = card.getBoundingClientRect();
    pointer.x = event.clientX - rect.left + bleed;
    pointer.y = event.clientY - rect.top + bleed;
    pointer.target = 1;
  },{passive:true});
  card.addEventListener('pointerleave',() => { pointer.target = 0; });
  canvas.addEventListener('webglcontextlost',event => { event.preventDefault(); renderer = null; card.removeAttribute('data-electric'); sync(); });
  canvas.addEventListener('webglcontextrestored',() => { attempted = false; sizeChanged = true; sync(); });
  new ResizeObserver(() => { sizeChanged = true; }).observe(face);
  new IntersectionObserver(([entry]) => { inView = entry.isIntersecting; sync(); }).observe(card);
  document.addEventListener('visibilitychange',sync);
  window.addEventListener('pageshow',sync);
  reduced.addEventListener('change',sync);
  forced.addEventListener('change',sync);
}
if(document.documentElement.dataset.mementoNative!=='levelup'||!matchMedia(MEDIA.coarse+', '+MEDIA.phone).matches)
 for (const canvas of document.querySelectorAll('.mm-ready-section .mm-ready-electric')) mount(canvas);
