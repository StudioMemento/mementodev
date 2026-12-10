import { acceptsLight, available, boxDistance, faceOf, MOVING, outlinePoints, slideOf } from './surface-targets.mjs';

const SVG = 'http://www.w3.org/2000/svg';
const HALO = [[3,.07],[1.8,.16]];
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
  const onSlide = !!card.closest('[data-mm-slider]');
  const home = card.classList.contains('home-card');
  const id = 'mm-edge-' + ++sequence;
  const root = svg('svg', {class:'mm-edge','aria-hidden':'true',focusable:'false',preserveAspectRatio:'none'});
  const defs = svg('defs'), shape = svg('path',{id});
  const radial = svg('radialGradient',{id:id+'-spot',gradientUnits:'userSpaceOnUse'});
  for (const [offset,color,opacity] of [[0,'#ffcf91',1],[.24,'#ffac5e',.96],[.62,'#ff911f',.58],[1,'#ff8619',0]]) {
    radial.append(svg('stop',{offset,'stop-color':color,'stop-opacity':opacity}));
  }
  const gradient = band ? svg('linearGradient',{id:id+'-band',gradientUnits:'userSpaceOnUse',x1:0,x2:0}) : radial;
  const flashGradient = svg('radialGradient',{id:id+'-flash',href:'#'+id+'-spot',gradientUnits:'userSpaceOnUse'});
  defs.append(shape,radial,flashGradient);
  const base = svg('g',{class:'mm-edge-base',stroke:'url(#'+gradient.id+')'});
  const stroke = (width,opacity) => svg('use',{href:'#'+id,fill:'none','stroke-linejoin':home?'miter':'round','stroke-width':width,opacity});
  let exterior = null;
  if (band) {
    for (const [offset,opacity] of [[0,0],[.16,.12],[.35,.63],[.5,1],[.65,.63],[.84,.12],[1,0]]) {
      gradient.append(svg('stop',{offset,'stop-color':'#ffae61','stop-opacity':opacity}));
    }
    defs.append(gradient);
    if (home) base.append(stroke(4,.13));
    base.append(stroke(home ? 2 : 1.4,1));
  } else {
    const clip = svg('clipPath',{id:id+'-outside',clipPathUnits:'userSpaceOnUse'});
    exterior = svg('path',{'clip-rule':'evenodd'});
    clip.append(exterior);defs.append(clip);
    const glow = svg('g',{'clip-path':'url(#'+clip.id+')'});
    for (const [width,opacity] of (home ? [[5,.08],[3,.22]] : onSlide ? [] : HALO)) glow.append(stroke(width,opacity));
    base.append(glow,stroke(home ? 2 : onSlide ? 1 : 1.35,home ? .94 : onSlide ? .62 : 1));
  }
  const pulse = svg('g',{opacity:0,stroke:'url(#'+flashGradient.id+')'});
  if (!band && !onSlide) pulse.append(stroke(6,.14));
  pulse.append(stroke(onSlide ? 1 : band ? 1.8 : 2.15,onSlide ? .55 : .9));
  root.append(defs,base,pulse);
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
  return {card,face,root,base,band,holder,shape,exterior,gradient,flashGradient,pulse,animation:null,lastPulse:0,until:0,key:'',timer:0};
}

function align(edge, box) {
  const {face,holder,root} = edge;
  if (holder) {
    const parent = holder.offsetParent;
    if (!parent) return false;
    const origin = parent.getBoundingClientRect();
    const x = box.left-origin.left-parent.clientLeft+parent.scrollLeft;
    const y = box.top-origin.top-parent.clientTop+parent.scrollTop;
    holder.style.transform = 'translate('+x+'px,'+y+'px)';
    holder.style.width = box.width+'px';
    holder.style.height = box.height+'px';
  }
  const width = holder ? box.width : face.offsetWidth, height = holder ? box.height : face.offsetHeight;
  if (!width || !height) return false;
  const clip = getComputedStyle(face).clipPath, key = [width,height,clip].join('/');
  if (key !== edge.key) {
    edge.key = key; edge.width = width; edge.height = height;
    edge.points = outlinePoints(clip,width,height);
    const path = 'M'+edge.points.map(p => p.x+' '+p.y).join(' L')+' Z';
    edge.shape.setAttribute('d',path);
    edge.exterior?.setAttribute('d','M-30 -30 H'+(width+30)+' V'+(height+30)+' H-30 Z '+path);
    root.setAttribute('viewBox','0 0 '+width+' '+height);
    const radius=Math.min(350,Math.max(110,Math.min(width,height)*.84));
    if (!edge.band) edge.gradient.setAttribute('r',radius);
    edge.flashGradient.setAttribute('r',Math.min(radius,190));
  }
  return true;
}

