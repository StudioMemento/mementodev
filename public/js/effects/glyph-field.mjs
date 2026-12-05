import { CellField, PITCH, WORD, TONE, range, clamp, hash, noise } from './glyph-cells.mjs';

import { GlyphDistortion } from './glyph-distortion.mjs';
import { HomeGlyphMotion } from './home-glyph-motion.mjs';

function marginOpacity(distance, margin) {
  const start = margin * .4, end = Math.max(margin + 20, margin * 1.3);
  const t = clamp((distance - start) / (end - start));
  return 1 - t * t * t * (t * (t * 6 - 15) + 10);
}
// Short runs of glyphs scramble and settle between the wider travelling folds.
const AMBIENT = {density:.0015, rate:[3, 9], length:[1, 5], gap:[.1, .18], strength:[.19, .43]};
// The R35 halo opens laterally as the pointer gathers speed.
const TRAIL = {spacing:8, baseRadius:104, extraRadius:76, waveDistance:112, waveInterval:.28};
const WORD_START = .85, LETTER_DELAY = .09;

// The wall’s quiet lettering, travelling light, pointer trail and occasional decoded word.
class Backdrop {
  constructor(field, canvas, layer, home, onWord) {
    this.field = field;
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.layer = layer;
    this.home = home;
    this.onWord = onWord;
    this.distortion = null;
    this.baseCanvas = document.createElement('canvas');
    this.baseCanvas.className = 'mm-wall-base';
    layer.insertBefore(this.baseCanvas, canvas);
    this.baseCtx = this.baseCanvas.getContext('2d');
    this.wordAt = range(7, 13);
    this.wordLight = document.createElement('canvas');
    this.wordLight.className = 'mm-word-light';
    this.wordLight.hidden = true;
    layer.append(this.wordLight);
  }
  resize(field) {
    const {width, height, view, dpr, cols, count} = field;
    this.distortion?.canvas.remove();
    this.distortion = null;
    this.margin = width * (width < 768 ? .10 : width >= 1600 && width / view >= 2.1 ? .30 : width < 1280 ? .15 : .20);
    this.word = null;
    this.wordWave = null;
    this.wordLight.hidden = true;
    this.wordAt = Math.max(field.time + 2, this.wordAt);
    this.canvas.width = Math.max(1, Math.round(width * dpr));
    this.canvas.height = Math.max(1, Math.round(height * dpr));
    this.canvas.style.height = height + 'px';
    this.nextSwell = field.time + range(.8, 1.8);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.mask = new Float32Array(cols);
    this.marginCols = [];
    for (let col = 0; col < cols; col++) {
      const x = (col + .5) * PITCH;
      this.mask[col] = marginOpacity(Math.min(x, width - x), this.margin);
      if (this.mask[col] > .12) this.marginCols.push(col);
    }
    this.rate = Math.max(AMBIENT.rate[0], Math.min(AMBIENT.rate[1], this.marginCols.length * (view / PITCH) * AMBIENT.density));
    if (this.home) this.rate *= .52;
    this.baseCanvas.width = this.canvas.width;
    this.baseCanvas.height = this.canvas.height;
    this.baseCanvas.style.height = this.canvas.style.height;
    this.baseCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.drift = Array.from({length:this.home ? 28 : 24}, () => []);
    this.nextLetter = new Float32Array(count);
    this.period = new Float32Array(count);
    this.ink = new Float32Array(count);
    this.turning = new Map();
    this.lastDrift = Math.floor(field.time * 10);
    for (let id = 0; id < count; id++) {
      if (field.base[id] < 0) continue;
      this.drift[id % this.drift.length].push(id);
      this.period[id] = 2.5 + 6 * hash(id, 17);
      this.nextLetter[id] = field.time + this.period[id] * hash(id, 77);
      this.ink[id] = (.035 + .13 * field.density[id]) * (.15 + .85 * this.mask[id % cols]) * (.52 + .48 * hash(id, 5));
      field.stamp(this.baseCtx, id, field.base[id], this.ink[id], TONE.grey);
    }
    if (this.home || this.carry || this.homeMotion) {
      this.homeMotion ??= new HomeGlyphMotion(field,this.layer);
      this.homeMotion.resize();
      if (this.carry) {
        const {x,y,at,phases} = this.carry;
        this.homeMotion.wave({x:x*width,y:y*view},(Date.now()-at)/1000,phases);
        this.carry = null;
      }
    }
    this.shownLetter = new Int8Array(count).fill(-1);
    this.shownAlpha = new Float32Array(count);
  }
  driftLetters() {
    const f = this.field, tick = Math.floor(f.time * 10);
    if (tick === this.lastDrift) return;
    this.lastDrift = tick;
    const lanes = this.home ? 1 : 3;
    for (let lane = 0; lane < lanes; lane++) {
      for (const id of this.drift[(tick * lanes + lane) % this.drift.length]) {
        const col = id % f.cols, row = Math.floor(id / f.cols);
        const tide = noise(col/24 + f.time*.038,row/18 - f.time*.027,13);
        const light = clamp((tide-.26)/.45);
        this.ink[id] = (.016+.21*light*light) * (.13+.87*this.mask[col]) * (.64+.36*hash(id,5));
        if (f.time < this.nextLetter[id]) {
          if (!this.turning.has(id)) f.stamp(this.baseCtx,id,f.base[id],this.ink[id],TONE.grey);
          continue;
        }
        this.turning.set(id, {start:f.time, previous:f.base[id]});
        f.base[id] = (f.base[id] + 1 + Math.floor(4 * hash(id, tick))) % 5;
        this.homeMotion?.drawLetter(id);
        this.nextLetter[id] = f.time + this.period[id] * (.8 + .4 * hash(tick, id));
      }
    }
    for (const [id, change] of this.turning) {
      const progress = clamp((f.time - change.start) / .65), alpha = this.ink[id];
      const letter = progress < .5 ? change.previous : f.base[id];
      f.stamp(this.baseCtx, id, letter, alpha * (.28 + .72 * Math.abs(2 * progress - 1)), TONE.grey);
      if (progress === 1) this.turning.delete(id);
    }
  }
  paint(id, cell) {
    const field = this.field, alpha = cell.level * Math.max(this.mask[id % field.cols], cell.floor);
    const shown = this.shownAlpha[id];
    if (alpha < .01) {if (shown) this.release(id); return;}
    if (cell.letter === this.shownLetter[id] && Math.abs(alpha - shown) < (alpha > shown ? .006 : .015)) return;
    field.stamp(this.ctx, id, cell.letter, alpha, cell.tone, alpha * 2.5);
    this.shownLetter[id] = cell.letter;
    this.shownAlpha[id] = alpha;
  }
  release(id) {
    if (!this.shownAlpha[id] && this.shownLetter[id] < 0) return;
    this.field.stamp(this.ctx, id, -1, 0);
    this.shownLetter[id] = -1;
    this.shownAlpha[id] = 0;
  }
  // A short run of glyphs along a row of a margin, slow and grey.
  glitch() {
    const field = this.field, col = this.marginCols[Math.floor(Math.random() * this.marginCols.length)];
    if (col === undefined) return;
    const row = Math.floor(range(0, field.rows));
    const direction = Math.random() < .5 ? -1 : 1, length = Math.round(range(...AMBIENT.length)), strength = range(...AMBIENT.strength);
    for (let n = 0; n < length; n++) {
      const c = col + n * direction;
      if (c < 0 || c >= field.cols) break;
      field.schedule(row * field.cols + c, n * range(...AMBIENT.gap), strength * (1 - n * .08), {life:'ambient', surface:false});
    }
  }
  trail({x,y,dx,dy,distance,localSparks}, dt) {
    if (!localSparks || distance < .5) return;
    const field = this.field;
    const length = Math.hypot(dx,dy);
    if (!length) return;
    const ux = dx / length, uy = dy / length;
    const speed = clamp(distance / (Math.max(dt,1/60) * 1450));
    const radius = Math.min(field.width * .42, TRAIL.baseRadius + TRAIL.extraRadius * speed);
    const step = Math.min(distance,144);
    this.travel = (this.travel || 0) + step;
    const count = Math.floor(this.travel / TRAIL.spacing);
    this.travel -= count * TRAIL.spacing;
    for (let i=0; i<count; i++) {
      const along = Math.min(length,144) * (i + Math.random()) / count;
      const angle = range(0,2*Math.PI), depth = Math.sqrt(Math.random());
      const side = Math.sin(angle) * radius * depth;
      const back = along + Math.cos(angle) * radius * .62 * depth;
      const id = field.cellAt(x - ux*back - uy*side, y - uy*back + ux*side);
      const warm = Math.random() < .74;
      field.schedule(id, depth * .12, (.95 - .38*depth) * range(.70,1), {
        life:'trail', warm, hot:warm && depth < .35, surface:this.home, feed:false, floor:.66
      });
    }
    this.waveTravel = (this.waveTravel || 0) + step;
    if (this.waveTravel < TRAIL.waveDistance || field.time - (this.lastWave ?? -1) < TRAIL.waveInterval) return;
    this.waveTravel = 0;
    this.lastWave = field.time;
    field.impulse(x,y,{input:true,moving:true,power:.57+.16*speed,
      reach:Math.min(field.width*.74,radius*1.95),speed:480,surface:this.home,feed:false});
  }
  decrypt() {
    const field = this.field;
    let band = 0;
    while (band < field.cols / 2 && this.mask[band] > .45) band++;
    const vertical = band < 9;
    const first = 0, last = Math.min(field.rows, Math.ceil(innerHeight / PITCH));
    if (!band || (vertical && last - first < 8)) return;
    const inset = Math.floor(range(0, Math.max(1, band - (vertical ? 0 : 7))));
    const col = Math.random() < .5 ? inset : field.cols - 1 - inset - (vertical ? 0 : 6);
    const span = last - first, row = first + Math.floor(range(span * .15, Math.max(span * .15, Math.min(span * .85, span - (vertical ? 7 : 1)))));
    const start = row * field.cols + col, step = vertical ? field.cols : 1;
    WORD.forEach((letter, n) => {
      field.schedule(start + n * step, n * .035, .7, {life:'word'});
      field.schedule(start + n * step, WORD_START + n * LETTER_DELAY, .95, {letter, hold:1.7 + (WORD.length - 1 - n) * LETTER_DELAY});
    });
    const pad = 12, light = this.wordLight;
    const width = (vertical ? 1 : 7) * PITCH + 2 * pad, height = (vertical ? 7 : 1) * PITCH + 2 * pad;
    light.width = Math.ceil(width * field.dpr);
    light.height = Math.ceil(height * field.dpr);
    light.style.width = width + 'px';
    light.style.height = height + 'px';
    light.style.left = (col * PITCH - pad) + 'px';
    light.style.top = (row * PITCH - pad) + 'px';
    this.word = {start:field.time, vertical, first:start, step, pad};
    light.hidden = false;
    const centre = start + step * Math.floor(WORD.length / 2);
    this.wordWave = {id:centre};
  }
  paintWord() {
    const field = this.field;
    if (!this.word) return;
    const age = field.time - this.word.start;
    if (age > 3.1) {this.wordLight.hidden = true; this.word = null; return;}
    const ctx = this.wordLight.getContext('2d'), {vertical, first, step, pad} = this.word;
    ctx.setTransform(field.dpr, 0, 0, field.dpr, 0, 0);
    ctx.clearRect(0, 0, this.wordLight.width / field.dpr, this.wordLight.height / field.dpr);
    ctx.shadowColor = 'rgba(240,234,224,.7)';
    ctx.shadowBlur = 6 * field.dpr;
    const count = Math.max(0, Math.min(WORD.length, 1 + Math.floor((age - WORD_START) / LETTER_DELAY)));
    for (let i = 0; i < count; i++) {
      ctx.globalAlpha = (.45 + .2 * Math.sin(age * 6)) * this.mask[((first + i * step) % field.cols + field.cols) % field.cols];
      ctx.drawImage(field.sprites, WORD[i] * field.slot, TONE.light * field.slot, field.slot, field.slot, pad + (vertical ? 0 : i * PITCH), pad + (vertical ? i * PITCH : 0), PITCH, PITCH);
    }
    if (count === WORD.length && this.wordWave) {
      const {id} = this.wordWave;
      this.wordWave = null;
      this.onWord(field.x(id), field.y(id));
    }
  }
  // A travelling fold of lettering. Its spine bends in two directions, with only
  // short crests catching amber. The time of arrival changes along the fold.
  swell() {
    const field = this.field;
    const scale = Math.min(field.view, field.width);
    const startX = field.width * (Math.random() < .5 ? range(-.08,.14) : range(.86,1.08));
    const startY = field.view * range(.12,.88);
    const heading = (startX < field.width / 2 ? 0 : Math.PI) + range(-.9,.9);
    const dx = Math.cos(heading), dy = Math.sin(heading);
    const length = Math.min(2600, Math.max(450, Math.hypot(field.width, field.view) * range(.9,1.35)));
    const thickness = Math.max(36, Math.min(192, scale * .17));
    const phase = range(0, Math.PI * 2), bend = range(.65,1.35);
    const duration = range(8.5,12), accent = range(.25,.76);
    const options = {life:'swell', quiet:true, surface:false, feed:false, floor:.52};
    // Restrict the work to this fold's bounding box, even on an ultrawide display.
    const reach = thickness * 4.5;
    const endX = startX + dx * length, endY = startY + dy * length;
    const x0 = Math.max(0, Math.floor((Math.min(startX,endX) - reach) / PITCH));
    const x1 = Math.min(field.cols, Math.ceil((Math.max(startX,endX) + reach) / PITCH));
    const y0 = Math.max(0, Math.floor((Math.min(startY,endY) - reach) / PITCH));
    const y1 = Math.min(field.rows, Math.ceil((Math.max(startY,endY) + reach) / PITCH));
    for (let row=y0; row<y1; row++) for (let col=x0; col<x1; col++) {
      const x = (col+.5)*PITCH-startX, y = (row+.5)*PITCH-startY;
      const u = (x*dx + y*dy) / length;
      if (u <= 0 || u >= 1) continue;
      const curve = Math.sin(u*7*bend+phase)*1.4 + Math.sin(u*13-phase)*.42;
      const cross = (-x*dy+y*dx)/thickness - curve;
      if (Math.abs(cross)>2.8) continue;
      const ridge = Math.exp(-cross*cross*6);
      const echo = .48*Math.exp(-((cross-.82)**2)*10) + .24*Math.exp(-((cross+1.45)**2)*7);
      const envelope = Math.sin(Math.PI*u)**.7;
      const light = (ridge+echo)*envelope*(.65+.35*Math.sin(u*19+phase));
      const id = row * field.cols + col;
      if (Math.random() > (light*.82 + .036) * (.48 + field.density[id])) continue;
      const warm = Math.abs(u-accent) < .084 && cross>.02 && Math.random()<.67;
      const at = Math.max(0, u ** 1.17 * duration + cross * .32 + range(-.045,.045));
      const luminosity = (.12 + .64 * light) * range(.62,1);
      field.schedule(id, at, luminosity, {...options, warm, hot:warm && light>.58});
      if (cross < .7 && light > .2 && hash(id, Math.floor(phase*1000)) < .44)
        field.schedule(id, at + .9 + .38*Math.sin(u*9+phase), luminosity * .43, options);
    }
  }
  updateSwell() {
    const field=this.field;
    if (field.time >= this.nextSwell) {
      if (this.home) {
        this.homeMotion.wave();
        this.nextSwell = field.time + range(5.4,8.2);
      } else {
        this.swell();
        this.nextSwell = field.time + range(2.6,4.1);
      }
    }
  }
  before(dt) {
    const field=this.field;
    this.driftLetters();
    this.paintWord();
    this.updateSwell();
    for (let n = (this.rate || AMBIENT.rate[0]) * dt; n > 0; n--) if (Math.random() < n) this.glitch();
    if (field.time >= this.wordAt) {this.decrypt(); this.wordAt = field.time + range(16, 30) + 3;}
  }
}

