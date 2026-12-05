import { PITCH, TONE } from './glyph-cells.mjs';

const TEAR_MS = 144;
const TEAR_ROWS = [
  {row:-2, width:.47, shift:.56}, {row:-1, width:.84, shift:-.72},
  {row:0, width:1, shift:1}, {row:1, width:.65, shift:-.86}
];

// Displace existing letters on a transparent layer behind the page. Only the
// short strips along the travelling front need new glyph samples.
export class GlyphDistortion {
  constructor(layer, field) {
    this.field = field;
    this.pulses = [];
    this.canvas = document.createElement('canvas');
    this.canvas.className = 'mm-wall-distortion';
    this.ctx = this.canvas.getContext('2d');
    layer.append(this.canvas);
    const {width, height, dpr, sprites, slot} = field;
    const scale = Math.min(dpr, 1.5, Math.sqrt(2000000 / (width * height)));
    this.canvas.width = Math.ceil(width * scale);
    this.canvas.height = Math.ceil(height * scale);
    this.canvas.style.height = height + 'px';
    this.ctx.setTransform(scale, 0, 0, scale, 0, 0);
    this.ctx.fillStyle = field.ground;

    this.letters = document.createElement('canvas');
    this.letters.width = slot * 5;
    this.letters.height = slot;
    const ink = this.letters.getContext('2d');
    ink.drawImage(sprites, 0, TONE.light * slot, slot * 5, slot, 0, 0, slot * 5, slot);
    ink.globalCompositeOperation = 'source-in';
    ink.fillStyle = '#ff7950';
    ink.fillRect(0, 0, slot * 5, slot);

    // A faint scanline also marks a click in an empty patch of the grid.
    this.scanline = document.createElement('canvas');
    this.scanline.width = 64;
    this.scanline.height = 1;
    const line = this.scanline.getContext('2d');
    const gradient = line.createLinearGradient(0, 0, 64, 0);
    gradient.addColorStop(0, 'transparent');
    gradient.addColorStop(.54, '#ff7950');
    gradient.addColorStop(1, 'transparent');
    line.fillStyle = gradient;
    line.fillRect(0, 0, 64, 1);
  }

  get active() { return this.pulses.length > 0; }

  press(x, y, now) {
    const reach = Math.min(720, this.field.width * .92);
    const duration = 520 + reach * .8, lead = TEAR_MS;
    if (this.pulses.length === 3) this.pulses.shift();
    this.pulses.push({x, y, start:now, reach, duration, lead});
    this.paint(now);
  }

  strip(row, centre, halfWidth, shift, light) {
    const {cols, rows, base, slot} = this.field;
    if (row < 0 || row >= rows) return;
    const left = Math.max(0, Math.floor((centre - halfWidth) / PITCH));
    const right = Math.min(cols - 1, Math.floor((centre + halfWidth) / PITCH));
    const top = row * PITCH, ctx = this.ctx;
    // Paint back toward the source so a translated letter survives the next erase.
    for (let i = left; i <= right; i++) {
      const col = shift > 0 ? right - (i - left) : i;
      const letter = base[row * cols + col];
      const weight = 1 - (((col + .5) * PITCH - centre) / halfWidth) ** 2;
      if (letter < 0 || weight <= 0) continue;
      const x = col * PITCH;
      ctx.globalAlpha = Math.min(1, light * weight * 2);
      ctx.fillRect(x, top, PITCH, PITCH);
      ctx.globalAlpha = light * weight;
      ctx.drawImage(this.letters, letter * slot, 0, slot, slot,
        x + Math.round(shift * weight), top, PITCH, PITCH);
    }
  }

  paint(now) {
    if (!this.active) return;
    const {width, height, rows} = this.field;
    this.ctx.clearRect(0, 0, width, height);
    this.pulses = this.pulses.filter(p => now - p.start < p.lead + p.duration);
    for (const pulse of this.pulses) {
      const age = now - pulse.start;
      if (age < pulse.lead) {
        const phase = age / pulse.lead, kick = phase < .4 ? 1 : phase < .72 ? -.62 : .30;
        const span = Math.min(132, width * .20);
        this.ctx.globalAlpha = .19 * (1 - phase);
        this.ctx.drawImage(this.scanline, pulse.x - span + 12 * kick, Math.round(pulse.y), span * 2, 1);
        this.ctx.globalAlpha = .09 * (1 - phase);
        this.ctx.drawImage(this.scanline, pulse.x - span * .6 - 8 * kick, Math.round(pulse.y) - PITCH, span, 1);
        for (const band of TEAR_ROWS) {
          this.strip(Math.floor(pulse.y / PITCH) + band.row, pulse.x, span * band.width,
            21 * band.shift * kick, (.67 - phase * .28) * band.width);
        }
        continue;
      }
      const t = (age - pulse.lead) / pulse.duration;
      const radius = 10 + pulse.reach * t * (1.32 - .32 * t);
      const rise = radius * .66, strength = (1 - t) ** 1.25;
      const first = Math.max(0, Math.floor((pulse.y - rise) / PITCH));
      const last = Math.min(rows - 1, Math.floor((pulse.y + rise) / PITCH));
      for (let row = first; row <= last; row++) {
        const dy = ((row + .5) * PITCH - pulse.y) / rise;
        if (Math.abs(dy) >= 1) continue;
        const bend = Math.sin(row * .42 + t * 5);
        const dx = radius * Math.sqrt(1 - dy * dy) * (1 + .038 * bend);
        const light = (.25 + .11 * bend) * strength;
        const offset = (7 + 3 * bend) * strength;
        const band = 21 + 19 * t;
        this.strip(row, pulse.x - dx, band, -offset, light);
        this.strip(row, pulse.x + dx, band, offset, light);
      }
    }
    this.ctx.globalAlpha = 1;
  }

  clear() {
    if (!this.active) return;
    this.pulses.length = 0;
    this.ctx.clearRect(0, 0, this.field.width, this.field.height);
  }
}
