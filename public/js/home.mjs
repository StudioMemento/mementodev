import {photoURL,levelUpCover} from './campaign-images.mjs';
import {mountSeta} from './seta-scene.mjs';
import {labels, slugs} from './seta-forms.mjs';

const hub = document.querySelector('#hub');
const stage = document.querySelector('#seta-stage');
const open = document.querySelector('#open-section');
const heading = open.querySelector('h2');
const status = document.querySelector('#home-status');
const dock = document.querySelector('.mm-dock');
const links = slugs.map(id => dock.querySelector('[data-page="'+id+'"]'));
const arrow = hub.querySelector('[data-step]');
const root = document.documentElement;
const wrap = n => (n%5+5)%5;
const sign = Math.sign, abs = Math.abs;
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const hashIndex = () => {
  const key = location.hash.slice(1).toLowerCase();
  return Math.max(0,slugs.indexOf(({memento:'studio',projects:'portfolio',servizi:'services'})[key]||key));
};
let active = hashIndex(), marked=-1, drag=null, locked=false, burst=null, reel=0;
function mark(i) {
  if(i===marked)return;
  marked=i;
  links.forEach((link,j)=>{
    if(i===j)link.setAttribute('aria-current','location');
    else link.removeAttribute('aria-current');
  });
}
function motion(moving) {
  if(hub.classList.contains('is-moving')===moving)return;
  hub.classList.toggle('is-moving',moving);
  hub.dispatchEvent(new CustomEvent('memento:deck-motion',{bubbles:true,detail:{moving}}));
}
function sync(i, announce=true) {
  const en=root.lang==='en'?1:0;
  active=i;
  mark(i);
  open.href=links[i].href;
  const name=links[i].getAttribute('aria-label');
  const action=(en?'Open ':'Apri ')+name;
  open.setAttribute('aria-label',action);
  heading.textContent=labels[i];
  if(announce)status.textContent=action;
  const hash='#'+slugs[i];
  if((announce||location.hash) && location.hash!==hash) {
    try{history.replaceState(history.state,'',hash)}catch{}
  }
}
sync(active,false);
const scene=mountSeta(stage,{
  dock, header:document.querySelector('.mm-header'), initial:active,
  onLayout({centerY, cap, half, arrowY, arrowWidth, hitHeight}){
    // CSS hit areas and WebGL read the same coordinates, including safe insets.
    for(const [key,value] of Object.entries({
      'word-center':centerY,'word-cap':cap,'cube-box':2.27*half,
      'arrow-center':arrowY,'arrow-width':arrowWidth,'arrow-hit':hitHeight
    }))hub.style.setProperty('--'+key,value+'px');
  },
  onSettle:sync,
  onDraw(frame){
    // Multi-section shortcuts interpolate the two chosen profiles directly.
    if(!hub.classList.contains("is-entering"))mark(frame.f<.5?frame.a:frame.b);
    const width=Math.ceil(frame.wordWidth)+'px';
    if(open.style.width!==width)open.style.width=width;
    // Track the actual glass rather than making the entire upper band a link.
    if(!frame.collapse && !hub.classList.contains("is-entering")){
      const {left,right,high,low}=frame.bounds;
      const side=frame.half*2.27;
      const dx=frame.cx+(left+right)*frame.size*.5-frame.textX;
      const sx=(right-left)*frame.size/side,sy=(high-low)*frame.size/side;
      const hit='translateX(calc(-50% + '+Math.round(dx)+'px)) scale('+sx.toFixed(3)+','+sy.toFixed(3)+')';
      if(open.style.getPropertyValue('--cube-hit')!==hit)open.style.setProperty('--cube-hit',hit);
    }
    motion(scene.moving||!!drag?.moving);
  }
});
function select(index) {
  const next=wrap(index);
  if(!scene.moving && next===active && scene.position===Math.round(scene.position))return;
  scene.goTo(next);
}
function advance(dir) {
  if(dir>0)scene.next();
  else scene.previous();
}
// Accept a drag that starts on a chevron. Ignore its synthetic click on
// release, while a normal tap or keyboard press still moves one section.
arrow.addEventListener('click',e=>{
  if(e.detail&&locked){e.preventDefault();locked=false;return}
  cancelReel();burst=null;cancelDrag();advance(1);
});
function cancelReel(){clearInterval(reel);reel=0}
function playOnce(){
  if(reel){cancelReel();return}
  let left=5;
  function tick(){
    if(document.hidden||scene.moving)return;
    advance(1);
    if(!--left)cancelReel();
  }
  reel=setInterval(tick,3400);tick();
}