export function mountGlyphField(layer) {
  const motion = matchMedia('(prefers-reduced-motion: reduce)'), forced = matchMedia('(forced-colors: active)');
  const coarse = matchMedia('(pointer:coarse)'), saveData = navigator.connection?.saveData;
  const atlas = new Image();
  const field = new CellField(atlas);
  const home = document.documentElement.dataset.mementoNative === 'home';
  field.ground = getComputedStyle(document.documentElement).getPropertyValue('--ground').trim() || '#090909';
  let backdrop = null, timer = 0, frame = 0, resizing = 0, previous = 0, sizeKey = '';
  let pointer = null, motionSample = null, nextMotionAt = 0;
  const pending=[];
  let lastInput=-Infinity, lateFrames=0, lastPress=null, carry=null;
  // A native link can replace the document before the first frame of a tap.
  // Consume a short-lived cue only in the particular destination of that tap.
  const cueKey='memento-home-wave';
  if (!home) {
    try {
      const saved=sessionStorage.getItem(cueKey);
      const item=saved && JSON.parse(saved);
      if (saved) sessionStorage.removeItem(cueKey);
      if (item?.url===location.href && Date.now()-item.at<6500 &&
          [item.x,item.y,item.at,...(item.phases || [])].every(Number.isFinite) &&
          item.phases?.length===2 &&
          performance.getEntriesByType('navigation')[0]?.type==='navigate') carry=item;
    } catch { /* The visual is optional when storage is disabled. */ }
  } else document.addEventListener('click', event => {
    const link=event.target.closest?.('a[href]');
    if (!link || event.defaultPrevented || !event.detail || event.button!==0 ||
        event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || link.target || link.hasAttribute('download') ||
        link.origin!==location.origin || link.pathname===location.pathname || !lastPress || Date.now()-lastPress.at>700) return;
    try {sessionStorage.setItem(cueKey,JSON.stringify({...lastPress,url:link.href}));} catch { /* Keep native navigation. */ }
  });
  const listeners = {ready:new Set(), impulse:new Set()};
  const emit = (name, ...args) => { for (const listener of listeners[name]) listener(...args); };
  const still = () => motion.matches || forced.matches;
  let movingDeck = false;
  const halted = () => movingDeck || still() || document.hidden || document.documentElement.hasAttribute('data-mm-modal');
  function stop() {
    clearTimeout(timer); cancelAnimationFrame(frame); timer = frame = previous = 0;
    pointer = motionSample = null;
    backdrop?.homeMotion?.leave();
    backdrop?.distortion?.clear();
  }
  function rest() { stop(); layer.removeAttribute('data-live'); }
  function nextTick() {
    const interval = 1000 / (home && saveData ? 16 : coarse.matches ? (home ? 24 : 18) : 30);
    // Keep Home's canvas on a capped, independent clock while the slider
    // owns the compositor frames. The visibility and motion policies still stop it.
    if (home || backdrop.distortion?.active) {
      const wait=home && previous ? Math.max(4,interval-(performance.now()-previous)) : interval;
      timer = setTimeout(() => {timer = 0; tick(performance.now());}, wait);
    } else {
      timer = setTimeout(() => {timer = 0; frame = requestAnimationFrame(tick);}, interval - 8);
    }
  }
  function tick(now) {
    frame = 0;
    if (still()) {rest(); return;}
    if (halted() || !backdrop) return;
    const elapsed = previous ? now - previous : 0;
    if (home && elapsed) {
      lateFrames = elapsed > 150 ? lateFrames + 1 : 0;
      if (lateFrames === 3) document.documentElement.setAttribute('data-mm-field-economy','');
    }
    const dt = Math.max(0,Math.min(.25,elapsed / 1000));
    previous = now;
    const started = performance.now();
    if (motionSample && now >= nextMotionAt) {
      backdrop.trail(motionSample,dt);
      motionSample = null;
    }
    field.step(dt, () => {
      if (!saveData) backdrop.before(dt);
      else if (home) backdrop.updateSwell();
    });
    if (backdrop.homeMotion) {
      backdrop.homeMotion.paint();
      if (!home && !backdrop.homeMotion.active) {
        backdrop.homeMotion.wall.remove();
        backdrop.homeMotion=null;
      }
    }
    backdrop.distortion?.paint(now);
    // Reserve time for scrolling and card transforms on a busy device.
    if (performance.now() - started > 11) nextMotionAt = now + 60;
    if(saveData && !home && !field.active.size && !field.scheduled.size && !backdrop.distortion?.active && !backdrop.homeMotion?.active){previous=0;return;}
    nextTick();
  }
  function start() { if (backdrop && !halted() && !frame && !timer) frame = requestAnimationFrame(tick); }
  function resize() {
    resizing = 0;
    if (still()) {rest(); return;}
    if (!atlas.complete || !atlas.naturalWidth) return;
    const width = document.documentElement.clientWidth;
    // On touch screens the browser bars come and go while scrolling: keep the window unless the width changes.
    const view = coarse.matches && field.cols && field.width === width ? Math.max(innerHeight, field.view) : innerHeight;
    const area = width * view * 1.3;
    const dpr = Math.max(1, Math.min(devicePixelRatio || 1, coarse.matches ? 1.5 : 2, Math.sqrt(6e6 / area)));
    const key = [width, view, dpr.toFixed(2)].join('/');
    if (!backdrop) {
      const canvas = layer.querySelector('canvas');
      if (!canvas.getContext('2d')) return;
      backdrop = new Backdrop(field, canvas, layer, home, (x, y) => {
        if (home) viewportWave(x, y, false);
        else field.impulse(x, y, {quiet:true, warm:false, power:.35, reach:700});
      });
      backdrop.carry=carry;
      carry=null;
      field.renderers.unshift(backdrop);
    }
    if (sizeKey !== key || !layer.hasAttribute('data-live')) {
      field.resize(width, view, dpr);
      sizeKey = key;
      layer.setAttribute('data-live', '');
      emit('ready');
      for(const [x,y,options] of pending.splice(0)) impulse(x,y,options);
    }
    start();
  }
  function requestResize() { if (!resizing) resizing = requestAnimationFrame(resize); }
  function sync() { if (still()) rest(); else if (halted()) stop(); else start(); }
  function changePolicy() { if (still()) rest(); else resize(); }
  function viewportWave(x, y, fromTouch) {
    emit('impulse', x, y, {input:fromTouch, surface:true, feed:false});
    const phases=[range(0,Math.PI*2),range(0,Math.PI*2)];
    backdrop.homeMotion.wave({x,y},0,phases);
    if (fromTouch) lastPress={x:x/field.width,y:y/field.view,at:Date.now(),phases};
  }
  function impulse(x, y, options = {}) {
    if (halted()) return false;
    if (!backdrop) {
      if(options.input) {pending.push([x,y,options]);if(pending.length>3)pending.shift();}
      return false;
    }
    if (home && options.intro) {
      backdrop.homeMotion.wave();
      backdrop.nextSwell = field.time + range(5.4,8.2);
      start();
      return true;
    }
    const now=performance.now();
    // A tap inside the 3D Studio can also report a model-edge reflection during the same input.
    if(options.input) {
      if(!home && now-lastInput < 60) return false;
      lastInput=now;
      if (!options.moving) {
        if (home) viewportWave(x, y, true);
        else {
          backdrop.distortion ??= new GlyphDistortion(layer, field);
          backdrop.distortion.press(x, y, now);
          field.impulse(x,y,{input:true,warm:true,surface:false,feed:false,power:.65,reach:Math.min(420,field.width*.65)});
        }
        clearTimeout(timer);
        cancelAnimationFrame(frame);
        frame = 0;
        nextTick();
        return true;
      }
    }
    else if(options.feed===undefined && now-lastInput<95)return false;
    emit('impulse', x, y, options);
    const sent = field.impulse(x, y, options);
    start();
    return sent;
  }
  atlas.onload = resize;
  atlas.src = home ? '/navigation/home-glyph-atlas.svg' : '/navigation/glyph-atlas.svg';
  for (const query of [motion, forced, coarse]) {
    if (query.addEventListener) query.addEventListener('change', changePolicy);
    else query.addListener(changePolicy);
  }
  window.addEventListener('resize', requestResize, {passive:true});
  window.visualViewport?.addEventListener('resize', requestResize, {passive:true});
  document.addEventListener('visibilitychange', sync);
  document.addEventListener('memento:modal-visibility', sync);
  // The Home wall keeps its own clock even while a face is being dragged or settling.
  if (!home) document.addEventListener('memento:deck-motion', event => {
    movingDeck = event.detail.moving || !!document.querySelector('[data-mm-slider].is-moving');
    if (movingDeck) stop(); else start();
  });
  window.addEventListener('pagehide', stop);
  window.addEventListener('pageshow', requestResize);
  document.addEventListener('pointermove', event => {
    if (!backdrop || (!home && saveData) || halted() || event.isPrimary === false) return;
    const x=event.clientX, y=event.clientY;
    if (home) {
      if (event.pointerType==='touch' || event.target?.closest?.('.mm-dock,.mm-header')) backdrop.homeMotion.leave();
      else backdrop.homeMotion.hover(x,y);
      start();
      return;
    }
    const dx = pointer?.id === event.pointerId ? x - pointer.x : 0;
    const dy = pointer?.id === event.pointerId ? y - pointer.y : 0;
    const distance = Math.hypot(dx,dy);
    pointer = {id:event.pointerId,x,y};
    if (!distance) return;
    const localSparks = event.pointerType !== 'touch' && !event.target?.closest?.('dialog[open],.mm-dock');
    motionSample = {x,y,dx:dx+(motionSample?.dx||0),dy:dy+(motionSample?.dy||0),
      distance:Math.min(200,(motionSample?.distance || 0)+distance),localSparks};
    start();
  }, {passive:true});
  const endPointer = () => {
    pointer = motionSample = null;
    backdrop?.homeMotion?.leave();
    if (backdrop) backdrop.travel = backdrop.waveTravel = 0;
  };
  document.addEventListener('pointercancel',endPointer,{passive:true});
  document.addEventListener('pointerup',event=>{if(event.pointerType !== 'mouse') endPointer();},{passive:true});
  document.addEventListener('pointerout',event=>{if(!event.relatedTarget) endPointer();},{passive:true});
  return {
    cells: field,
    impulse,
    wake: start,
    still,
    get ready() { return !!backdrop && field.cols > 0 && !still(); },
    get blocked() { return halted(); },
    addRenderer(renderer) {
      field.renderers.push(renderer);
      if (field.cols) renderer.resize(field);
    },
    on(name, listener) { listeners[name].add(listener); }
  };
}