export function edgeLight(cards) {
  const hintRange = document.documentElement.dataset.mementoNative === 'home' ? 64 : 220;
  const live = new Map();
  function drop(edge) {
    clearTimeout(edge.timer);
    edge.animation?.cancel();
    (edge.holder || edge.root).remove();
    live.delete(edge.card);
  }
  function fade(edge) {
    if (edge.timer) return;
    edge.base.style.opacity='0';
    edge.timer=setTimeout(()=>drop(edge),Math.max(165,edge.until-performance.now()+20));
  }
  function getEdge(card,box,band=false) {
    let edge=live.get(card);
    if(edge && edge.band!==band) {drop(edge);edge=null;}
    if(!edge) {edge=makeEdge(card,band);live.set(card,edge);}
    clearTimeout(edge.timer);edge.timer=0;
    if(align(edge,box))return edge;
    drop(edge);
  }
  function aimAt(edge,box,point,gradient) {
    const aim=nearest(edge.points,(point.x-box.left)*edge.width/box.width,(point.y-box.top)*edge.height/box.height);
    gradient.setAttribute('cx',aim.x.toFixed(2));gradient.setAttribute('cy',aim.y.toFixed(2));
    return aim.gap;
  }
  function paint(card,point,box,strength) {
    const edge=getEdge(card,box);
    if(!edge)return;
    const gap=aimAt(edge,box,point,edge.gradient);
    edge.base.style.opacity=(strength*Math.max(.30,1-gap/390)).toFixed(3);
  }
  function finishTargets(next) {
    for (const [card,edge] of live) {
      if (!card.isConnected || !available(card)) drop(edge);
      else if (!next.has(card)) fade(edge);
    }
  }
  function band(matches) {
    const next=new Set();
    for (const {card,box,y,strength} of matches) {
      const edge=getEdge(card,box,true);
      if (!edge) continue;
      const center=(y-box.top)*edge.height/box.height;
      const radius=Math.max(84,Math.min(210,edge.height*.74));
      edge.gradient.setAttribute('y1',(center-radius).toFixed(2));
      edge.gradient.setAttribute('y2',(center+radius).toFixed(2));
      edge.base.style.opacity=strength.toFixed(3);
      next.add(card);
    }
    finishTargets(next);
  }
  function target(point, {primary=null,scope=null,hints=true} = {}) {
    const next = new Set();
    if (point) {
      const choices = [];
      for (const card of primary && !hints ? [primary] : cards) {
        if (card !== primary && !hints || !acceptsLight(card) || (scope && !scope.contains(card))) continue;
        if (card !== primary && card.style.visibility === 'hidden') continue;
        const face = faceOf(card), box = face.getBoundingClientRect();
        if (!box.width || !box.height || box.bottom <= 0 || box.right <= 0 || box.top >= innerHeight || box.left >= innerWidth) continue;
        const distance = boxDistance(box,point);
        if (card !== primary && distance >= hintRange) continue;
        if (getComputedStyle(face).visibility === 'hidden') continue;
        choices.push({card,box,distance});
      }
      choices.sort((a,b) => Number(b.card===primary)-Number(a.card===primary) || a.distance-b.distance);
      for (const {card,box,distance} of choices.slice(0,3)) {
        next.add(card);
        paint(card,point,box,card === primary ? 1 : .32*(1-distance/hintRange)**2);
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
    if(!card || card.closest(MOVING) || !available(card))return;
    const box=faceOf(card).getBoundingClientRect();
    if(!box.width || !box.height)return;
    const edge=getEdge(card,box,band);
    if(!edge)return;
    aimAt(edge,box,point,edge.flashGradient);
    pulse(edge,strength,340);
    edge.lastPulse=performance.now();
  }
  function accent(card) {
    const edge=live.get(card);
    if(edge?.band) pulse(edge,.26,260,edge.gradient);
  }
  function feed(card,strength) {
    const edge=live.get(card);
    if(!edge || edge.timer || strength<=.05)return;
    const now=performance.now();
    if(now<edge.until || now-edge.lastPulse<180)return;
    edge.lastPulse=now;
    pulse(edge,Math.min(edge.band ? .22 : .34,strength),220,edge.gradient);
  }
  function stopMotion(deck) {for (const [card,edge] of live) if(deck.contains(card)) drop(edge);}
  function clear() {for (const edge of live.values()) drop(edge);}
  return {target,band,accent,flash,feed,stopMotion,clear};
}

