// Pointer and keyboard share the same two floor-plane axes. The renderer samples
// them on its own animation clock, including while a second finger turns the view.
export function installJoystick(onMove) {
  const pad = document.getElementById('walk-stick');
  const surface = document.getElementById('studio');
  const thumb = pad.querySelector('.stick-thumb');
  const keys = new Map();
  let pointer = null, pointerX = 0, pointerY = 0;
  let lateral = 0, forward = 0, radius = 20;

  function update() {
    let x = pointerX, y = pointerY;
    for (const [dx, dy] of keys.values()) { x += dx; y += dy; }
    const scale = Math.max(1, Math.hypot(x, y));
    const nextX = x / scale, nextY = y / scale;
    pad.toggleAttribute('data-engaged', pointer !== null || keys.size > 0);
    thumb.style.setProperty('--stick-x', nextX * radius + 'px');
    thumb.style.setProperty('--stick-y', -nextY * radius + 'px');
    if (nextX === lateral && nextY === forward) return;
    lateral = nextX; forward = nextY;
    onMove(lateral, forward);
  }
  function readPointer(event) {
    const bounds = pad.getBoundingClientRect();
    radius = Math.max(12, bounds.width * .3);
    const dx = (event.clientX - bounds.left - bounds.width / 2) / radius;
    const dy = (bounds.top + bounds.height / 2 - event.clientY) / radius;
    const length = Math.hypot(dx, dy);
    const gain = length > .09 ? Math.min(1, (length - .09) / .91) / length : 0;
    pointerX = dx * gain; pointerY = dy * gain;
    update();
  }
  function release() {
    const id = pointer;
    pointer = null; pointerX = pointerY = 0;
    if (id !== null && pad.hasPointerCapture(id)) pad.releasePointerCapture(id);
    update();
  }
  function reset() { keys.clear(); release(); }
  pad.addEventListener('pointerdown', event => {
    if (pointer !== null || event.button !== 0 || pad.hidden) return;
    event.preventDefault();
    pointer = event.pointerId;
    pad.setPointerCapture(pointer);
    pad.focus({preventScroll:true});
    readPointer(event);
  });
  pad.addEventListener('pointermove', event => { if (pointer === event.pointerId) readPointer(event); });
  for (const type of ['pointerup','pointercancel','lostpointercapture']) {
    pad.addEventListener(type, event => { if (pointer === event.pointerId) release(); });
  }
  const directions = { w:[0,1], a:[-1,0], s:[0,-1], d:[1,0], arrowup:[0,1], arrowleft:[-1,0], arrowdown:[0,-1], arrowright:[1,0] };
  document.addEventListener('keydown', event => {
    if (pad.hidden || event.altKey || event.ctrlKey || event.metaKey || event.isComposing) return;
    const key = event.key.toLowerCase(), dir = directions[key];
    if (!Array.isArray(dir) || (event.target !== pad && key.startsWith('arrow'))) return;
    if (event.target !== document.body && event.target !== surface && !event.target.closest('.studio-controls')) return;
    event.preventDefault();
    if (!keys.has(key)) {
      radius = pad.getBoundingClientRect().width * .3;
      keys.set(key,dir); update();
    }
  });
  document.addEventListener('keyup', event => { if (keys.delete(event.key.toLowerCase())) update(); });
  document.addEventListener('focusout', () => { if (keys.size) { keys.clear(); update(); } });
  window.addEventListener('blur',reset);
  window.addEventListener('pagehide',reset);
  document.addEventListener('visibilitychange',() => { if (document.hidden) reset(); });
  return visible => { reset(); pad.hidden = !visible; };
}
