import { clamp, noise, PITCH, range } from './glyph-cells.mjs';

// A broad, irregular front passes through the fixed wall. A tap starts the
// same fold at its contact point, with warmer ink on both sides of the card.
export function homeFold(field, origin, fromTouch = false) {
  const {width, view} = field, diagonal = Math.hypot(width, view);
  const right = Math.random() < .5;
  const x = origin?.x ?? (right ? width * 1.04 : -width * .04);
  const y = origin?.y ?? view * range(.19, .81);
  const angle = (x > width / 2 ? Math.PI : 0) + range(-.7,.7);
  const dx = Math.cos(angle), dy = Math.sin(angle);
  const phase = range(0, 6.28), seed = Math.floor(range(1, 65000));
  const scale = Math.max(130, Math.min(490, Math.min(width, view) * .54));
  const speed = diagonal / range(7.7, 10.1);
  const warm = {life:'homeFold', warm:true, surface:!!origin, feed:false, floor:origin ? .76 : .39};
  const grey = {...warm, warm:false}, bright = {...warm, hot:true};
  if (origin) {
    const serial = ++field.viewportWave;
    for (const ink of [warm,grey,bright]) ink.viewportWave = serial;
    if (serial > 2) {
      for (const [bucket, events] of field.scheduled) {
        const keep = events.filter(event => !event.options.viewportWave || event.options.viewportWave > serial - 2);
        if (keep.length) field.scheduled.set(bucket,keep); else field.scheduled.delete(bucket);
      }
    }
    field.ignite(field.cellAt(x,y),fromTouch ? .95 : .65,bright);
  }
  // Stratification keeps isolated cells in the far corners and caps the cost
  // of a viewport-wide input. No frame visits the entire grid to draw a wave.
  const pitch = Math.max(PITCH * 1.8, Math.sqrt(width * view / 1750));
  const columns = Math.ceil(width / pitch), rows = Math.ceil(view / pitch);
  let latest = 0;
  for (let row = 0; row < rows; row++) for (let col = 0; col < columns; col++) {
    const px = (col + range(.08,.92)) * width / columns;
    const py = (row + range(.08,.92)) * view / rows;
    const along = (px-x)*dx + (py-y)*dy, side = (py-y)*dx - (px-x)*dy;
    const grain = noise(px / (scale*.82), py / (scale*.65), seed);
    if (Math.random() > .11 + .55 * grain * grain) continue;
    const bend = scale * .40 * (Math.sin(side / scale * 2.2 + phase) - Math.sin(phase));
    const distance = Math.abs(along + bend) + Math.abs(side) * .19;
    const delay = Math.max(0, distance / speed + (grain-.5) * 1.2 + range(-.45,.45));
    const id = field.cellAt(px,py);
    const weight = (.55 + .45 * grain) * (1 - .16 * clamp(distance / diagonal));
    const warmth = origin ? (fromTouch ? .87 : .54) : .16;
    const ink = Math.random() < warmth ? (grain > .55 && Math.random() < .35 ? bright : warm) : grey;
    field.schedule(id, delay, weight * (fromTouch ? range(.68,1) : range(.33,.69)), ink);
    latest = Math.max(latest,delay);
  }
  const until = field.time + latest + 3;
  field.waveUntil = Math.max(field.waveUntil,until);
  if (origin) field.viewportUntil = until;
}

// Broken, off-axis threads follow the direction of travel. Empty intervals
// between clusters keep the pointer from painting a disc of lit letters.
export function homeTrace(field, sample) {
  const {x,y,dx,dy,distance,localSparks} = sample;
  const length = Math.hypot(dx,dy);
  if (!localSparks || length < 1) return;
  const ux = dx / length, uy = dy / length;
  const clusters = Math.min(5, Math.floor((Math.min(distance,95) + range(0,19)) / 19));
  for (let n=0; n<clusters; n++) {
    const back = range(0,Math.min(length,105)) + range(2,18);
    const side = range(-1,1) * range(5,31);
    const px = x-ux*back-uy*side, py = y-uy*back+ux*side;
    const count = Math.random() < .42 ? 3 : 1;
    const along = range(5,13), skew = range(-9,9);
    for (let i=0; i<count; i++) {
      const id = field.cellAt(px-i*(ux*along-uy*skew),py-i*(uy*along+ux*skew));
      field.schedule(id,i*.12,range(.36,.79),{life:'trail',warm:true,surface:true,feed:false,floor:.52});
    }
  }
}
