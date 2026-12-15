import { available, boxDistance, faceOf, outlinePoints, slideOf, surfaceGroups } from './surface-targets.mjs';

import { GLOW, rimLevel, shimmer } from './glow-response.mjs';

const SVG = 'http://www.w3.org/2000/svg';
const BLEED = 48;
let sequence = 0;

function svg(tag, attrs = {}) {
  const node = document.createElementNS(SVG, tag);
  for (const [name,value] of Object.entries(attrs)) node.setAttribute(name, value);
  return node;
}

function nearest(points, x, y) {
  let result = {x,y,gap:Infinity};
  for (let i = 0; i < points.length; i++) {
    const a = points[i], b = points[(i+1) % points.length], dx = b.x-a.x, dy = b.y-a.y;
    const t = Math.max(0, Math.min(1, ((x-a.x)*dx+(y-a.y)*dy)/(dx*dx+dy*dy || 1)));
    const px = a.x+t*dx, py = a.y+t*dy, gap = Math.hypot(x-px,y-py);
    if (gap < result.gap) result = {x:px,y:py,gap};
  }
  return result;
}

// On a slide this SVG is a child of the moving card, beside the opaque clipped
// face. The browser projects and composites both as one surface, also in a dialog.
// On a stationary clipped panel a sibling provides room for the outside halo.
function makeEdge(card, band) {
  const id = 'mm-edge-' + ++sequence;
  const vector = svg('svg', {'aria-hidden':'true',focusable:'false',preserveAspectRatio:'none'});
  const root = band ? document.createElement('span') : vector;
  root.classList.add('mm-edge');
  root.setAttribute('aria-hidden','true');
  root.style.setProperty('--edge-bleed', BLEED+'px');
  if (band) root.classList.add('mm-edge-band');
  const defs = svg('defs'), shape = svg('path',{id});
  const radial = svg('radialGradient',{id:id+'-spot',gradientUnits:'userSpaceOnUse'});
  // A curved falloff (hot core, long amber tail) rather than a linear ramp.
  for (const [offset,color,opacity] of [[0,'#fef5ee',1],[.1,'#ffd0b0',.98],[.26,'#ffb98a',.86],[.45,'#ffa05f',.6],[.66,'#ff8210',.3],[.84,'#ff8210',.1],[1,'#ff8210',0]]) {
    radial.append(svg('stop',{offset,'stop-color':color,'stop-opacity':opacity}));
  }
  const gradient = radial;
  const flashGradient = svg('radialGradient',{id:id+'-flash',href:'#'+id+'-spot',gradientUnits:'userSpaceOnUse'});
  defs.append(shape,radial,flashGradient);
  const base = svg('g',{class:'mm-edge-base',stroke:band ? '#ffdbbc' : 'url(#'+gradient.id+')'});
  const stroke = (width,opacity) => svg('use',{href:'#'+id,fill:'none','stroke-linejoin':'round','stroke-width':width,opacity});

  const clip = svg('clipPath',{id:id+'-outside',clipPathUnits:'userSpaceOnUse'});
  const exterior = svg('path',{'clip-rule':'evenodd'});
  clip.append(exterior);
  const blur = svg('filter',{id:id+'-diffusion',filterUnits:'userSpaceOnUse','color-interpolation-filters':'sRGB'});
  blur.append(svg('feGaussianBlur',{stdDeviation:3.4}));
  const bloom = svg('filter',{id:id+'-bloom',filterUnits:'userSpaceOnUse','color-interpolation-filters':'sRGB'});
  bloom.append(svg('feGaussianBlur',{stdDeviation:10}));
  defs.append(clip,blur,bloom);

  // The moving desktop spot uses live filters. Touch light only varies
  // in position and opacity. Rasterise the ambient light once per outline,
  // then move the mask over the stored pixels. Retain the fine vector rim.
  const weight=band ? 1.12 : 2.6;
  let ambient;
  if (band) {
    ambient = document.createElement('canvas');
    ambient.className = 'mm-edge-ambient';
    root.append(ambient,vector);
  } else {
    const clipped = svg('g',{'clip-path':'url(#'+clip.id+')'});
    const halo = stroke(6,.79), wide = stroke(17,.44);
    halo.setAttribute('filter','url(#'+blur.id+')');
    wide.setAttribute('filter','url(#'+bloom.id+')');
    clipped.append(wide,halo);
    base.append(clipped);
  }
  base.append(stroke(weight,.98));
  const pulse = svg('g',{opacity:0,stroke:'url(#'+flashGradient.id+')'});
  pulse.append(stroke(weight,.78));
  vector.append(defs,base,pulse);
  const face=faceOf(card);
  let holder = null;
  if (slideOf(card) === card || (face!==card && getComputedStyle(card).clipPath==='none')) {
    card.append(root);
  } else {
    holder = document.createElement('span');
    holder.className = 'mm-static-edge';
    holder.setAttribute('aria-hidden','true');
    holder.append(root);
    card.parentElement.append(holder);
  }
  return {card,face,root,vector,ambient,base,band,holder,shape,exterior,blur,bloom,gradient,flashGradient,pulse,animation:null,lastPulse:0,until:0,key:'',timer:0,
    // Each rim shimmers on its own phase; reach and curves come from the shared engine.
    seed:Math.random()*1000};
}

