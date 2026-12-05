import { acceptsLight, available, boxDistance, faceOf, MOVING, outlinePoints, projectedOutline, slideOf } from './surface-targets.mjs';

const SVG = 'http://www.w3.org/2000/svg';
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
  const home = card.classList.contains('home-card');
  const id = 'mm-edge-' + ++sequence;
  const root = svg('svg', {class:'mm-edge','aria-hidden':'true',focusable:'false',preserveAspectRatio:'none'});
  const defs = svg('defs'), shape = svg('path',{id});
  const radial = svg('radialGradient',{id:id+'-spot',gradientUnits:'userSpaceOnUse'});
  const stops=home ? [[0,'#fff0d8',1],[.12,'#ffc397',1],[.26,'#ff9463',.95],[.42,'#ff7950',.38],[.54,'#ff9b69',.55],[.76,'#ff7950',.17],[1,'#ff7950',0]]
    : [[0,'#ffcc9f',1],[.22,'#ffae79',.94],[.56,'#ff8b5a',.54],[.82,'#ff7950',.15],[1,'#ff7950',0]];
  for (const [offset,color,opacity] of stops) {
    radial.append(svg('stop',{offset,'stop-color':color,'stop-opacity':opacity}));
  }
  const gradient = band ? svg('linearGradient',{id:id+'-band',gradientUnits:'userSpaceOnUse',x1:0,x2:0}) : radial;
  const flashGradient = svg('radialGradient',{id:id+'-flash',href:'#'+id+'-spot',gradientUnits:'userSpaceOnUse'});
  defs.append(shape,radial,flashGradient);
  const base = svg('g',{class:'mm-edge-base',stroke:'url(#'+gradient.id+')'});
  const stroke = (width,opacity) => svg('use',{href:'#'+id,fill:'none','stroke-linejoin':home?'miter':'round','stroke-width':width,opacity});
  if (band) {
    for (const [offset,opacity] of [[0,0],[.18,.13],[.38,.75],[.5,1],[.62,.75],[.82,.13],[1,0]]) {
      gradient.append(svg('stop',{offset,'stop-color':'#ffaf86','stop-opacity':opacity}));
    }
    defs.append(gradient);
  }

  const clip = svg('clipPath',{id:id+'-outside',clipPathUnits:'userSpaceOnUse'});
  const exterior = svg('path',{'clip-rule':'evenodd'});
  clip.append(exterior);
  const blur = svg('filter',{id:id+'-diffusion',filterUnits:'userSpaceOnUse','color-interpolation-filters':'sRGB'});
  blur.append(svg('feGaussianBlur',{stdDeviation:home ? 3.6 : 2.5}));
  defs.append(clip,blur);

  // Clip after convolution, so the lit bevel spills only onto the surrounding ground.
  const clipped = svg('g',{'clip-path':'url(#'+clip.id+')'});
  const halo = stroke(home ? 9 : 4,home ? .95 : .74);
  halo.setAttribute('filter','url(#'+blur.id+')');
  base.append(halo,stroke(home ? 2.8 : 1.65,.96));
  let echo=null;
  if (home && !band) {
    echo=svg('radialGradient',{id:id+'-glint',href:'#'+id+'-spot',gradientUnits:'userSpaceOnUse'});
    defs.append(echo);
    const glint=stroke(3.2,.92);
    glint.setAttribute('stroke','url(#'+echo.id+')');
    base.append(glint);
  }
  const pulse = svg('g',{opacity:0,stroke:'url(#'+flashGradient.id+')'});
  pulse.append(stroke(2.2,.78));
  clipped.append(base,pulse);
  root.append(defs,clipped);
  const face=faceOf(card);
  let holder = null;
  if (slideOf(card) === card || (face!==card && getComputedStyle(card).clipPath==='none')) {
    (home ? card.querySelector('.home-edging') || card : card).append(root);
  } else {
    holder = document.createElement('span');
    holder.className = 'mm-static-edge';
    holder.setAttribute('aria-hidden','true');
    holder.append(root);
    card.parentElement.append(holder);
  }
  return {card,face,root,base,band,holder,shape,exterior,blur,gradient,echo,flashGradient,pulse,animation:null,lastPulse:0,until:0,key:'',timer:0};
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
    const pad = 18;
    for (const [key,value] of Object.entries({x:-pad,y:-pad,width:width+2*pad,height:height+2*pad})) {
      edge.blur.setAttribute(key,value);
    }
    root.setAttribute('viewBox','0 0 '+width+' '+height);
    const radius=Math.min(350,Math.max(110,Math.min(width,height)*.84));
    if (!edge.band) edge.gradient.setAttribute('r',edge.echo ? Math.max(69,Math.min(169,height*.42)) : radius);
    edge.echo?.setAttribute('r',Math.max(14,Math.min(34,height*.10)));
    edge.flashGradient.setAttribute('r',Math.min(radius,190));
  }
  return true;
}

export function edgeLight(cards) {
  const home = document.documentElement.dataset.mementoNative === 'home';
  const hintRange = 220;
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
  function homeTarget(point, next) {
    const reach=Math.max(24,Math.min(42,innerHeight*.05));
    for (const card of cards) {
      if (!card.hasAttribute('data-slide-visible')) continue;
      const face=faceOf(card), box=face.getBoundingClientRect();
      if (boxDistance(box,point)>reach) continue;
      const hull=projectedOutline(card,face);
      let nearest=null;
      for (let i=0;i<hull.length;i++) {
        const a=hull[i], b=hull[(i+1)%hull.length], dx=b.x-a.x, dy=b.y-a.y;
        const t=Math.max(0,Math.min(1,((point.x-a.x)*dx+(point.y-a.y)*dy)/(dx*dx+dy*dy || 1)));
        const gap=Math.hypot(point.x-a.x-t*dx,point.y-a.y-t*dy);
        if (gap>=reach || (nearest && nearest.gap<=gap)) continue;
        const u=(t/b.w)/((1-t)/a.w+t/b.w), length=Math.hypot(b.lx-a.lx,b.ly-a.ly) || 1;
        nearest={x:a.lx+(b.lx-a.lx)*u,y:a.ly+(b.ly-a.ly)*u,gap,
          tx:(b.lx-a.lx)/length,ty:(b.ly-a.ly)/length,along:u*length,length};
      }
      if (!nearest) continue;
      const edge=getEdge(card,box);
      if (!edge) continue;
      const {x,y,gap,tx,ty,along,length}=nearest, t=1-gap/reach;
      edge.gradient.setAttribute('cx',x);edge.gradient.setAttribute('cy',y);
      const offset=Math.min(length,Math.max(0,along+47+11*Math.sin(along/37)))-along;
      edge.echo.setAttribute('cx',x+tx*offset);edge.echo.setAttribute('cy',y+ty*offset);
      edge.base.style.opacity=(t*t*(3-2*t)).toFixed(3);
      next.add(card);
    }
  }
  function target(point, {primary=null,scope=null,hints=true} = {}) {
    const next = new Set();
    if (point && home) {homeTarget(point,next);}
    else if (point) {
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