// A new stroke advances exactly one section. Keep inertial samples attached
// to their stroke; small reversals at the end of a trackpad swipe are ignored.
window.addEventListener('wheel',e=>{
  if(hub.classList.contains('is-entering')||e.ctrlKey||e.altKey||e.metaKey||e.shiftKey||drag||abs(e.deltaY)<abs(e.deltaX) ||
     (window.visualViewport?.scale||1)>1.01)return;
  const dy=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?hub.clientHeight:1);
  if(!dy)return;
  if(e.cancelable)e.preventDefault();
  cancelReel();
  const now=e.timeStamp,amount=abs(dy);
  const gap=burst?now-burst.time:Infinity;
  // Trackpad momentum can reverse sign or arrive late while the GPU is busy.
  // Only a quiet gap followed by a fresh impulse can re-arm the same stroke.
  if(!burst || gap>465 || (gap>195 && (amount>12 || !burst.fired))){
    burst={time:now,total:0,fired:false};
  }
  burst.time=now;
  if(burst.fired)return;
  burst.total+=dy;
  if(abs(burst.total)>=16){
    burst.fired=true;
    if(!scene.moving)advance(sign(burst.total));
  }
},{passive:false});

function cancelDrag(){
  if(!drag)return;
  const old=drag; drag=null;
  hub.classList.remove('is-dragging');
  if(hub.hasPointerCapture?.(old.id))hub.releasePointerCapture(old.id);
  if(old.axis==="x")scene.releaseTwist();
  else if(old.moving)scene.settle(Math.round(old.base),370);
}
hub.addEventListener('pointerdown',e=>{
  if(!e.isPrimary){cancelDrag();return}
  if(e.button||drag||hub.classList.contains('is-entering'))return;
  cancelReel();burst=null;locked=false;
  if(scene.jumping || (window.visualViewport?.scale||1)>1.01){locked=true;return}
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,t:performance.now(),moving:false,peak:0,dx:0,dy:0};
},{passive:true});
hub.addEventListener('pointermove',e=>{
  if(!drag){
    if(e.pointerType!=='touch'&&e.isPrimary)scene.setPointer(2*e.clientX/hub.clientWidth-1,2*e.clientY/hub.clientHeight-1);
    return;
  }
  if(e.pointerId!==drag.id)return;
  const dy=drag.y-e.clientY,dx=drag.x-e.clientX;
  drag.dx=dx;drag.dy=dy;
  if(abs(dy)>abs(drag.peak)||dy*drag.peak<0)drag.peak=dy;
  if(!drag.moving){
    if(Math.hypot(dx,dy)>7)locked=true;
    if(!locked || scene.jumping || (Math.hypot(dx,dy)<17 && Math.abs(abs(dx)-abs(dy))<4))return;
    drag.axis=abs(dx)>abs(dy)*1.18?'x':'y';
    drag.base=scene.position;drag.start=scene.destination;
    drag.moving=true;locked=true;
    hub.classList.add('is-dragging');
    try{hub.setPointerCapture(e.pointerId)}catch{}
    scene.clearPointer();
  }
  if(drag.axis==='x'){
    // An anchored rotation is independent of vertical section selection.
    scene.setTwist(-dx/Math.max(92,Math.min(hub.clientWidth*.38,hub.clientHeight*.65)));
    return;
  }
  const span=Math.min(465,hub.clientHeight*.49);
  const p=Math.min(drag.start+1,Math.max(drag.start-1,drag.base+dy/span));
  if(!reduce.matches)scene.scrub(p);
},{passive:true});
function up(e){
  if(e.pointerId!==drag?.id)return;
  const old=drag; drag=null;
  hub.classList.remove('is-dragging');
  if(hub.hasPointerCapture?.(old.id))hub.releasePointerCapture(old.id);
  const interrupted=e.type!=='pointerup';
  let dy=interrupted?old.dy:old.y-e.clientY, dx=interrupted?old.dx:old.x-e.clientX;
  if(abs(old.peak)>abs(dy) && abs(old.peak-dy)<22)dy=old.peak;
  if(abs(dx)>8||abs(dy)>8)locked=true;
  if(old.axis==='x'){scene.releaseTwist();return}
  const vertical=old.axis==='y'||abs(dy)>abs(dx)*.92;
  const flick=abs(dy)>18 && performance.now()-old.t<290;
  const valid=vertical && (abs(dy)>Math.min(41,hub.clientHeight*.066)||flick);
  if(!old.moving){if(valid)advance(sign(dy));return}
  const dest=old.start+(valid?sign(dy):0);
  burst={time:e.timeStamp,total:0,fired:true};
  scene.settle(dest,Math.min(1050,Math.max(225,(valid?882:530)*Math.pow(abs(dest-scene.position),.82))));
}
window.addEventListener('pointerup',up);
window.addEventListener('pointercancel',up);
hub.addEventListener('lostpointercapture',e=>{if(e.target===hub)up(e)});
hub.addEventListener('pointerleave',()=>{if(!drag)scene.clearPointer()});
window.addEventListener('blur',()=>{cancelDrag();scene.clearPointer();burst=null});
// Fold the silk alone. The glyph field, logo and rail stay in place.
let returnTimer, nextURL, guard;
function resurface(){
  clearTimeout(returnTimer);
  clearTimeout(guard);
  nextURL=null;
  hub.classList.remove('is-entering');
  scene.surface();
  marked=-1;
  mark(scene.active);
}
// Use the closing wave to request the same image the next page preloads.
// A detached Image is also cached by browsers without document prefetch.
let arrival;
function warmLevelUp(link) {
  const net=navigator.connection;
  if(root.hasAttribute('data-seta-preview')||net?.saveData||/^(slow-)?2g$/.test(net?.effectiveType))return;
  if(link.href!==links[slugs.indexOf('levelup')].href)return;
  const src=photoURL(levelUpCover,matchMedia('(max-width:767px)').matches?'mobile':'desktop');
  if(arrival?.getAttribute('src')===src)return;
  arrival=new Image();
  arrival.fetchPriority='high';
  arrival.decoding='async';
  arrival.src=src;
}
function depart(event, link){
  if(!link||event.defaultPrevented||event.button||event.ctrlKey||event.metaKey||event.altKey||event.shiftKey)return;
  event.preventDefault();
  cancelReel();
  if(link===open&&((event.detail&&locked)||scene.moving)){
    locked=false;return;
  }
  if(hub.classList.contains('is-entering'))return;
  cancelDrag();
  const href=link.href;
  warmLevelUp(link);
  if(reduce.matches||matchMedia('(forced-colors:active)').matches){location.assign(href);return}
  nextURL=href;
  hub.classList.add('is-entering');
  function navigate(){
    if(nextURL!==href)return;
    nextURL=null;
    clearTimeout(guard);
    location.assign(href);
    returnTimer=setTimeout(resurface,6000);
  }
  // An overloaded renderer or a lost context must never trap the link.
  const section=link===open ? active : links.indexOf(link);
  const duration=760;
  guard=setTimeout(navigate,duration+310);
  scene.compress(navigate,duration,section<0?active:section);
}
open.addEventListener('click',e=>depart(e,open));
dock.addEventListener('click',e=>depart(e,e.target.closest('a[href]')));
root.querySelector('.mm-brand').addEventListener('click',e=>{
  if(e.button||e.ctrlKey||e.metaKey||e.altKey||e.shiftKey)return;
  if(hub.classList.contains('is-entering')){e.preventDefault();return}
  e.preventDefault();cancelReel();select(0);
});
window.addEventListener('keydown',e=>{
  if((e.key===' '||e.key==='Enter')&&e.target.closest?.('[data-step]'))return;
  if(e.defaultPrevented||e.metaKey||e.ctrlKey||e.altKey||e.repeat||drag||hub.classList.contains('is-entering'))return;
  const k=e.key;
  if(k.toLowerCase()==='r'){playOnce();return}
  cancelReel();burst=null;
  if(/^[1-5]$/.test(k)){select(+k-1);return}
  if(k==='Enter'&&(e.target===document.body||e.target===hub)){e.preventDefault();open.click();return}
  if(!['ArrowUp','ArrowDown','PageUp','PageDown',' ','Home','End'].includes(k))return;
  e.preventDefault();
  if(k==='Home'||k==='End')select(k==='Home'?0:4);
  else advance(k==='ArrowUp'||k==='PageUp'||k===' '&&e.shiftKey?-1:1);
});
window.addEventListener('hashchange',()=>{cancelReel();cancelDrag();select(hashIndex())});
window.addEventListener('pagehide',e=>{clearTimeout(returnTimer);clearTimeout(guard);cancelReel();if(!e.persisted)scene.destroy()});
window.addEventListener('pageshow',e=>{if(e.persisted){resurface();scene.clearPointer();sync(scene.active,false)}});