// The broad glow can be sampled at one CSS pixel. Its fully opaque
// interior is removed so dark areas on the photo stay untouched.
function paintAmbient(canvas,width,height,path) {
  canvas.width=width+2*BLEED;
  canvas.height=height+2*BLEED;
  const ctx=canvas.getContext('2d');
  if (!ctx) return;
  const shape=new Path2D(path);
  ctx.translate(BLEED,BLEED);
  ctx.fillStyle='#ffb46e';
  for(const [blur,alpha] of [[22,.26],[7,.37]]) {
    ctx.shadowColor='rgba(255,172,99,'+alpha+')';
    ctx.shadowBlur=blur;
    ctx.fill(shape);
  }
  ctx.shadowColor='transparent';
  ctx.globalCompositeOperation='destination-out';
  ctx.fill(shape);
}
function setLevel(edge,value) {
  edge.base.style.opacity=value;
  if(edge.ambient) edge.ambient.style.opacity=value;
}

function align(edge, box) {
  const {face,holder,root} = edge;
  if (holder) {
    const parent = holder.offsetParent;
    if (!parent) return false;
    const origin = parent.getBoundingClientRect();
    // A scaled container (LevelUp's stacked steps) scales the holder too: measure in
    // its own pixels, or the outline is shrunk twice and drifts from the border.
    const sx = parent.offsetWidth ? origin.width / parent.offsetWidth : 1;
    const sy = parent.offsetHeight ? origin.height / parent.offsetHeight : 1;
    const x = (box.left-origin.left)/sx-parent.clientLeft+parent.scrollLeft;
    const y = (box.top-origin.top)/sy-parent.clientTop+parent.scrollTop;
    edge.localWidth = box.width/sx; edge.localHeight = box.height/sy;
    const placement=[x,y,edge.localWidth,edge.localHeight].map(v=>v.toFixed(2)).join('/');
    if(placement===edge.placement && edge.key)return true;
    edge.placement=placement;
    holder.style.transform = 'translate('+x+'px,'+y+'px)';
    holder.style.width = edge.localWidth+'px';
    holder.style.height = edge.localHeight+'px';
  }
  const width = holder ? edge.localWidth : face.offsetWidth, height = holder ? edge.localHeight : face.offsetHeight;
  if (!width || !height) return false;
  const clip = edge.card.hasAttribute('data-home-projected')
    ? getComputedStyle(edge.card).getPropertyValue('--cut-shape').trim()
    : getComputedStyle(face).clipPath;
  const key = [width,height,clip].join('/');
  if (key !== edge.key) {
    edge.key = key; edge.width = width; edge.height = height;
    edge.points = outlinePoints(clip,width,height);
    const path = 'M'+edge.points.map(p => p.x+' '+p.y).join(' L')+' Z';
    edge.shape.setAttribute('d',path);
    edge.exterior?.setAttribute('d','M-80 -80 H'+(width+80)+' V'+(height+80)+' H-80 Z '+path);
    const pad = BLEED;
    for (const [key,value] of Object.entries({x:-pad,y:-pad,width:width+2*pad,height:height+2*pad})) {
      edge.blur.setAttribute(key,value);
      edge.bloom.setAttribute(key,value);
    }
    if(edge.ambient) paintAmbient(edge.ambient,width,height,path);
    edge.vector.setAttribute('viewBox',[-pad,-pad,width+2*pad,height+2*pad].join(' '));
    // The same spot size on every card and every page (not scaled with the card).
    const radius=GLOW.radius*width/Math.max(1,box.width);
    edge.gradient.setAttribute('r',radius);
    if(edge.band) {
      edge.radius=Math.max(125,Math.min(295,height*.82));
      root.style.setProperty('--band-size',2*edge.radius+'px');
      edge.bandKey=null;
    }
    edge.flashGradient.setAttribute('r',Math.min(radius,300));
  }
  return true;
}

