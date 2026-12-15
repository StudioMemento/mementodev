import { PITCH, hash, noise } from './glyph-cells.mjs';
import { MEDIA } from '../media.mjs';

// The reactions of the one background. There is no second canvas and no second clock:
// every glyph that lights up, on any stratum, is a cell of the wall's own field
// (glyph-cells.mjs), so it decodes, glows and fades with the same properties
// everywhere, and is drawn by the wall in its own cell (deeper strata smaller and softer).
// - Hover: an irregular patch (outline shaped by slow noise, never a disc), a curved
//   falloff and a random threshold per glyph; deeper strata reach a little further.
// - Click / tap and every other impulse: a gentle chain reaction through the neighbours.
// - Whatever lights the wall resonates in the deeper strata around it.
// - Easter egg: type "memento" or tap five times quickly.
const HOVER = {radius:[120, 175], reach:[1, 1.18, 1.38], rate:6, ripple:46};
const CHAIN = {seeds:5, decay:.8, generations:9, branch:[1, 3], step:[.05, .14]};
const ECHO = {swell:.3, wave:.26, ambient:.2, word:.5, trail:.2};
const EGG = 'memento';

export function mountNeonDepth(handle) {
  const field = handle.cells;
  if (navigator.connection?.saveData || !handle.tick) return null;
  const coarse = matchMedia(MEDIA.coarse);
  const pointer = {x:0, y:0, on:false, energy:0, seed:Math.random() * 100, moved:0};
  const queue = [];
  let time = 0;

  const ready = () => field.cols > 0 && field.depth;
  const stratum = id => field.base[id] >= 0 ? 0 : field.depth[id] || 0;
  function light(id, value) {
    if (id < 0 || id >= field.count || value < .04 || field.active.has(id)) return;
    field.schedule(id, 0, Math.min(1, value), {life:'react', warm:true, hot:value > .62, surface:false, feed:false, floor:0, echo:false});
  }

  function hover(dt) {
    const e = pointer.energy;
    if (e <= 0) return;
    const base = HOVER.radius[coarse.matches ? 0 : 1], reach = base * 1.35 * HOVER.reach[2];
    const c0 = Math.max(0, Math.floor((pointer.x - reach) / PITCH)), c1 = Math.min(field.cols - 1, Math.ceil((pointer.x + reach) / PITCH));
    const r0 = Math.max(0, Math.floor((pointer.y - reach) / PITCH)), r1 = Math.min(field.rows - 1, Math.ceil((pointer.y + reach) / PITCH));
    const beat = Math.floor(time * 3.3);
    for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) {
      const id = r * field.cols + c;
      if (field.active.has(id)) continue;
      const s = stratum(id);
      const dx = (c + .5) * PITCH - pointer.x, dy = (r + .5) * PITCH - pointer.y, d = Math.hypot(dx, dy);
      const angle = Math.atan2(dy, dx);
      const shape = noise(Math.cos(angle) * 1.6 + time * .35 + pointer.seed, Math.sin(angle) * 1.6 + s * 2.1, 11);
      const t = d / (base * HOVER.reach[s] * (.36 + .95 * shape));
      if (t >= 1) continue;
      const fall = Math.pow(1 - t * t, 1.8);
      if (hash(id, beat + 97 * s) > .22 + .7 * fall) continue;
      const ripple = .6 + .4 * Math.cos(d / HOVER.ripple * 6.283 - time * 2.4 - s * .9);
      if (Math.random() < dt * HOVER.rate * fall * e) light(id, (.45 + .55 * fall) * ripple * e);
    }
  }

  function spark(id, power, spread = 3) {
    const visited = new Set(), c = id % field.cols, r = (id - c) / field.cols;
    for (let i = 0; i < CHAIN.seeds; i++) {
      const cc = c + Math.round((Math.random() * 2 - 1) * spread), rr = r + Math.round((Math.random() * 2 - 1) * spread);
      if (cc < 0 || rr < 0 || cc >= field.cols || rr >= field.rows) continue;
      queue.push({t:time + Math.random() * .08, id:rr * field.cols + cc, level:power * (.8 + .2 * Math.random()), gen:0, visited});
    }
    handle.wake();
  }
  function ignite(x, y, power) { if (!ready()) return; const id = field.cellAt(x, y); if (id >= 0) spark(id, power); }
  function react() {
    for (let i = queue.length - 1; i >= 0; i--) {
      const link = queue[i];
      if (link.t > time) continue;
      queue.splice(i, 1);
      if (link.visited.has(link.id)) continue;
      link.visited.add(link.id);
      light(link.id, link.level);
      if (link.gen >= CHAIN.generations || link.level < .07) continue;
      const c = link.id % field.cols, r = (link.id - c) / field.cols;
      const n = CHAIN.branch[0] + Math.floor(Math.random() * (CHAIN.branch[1] - CHAIN.branch[0] + 1));
      for (let k = 0; k < n; k++) {
        const a = Math.random() * 6.283, step = 1 + Math.random() * 1.6;
        const cc = c + Math.round(Math.cos(a) * step), rr = r + Math.round(Math.sin(a) * step);
        if (cc < 0 || rr < 0 || cc >= field.cols || rr >= field.rows) continue;
        queue.push({t:time + CHAIN.step[0] + Math.random() * (CHAIN.step[1] - CHAIN.step[0]), id:rr * field.cols + cc,
          level:link.level * CHAIN.decay * (.75 + .3 * Math.random()), gen:link.gen + 1, visited:link.visited});
      }
    }
    if (queue.length > 900) queue.splice(0, queue.length - 900);
  }
  // Echo: a glyph lit on the wall wakes one or two deeper glyphs around it, a moment later.
  field.echoes.add((id, strength, cell, options) => {
    if (!ready() || options.echo === false) return;
    const share = ECHO[cell.life] ?? .2;
    if (Math.random() > share) return;
    const c = id % field.cols, r = (id - c) / field.cols;
    for (let k = 0; k < 2; k++) {
      const cc = c + Math.round((Math.random() * 2 - 1) * 2), rr = r + Math.round((Math.random() * 2 - 1) * 2);
      if (cc < 0 || rr < 0 || cc >= field.cols || rr >= field.rows) continue;
      const near = rr * field.cols + cc;
      if (field.base[near] >= 0) continue;
      queue.push({t:time + .04 + Math.random() * .25, id:near, level:strength * (.45 + .4 * Math.random()), gen:CHAIN.generations, visited:new Set()});
    }
  });

  handle.tick(dt => {
    if (!ready()) return;
    time += dt;
    const present = pointer.on && performance.now() - pointer.moved < 3000;
    pointer.energy = present ? Math.min(1, pointer.energy + dt * 2.5) : Math.max(0, pointer.energy - dt * 1.4);
    hover(dt);
    react();
  });

  function egg() {
    if (!ready()) return;
    handle.word?.();
    for (let i = 0; i < 6; i++) {
      const x = i % 2 ? field.width - Math.random() * field.width * .16 : Math.random() * field.width * .16;
      ignite(x, (i + .5) / 6 * field.view + (Math.random() - .5) * 60, .8);
    }
  }
  let typed = '', taps = [];
  document.addEventListener('keydown', event => {
    if (event.target?.closest?.('input,textarea,select,[contenteditable]') || event.key.length !== 1) return;
    typed = (typed + event.key.toLowerCase()).slice(-EGG.length);
    if (typed === EGG) { typed = ''; egg(); }
  });
  handle.on('press', (x, y, {touch, power} = {}) => {
    if (power === undefined) {
      const now = performance.now();
      taps = taps.filter(t => now - t < 2200); taps.push(now);
      if (taps.length >= 5) { taps = []; egg(); return; }
    }
    ignite(x, y, power ?? (touch ? .5 : .55));
  });
  const move = event => {
    if (event.isPrimary === false) return;
    if (event.pointerType === 'touch' && !event.buttons) return;
    pointer.x = event.clientX; pointer.y = event.clientY; pointer.moved = performance.now();
    pointer.on = !event.target?.closest?.('dialog[open],.mm-dock');
    handle.wake();
  };
  document.addEventListener('pointermove', move, {passive:true});
  document.addEventListener('pointerdown', move, {passive:true, capture:true});
  document.addEventListener('pointerout', event => { if (!event.relatedTarget) pointer.on = false; }, {passive:true});
  document.addEventListener('pointerup', event => { if (event.pointerType === 'touch') pointer.on = false; }, {passive:true});
  return {};
}
