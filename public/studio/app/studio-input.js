// Installed as the markup is parsed, before downloads, shader setup or model decoding.
(() => {
  const studio = document.getElementById('studio');
  // Fetch while the renderer and decoder workers are being discovered. A single
  // transferable buffer follows the selected GPU or software path.
  const scriptURL = document.currentScript.src;
  const overviewURL = new URL('./studio-room.glb.gz', scriptURL).href;
  const streamModule = import(new URL('./studio-stream.mjs', scriptURL).href);
  // Phones, small-memory devices and data saver wait for "Esplora lo studio in 3D" (studio.mjs).
  const light = matchMedia('(pointer:coarse)').matches || !!navigator.connection?.saveData
    || (navigator.deviceMemory > 0 && navigator.deviceMemory <= 4);
  const begin = () => Promise.all([fetch(overviewURL, {priority:'high'}),streamModule]).then(([response,module])=>{
    if (!response.ok) return null;
    return module.modelBytes(response, percent => {
      const fill = 8 + percent * .69;
      document.querySelector('.studio-mark').style.setProperty('--progress', fill + '%');
      window.dispatchEvent(new CustomEvent('studio-model-progress', {detail:percent}));
    },overviewURL);
  }).catch(()=>null);
  let foreground = light ? null : begin();
  let claimed = false;
  function takeOverview(url) {
    if (claimed || url !== overviewURL) return null;
    claimed = true;
    return foreground || (foreground = begin());
  }
  const points = new Map();
  const pending = [];
  let handler, pairFrame = 0, pairBase = null, view = 'outside';
  function clearGesture() {
    if (pairFrame) cancelAnimationFrame(pairFrame);
    pairFrame = 0; pairBase = null;
    const captured = Array.from(points.keys());
    points.clear();
    for (const id of captured) {
      if (studio.hasPointerCapture?.(id)) studio.releasePointerCapture(id);
    }
    delete studio.dataset.dragging;
  }
  function setView(next) {
    clearGesture();
    view = next;
    for (const button of buttons) button.setAttribute('aria-pressed', String(button.dataset.view === next));
  }
  function send(action, ...values) {
    if (handler) { handler(action, ...values); return; }
    if (action === 'view' || action === 'reset') pending.length = 0;
    pending.push([action, ...values]);
  }
  function positions() { return Array.from(points.values(), p => [p.x, p.y]); }
  function flushPair() {
    if (pairFrame) cancelAnimationFrame(pairFrame);
    pairFrame = 0;
    if (points.size !== 2 || !pairBase) return;
    const next = positions();
    const gap = ([a,b]) => Math.hypot(a[0] - b[0], a[1] - b[1]);
    const before = gap(pairBase), after = gap(next);
    if (before > 3 && after > 3 && before !== after) send('zoom', after / before);
    const a = next[0][0] - pairBase[0][0], b = next[1][0] - pairBase[1][0];
    const dy = (next[0][1] + next[1][1] - pairBase[0][1] - pairBase[1][1]) / 2;
    if (view === 'inside' && a * b > 0 && Math.abs(a + b) > Math.abs(dy) * 1.8) {
      send('slide', -(a + b) * 1.55 / Math.max(320, studio.clientWidth));
    }
    pairBase = next;
  }
  function move(event) {
    const p = points.get(event.pointerId);
    if (!p) return;
    const dx = event.clientX - p.x, dy = event.clientY - p.y;
    p.x = event.clientX; p.y = event.clientY;
    if (points.size === 1 && (dx || dy)) {
      const step = Math.PI / Math.max(330, Math.min(800, studio.clientWidth * .68));
      if (event.shiftKey && view === 'inside') send('slide', -dx * 3.1 / Math.max(320, studio.clientWidth));
      else send('rotate', -dx * step, dy * step);
    } else if (points.size === 2) {
      if (!pairFrame) pairFrame = requestAnimationFrame(flushPair);
    }
  }
  function end(event) {
    const p = points.get(event.pointerId);
    if (!p) return;
    if (event.type === 'pointerup' && (p.x !== event.clientX || p.y !== event.clientY)) move(event);
    if (points.size === 2) flushPair();
    points.delete(event.pointerId);
    if (studio.hasPointerCapture?.(event.pointerId)) studio.releasePointerCapture(event.pointerId);
    pairBase = points.size === 2 ? positions() : null;
    if (!points.size) { delete studio.dataset.dragging; send('release'); }
  }
  studio.addEventListener('pointerdown', e => {
    if (e.button !== 0) return;
    points.set(e.pointerId, {x: e.clientX, y: e.clientY});
    studio.setPointerCapture?.(e.pointerId);
    studio.focus({preventScroll: true});
    studio.dataset.dragging = 'true';
    pairBase = points.size === 2 ? positions() : null;
    send('touch');
  });
  studio.addEventListener('pointermove', move);
  window.addEventListener('blur', clearGesture);
  window.addEventListener('pagehide', clearGesture);
  document.addEventListener('visibilitychange', () => { if (document.hidden) clearGesture(); });
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) studio.addEventListener(type, end);
  studio.addEventListener('wheel', e => {
    e.preventDefault();
    const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? studio.clientHeight : 1;
    const sensitivity = e.ctrlKey ? .009 : .00155;
    send('zoom', Math.exp(-Math.max(-180, Math.min(180, e.deltaY * unit)) * sensitivity));
  }, {passive: false});
  studio.addEventListener('keydown', e => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const step = e.shiftKey ? .16 : .078;
    const key = e.key.toLowerCase();
    if (key === 'arrowleft') send('rotate', -step, 0);
    else if (key === 'arrowright') send('rotate', step, 0);
    else if (key === 'arrowup') send('rotate', 0, step);
    else if (key === 'arrowdown') send('rotate', 0, -step);
    else if (key === '+' || key === '=') send('zoom', 1.2);
    else if (key === '-') send('zoom', 1 / 1.2);
    else if (key === 'home') send('reset');
    else return;
    e.preventDefault();
  });
  for (const type of ['gesturestart', 'gesturechange', 'gestureend']) studio.addEventListener(type, e => e.preventDefault(), {passive: false});
  const buttons = document.querySelectorAll('.switch button[data-view]');
  for (const button of buttons) button.addEventListener('click', () => { setView(button.dataset.view); send('view', view); });
  document.getElementById('studio-retry').addEventListener('click', () => send('retry'));
  studio.arrivalInput = {
    setView, takeOverview,
    connect(fn) { handler = fn; for (const packet of pending.splice(0)) handler(...packet); }
  };
})();
