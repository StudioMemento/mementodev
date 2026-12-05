import { PITCH, TONE, clamp, range } from './glyph-cells.mjs';
import { projectedOutline, faceOf } from './surface-targets.mjs';

const smooth = x => { const t = clamp(x); return t*t*(3-2*t); };
const TAU = Math.PI * 2;

function canvas(name) {
  const node = document.createElement('canvas');
  node.className = name;
  node.setAttribute('aria-hidden','true');
  return node;
}

// Light is interpolated at low resolution, then stencilled through the entire
// sharp atlas of existing glyphs. A front never drops letters to save time.
export class HomeGlyphMotion {
  constructor(field, wall) {
    this.field = field;
    this.wall = canvas('mm-home-waves');
    this.ink = canvas('');
    this.mask = canvas('');
    const hub=document.querySelector('#hub');
    this.surface = hub ? canvas('home-wave-surface') : null;
    this.ctx = this.wall.getContext('2d');
    this.inkCtx = this.ink.getContext('2d');
    this.maskCtx = this.mask.getContext('2d');
    this.surfaceCtx = this.surface?.getContext('2d');
    wall.append(this.wall);
    if (hub) hub.prepend(this.surface);
    this.pulses = [];
    this.trail = [];
    this.paths = null;
    this.moving = false;
    if (!hub) return;
    document.addEventListener('memento:deck-motion', event => {
      this.moving = event.detail.moving;
      this.paths = null;
      this.hoverDirty = true;
    });
    document.addEventListener('memento:slide-active', () => {this.paths = null;});
    document.fonts?.addEventListener('loadingdone', () => {this.paths = null;});
  }
  resize() {
    const f = this.field;
    this.scale = Math.min(f.dpr, Math.max(1,Math.sqrt(3000000/(f.width*f.view))));
    for (const node of [this.wall,this.ink,this.surface].filter(Boolean)) {
      node.width = Math.ceil(f.width*this.scale);
      node.height = Math.ceil(f.view*this.scale);
      node.style.height = f.view+'px';
    }
    const step = Math.max(9,Math.sqrt(f.width*f.view/12000));
    this.mask.width = Math.ceil(f.width/step);
    this.mask.height = Math.ceil(f.view/step);
    this.light = this.maskCtx.createImageData(this.mask.width,this.mask.height);
    this.light.data.fill(255);
    this.inkCtx.setTransform(this.scale,0,0,this.scale,0,0);
    for (let id=0; id<f.count; id++) if (f.base[id]>=0) this.drawLetter(id);
    this.radius = Math.max(24,Math.min(38,Math.min(f.width,f.view)*.05));
    this.paths = null;
    this.pulses.length = this.trail.length = 0;
    this.pointer = null;
    this.wasLit = this.wasTemporal = false;
    this.hoverDirty = true;
  }
  drawLetter(id) {
    const f = this.field, col = id % f.cols, row = Math.floor(id/f.cols);
    const x = col*PITCH, y = row*PITCH;
    if (this.pointer && Math.abs(x-this.pointer.x)<this.radius+PITCH && Math.abs(y-this.pointer.y)<this.radius+PITCH) this.hoverDirty=true;
    this.inkCtx.clearRect(x,y,PITCH,PITCH);
    this.inkCtx.drawImage(f.sprites,f.base[id]*f.slot,TONE.warm*f.slot,f.slot,f.slot,x,y,PITCH,PITCH);
  }
  hover(x,y) {
    if (this.pointer && Math.hypot(x-this.pointer.x,y-this.pointer.y)>5) {
      this.trail.push({...this.pointer,at:this.field.time});
      if (this.trail.length>5) this.trail.shift();
    }
    this.pointer = {x,y};
    this.hoverDirty = true;
  }
  leave() {
    if (this.pointer) this.trail.push({...this.pointer,at:this.field.time});
    this.pointer = null;
  }
  wave(origin, elapsed=0, phases=[range(0,TAU),range(0,TAU)]) {
    const {width:w,view:h,time} = this.field;
    const cols=this.mask.width, rows=this.mask.height, delays=new Float32Array(cols*rows);
    const [p,q]=phases, small=Math.min(w,h), diag=Math.hypot(w,h);
    const x0=origin?.x ?? w/2, y0=origin?.y ?? h/2;
    const angle=Math.random()<.5 ? range(-.46,.46) : Math.PI+range(-.46,.46);
    const ux=Math.cos(angle), uy=Math.sin(angle), scale=Math.max(130,small*.54);
    const duration=origin ? Math.max(2.65,Math.min(4.05,diag/465)) : range(4.0,5.6);
    let far=0, near=Infinity;
    for (let row=0;row<rows;row++) for (let col=0;col<cols;col++) {
      const dx=(col+.5)*w/cols-x0, dy=(row+.5)*h/rows-y0;
      let distance;
      if (origin) {
        const d=Math.hypot(dx,dy), a=Math.atan2(dy,dx);
        const lobes=.135*Math.sin(3*a+p)+.087*Math.sin(5*a-q)+.08*Math.sin(2*a+q);
        const warp=1+smooth(d/(small*.34))*lobes+.052*Math.sin(dx/scale*2+dy/scale-q);
        distance=d*warp;
      } else {
        const along=dx*ux+dy*uy, side=-dx*uy+dy*ux;
        distance=along+scale*(.48*Math.sin(side/scale*2.9+p)+.14*Math.sin(side/scale*5.7-q));
      }
      delays[row*cols+col]=distance;
      near=Math.min(near,distance);far=Math.max(far,distance);
    }
    const start=origin ? 0 : near;
    for (let i=0;i<delays.length;i++) {
      const t=clamp((delays[i]-start)/Math.max(1,far-start));
      delays[i]=duration*(origin ? t**1.18 : t);
    }
    if (this.pulses.length>=4) this.pulses.shift();
    const tail=origin ? 2.45 : 1.55, rise=origin ? .28 : .49;
    this.pulses.push({at:time-elapsed,delays,rise,tail,duration,peak:origin ? .98 : .51});
  }
  windows() {
    if (this.paths && !this.moving) return this.paths;
    this.paths=[];
    for (const card of document.querySelectorAll('.home-card[data-slide-visible]')) {
      const face=faceOf(card), hull=projectedOutline(card,face);
      if (!hull.length) continue;
      const path=new Path2D();
      hull.forEach((v,i)=>i ? path.lineTo(v.x,v.y) : path.moveTo(v.x,v.y));
      path.closePath();
      const cutouts=[];
      if (card.dataset.active==='true') {
        for (const letter of card.querySelectorAll('[data-ink-letter]')) {
          const r=letter.getBoundingClientRect();
          cutouts.push([r.x-2,r.y-2,r.width+4,r.height+4]);
        }
      }
      const box=face.getBoundingClientRect();
      this.paths.push({path,box,cutouts,alpha:card.dataset.active==='true' ? .20 : .12});
    }
    return this.paths;
  }
  get active() { return !!(this.pointer || this.trail.length || this.pulses.length); }
  paint() {
    const {time,width:w,view:h} = this.field;
    this.pulses=this.pulses.filter(p=>time-p.at<=p.duration+p.rise+p.tail);
    this.trail=this.trail.filter(t=>time-t.at<.34);
    const temporal=!!(this.pulses.length || this.trail.length);
    if (!this.active && !this.wasLit) return;
    if (this.pointer && !temporal && !this.wasTemporal && !this.hoverDirty && !this.moving) return;
    this.wasTemporal=temporal;
    this.hoverDirty=false;
    const ctx=this.ctx, s=this.scale, fg=this.surfaceCtx;
    ctx.setTransform(s,0,0,s,0,0);
    ctx.clearRect(0,0,w,h);
    fg?.setTransform(s,0,0,s,0,0);
    fg?.clearRect(0,0,w,h);
    this.wasLit=this.active;
    if (!this.active) return;
    let left=w, top=h, right=0, bottom=0;
    if (this.pulses.length) {
      const data=this.light.data, cols=this.mask.width, rows=this.mask.height, count=cols*rows;
      let firstCol=cols, lastCol=-1, firstRow=rows, lastRow=-1;
      for (let i=0;i<count;i++) {
        let alpha=0;
        for (const p of this.pulses) {
          const age=time-p.at-p.delays[i];
          if (age<=0 || age>=p.rise+p.tail) continue;
          const weight=age<p.rise ? smooth(age/p.rise) : (1-smooth((age-p.rise)/p.tail))**2;
          alpha+=(1-alpha)*weight*p.peak;
        }
        const value=Math.round(255*alpha);
        data[i*4+3]=value;
        if (value) {
          const col=i%cols, row=Math.floor(i/cols);
          firstCol=Math.min(firstCol,col);lastCol=Math.max(lastCol,col);
          firstRow=Math.min(firstRow,row);lastRow=Math.max(lastRow,row);
        }
      }
      if (lastRow>=0) {
        this.maskCtx.putImageData(this.light,0,0);
        // Keep one sample of bleed for bilinear interpolation at the front.
        firstCol=Math.max(0,firstCol-1);lastCol=Math.min(cols,lastCol+2);
        firstRow=Math.max(0,firstRow-1);lastRow=Math.min(rows,lastRow+2);
        left=firstCol*w/cols;right=lastCol*w/cols;top=firstRow*h/rows;bottom=lastRow*h/rows;
        ctx.drawImage(this.mask,firstCol,firstRow,lastCol-firstCol,lastRow-firstRow,left,top,right-left,bottom-top);
      }
    }
    const dab=(x,y,r,power)=>{
      const g=ctx.createRadialGradient(x,y,0,x,y,r);
      g.addColorStop(0,'rgba(255,255,255,'+power+')');
      g.addColorStop(.55,'rgba(255,255,255,'+(power*.88)+')');
      g.addColorStop(1,'rgba(255,255,255,0)');
      ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r);
      left=Math.min(left,x-r);right=Math.max(right,x+r);
      top=Math.min(top,y-r);bottom=Math.max(bottom,y+r);
    };
    for (const t of this.trail) dab(t.x,t.y,this.radius*.86,.47*(1-smooth((time-t.at)/.34)));
    if (this.pointer) dab(this.pointer.x,this.pointer.y,this.radius,1);
    left=Math.max(0,Math.floor(left));right=Math.min(w,Math.ceil(right));
    top=Math.max(0,Math.floor(top));bottom=Math.min(h,Math.ceil(bottom));
    const width=right-left,height=bottom-top;
    if (width<=0 || height<=0) return;
    ctx.globalCompositeOperation='source-in';
    ctx.drawImage(this.ink,left*s,top*s,width*s,height*s,left,top,width,height);
    ctx.globalCompositeOperation='source-over';
    if (!fg) return;
    for (const {path,box,cutouts,alpha} of this.windows()) {
      const x=Math.max(left,box.left), y=Math.max(top,box.top);
      const sw=Math.min(right,box.right)-x, sh=Math.min(bottom,box.bottom)-y;
      if (sw<=0 || sh<=0) continue;
      fg.save();fg.clip(path);fg.globalAlpha=alpha;
      fg.drawImage(this.wall,x*s,y*s,sw*s,sh*s,x,y,sw,sh);
      for (const rect of cutouts) fg.clearRect(...rect);
      fg.restore();
    }
  }
}