export function edgeLight(cards) {
  const hintRange = GLOW.hint;
  const live = new Map();
  function drop(edge) {
    clearTimeout(edge.timer);
    edge.animation?.cancel();
    (edge.holder || edge.root).remove();
    live.delete(edge.card);
  }
  function fade(edge) {
    if (edge.timer) return;
    setLevel(edge,'0');edge.faded=true;
    edge.timer=setTimeout(()=>drop(edge),Math.max(165,edge.until-performance.now()+20));
  }
  function getEdge(card,box,band=false) {
    let edge=live.get(card);
    if(edge && edge.band!==band) {drop(edge);edge=null;}
    if(!edge) {edge=makeEdge(card,band);live.set(card,edge);}
    clearTimeout(edge.timer);edge.timer=0;
    // A scroll only changes the origin. Do not query styles or resize the
    // filter surfaces while their local dimensions are unchanged.
    const cut=card.hasAttribute('data-home-projected') ? '' : edge.face.style.clipPath;
    if(!edge.holder && edge.boxW===box.width && edge.boxH===box.height && edge.cut===cut) return edge;
    edge.cut=cut;
    edge.boxW=box.width;edge.boxH=box.height;
    if(align(edge,box))return edge;
    drop(edge);
  }
  function aimAt(edge,box,point,gradient) {
    const aim=nearest(edge.points,(point.x-box.left)*edge.width/box.width,(point.y-box.top)*edge.height/box.height);
    gradient.setAttribute('cx',aim.x.toFixed(2));gradient.setAttribute('cy',aim.y.toFixed(2));
    return aim.gap;
  }
  function paint(group,point,primary,distance) {
    const {box,slides}=group;
    const now=performance.now()/1000;
    for(const card of slides) {
      // The centre box is stable while folding. At rest use the actual
      // projected wing even if the pointer is still outside its hit target.
      const projected=group.wings?.get(card);
      const target=projected || box;
      if (!target.width || !target.height) continue;
      if (projected && boxDistance(projected,point)>=hintRange) {
        const previous=live.get(card);
        if (previous) fade(previous);
        continue;
      }
      const edge=getEdge(card,box);
      if(!edge)continue;
      const gap=aimAt(edge,target,point,edge.gradient)*target.width/edge.width;
      const inside=primary && (group.card===card || !group.wings);
      const away=projected ? boxDistance(target,point) : distance;
      const level=rimLevel({inside,gap:inside ? gap : away});
      edge.base.style.opacity=Math.min(1,level*shimmer(now,edge.seed)*1.08).toFixed(3);
      edge.faded=false;
    }
  }
  function finishTargets(next) {
    for (const [card,edge] of live) {
      if (!card.isConnected || !available(card)) drop(edge);
      else if (!next.has(card)) fade(edge);
    }
  }
  function band(matches) {
    const next=new Set();
    for (const {slides,box,y,strength} of matches) {
      const level=strength.toFixed(3);
      for(const card of slides) {
        const edge=getEdge(card,box,true);
        if (!edge) continue;
        const center=(y-box.top)*edge.height/box.height;
        const key=(BLEED+center-edge.radius).toFixed(1);
        if(edge.bandKey!==key) {
          edge.bandKey=key;
          edge.root.style.setProperty('--band-y',key+'px');
        }
        if(edge.level!==level || edge.faded) {setLevel(edge,level);edge.level=level;edge.faded=false;}
        next.add(card);
      }
    }
    finishTargets(next);
  }
  function target(point, {primary=null,scope=null,hints=true} = {}) {
    const next = new Set();
    if (point) {
      const choices = [];
      for (const group of surfaceGroups(primary && !hints ? [primary] : cards,scope,primary,true)) {
        const {box,card}=group;
        if (box.bottom<=0 || box.right<=0 || box.top>=innerHeight || box.left>=innerWidth) continue;
        const distance=boxDistance(box,point);
        let closest=distance;
        if(group.slides.length>1 && !group.owner.classList.contains('is-moving')) {
          group.wings=new Map();
          for(const slide of group.slides) {
            if(slide.dataset.active!=='false')continue;
            const projected=faceOf(slide).getBoundingClientRect();
            group.wings.set(slide,projected);
            closest=Math.min(closest,boxDistance(projected,point));
          }
        }
        if (card!==primary && closest>=hintRange) continue;
        if (getComputedStyle(card).visibility==='hidden')continue;
        choices.push({group,distance,closest,primary:card===primary});
      }
      choices.sort((a,b)=>Number(b.primary)-Number(a.primary) || a.closest-b.closest);
      for(const choice of choices.slice(0,3)) {
        for(const slide of choice.group.slides)next.add(slide);
        paint(choice.group,point,choice.primary,choice.distance);
      }
    }
    finishTargets(next);
  }
  function pulse(edge,strength,duration,gradient=edge.flashGradient) {
    edge.pulse.setAttribute('stroke','url(#'+gradient.id+')');
    edge.animation?.cancel();
    edge.until=performance.now()+duration;
    edge.animation=edge.pulse.animate?.([{opacity:.03},{opacity:strength,offset:.16},{opacity:0}],{duration,easing:'ease-out'});
  }
  function flash(card,point,strength=.54,band=false) {
    if(!available(card) || card.matches('.mm-ready-section .mm-ready'))return;
    const box=faceOf(card).getBoundingClientRect();
    if(!box.width || !box.height)return;
    const edge=getEdge(card,box,band);
    if(!edge)return;
    aimAt(edge,box,point,edge.flashGradient);
    pulse(edge,strength,340);
    edge.lastPulse=performance.now();
  }
  function feed(card,strength) {
    const edge=live.get(card);
    if(!edge || edge.band || edge.timer || strength<=.05)return;
    const now=performance.now();
    if(now<edge.until || now-edge.lastPulse<180)return;
    edge.lastPulse=now;
    pulse(edge,Math.min(.34,strength),220,edge.gradient);
  }
  function invalidate() {
    for(const edge of live.values()) {edge.boxW=0;edge.placement=null;}
  }
  function clear() {for (const edge of live.values()) drop(edge);}
  return {target,band,flash,feed,invalidate,clear};
}

