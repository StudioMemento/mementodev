import {mountSeta} from './seta-scene.mjs';
import {labels, slugs} from './seta-forms.mjs';

const hub = document.querySelector('#hub');
const stage = document.querySelector('#seta-stage');
const open = document.querySelector('#open-section');
const heading = open.querySelector('h2');
const status = document.querySelector('#home-status');
const dock = document.querySelector('.mm-dock');
const links = slugs.map(id => dock.querySelector('[data-page="'+id+'"]'));
const langs = [...document.querySelectorAll('[data-lang-switch]')];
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
  heading.textContent=labels[en][i];
  if(announce)status.textContent=action;
  const hash='#'+slugs[i];
  if((announce||location.hash) && location.hash!==hash) {
    try{history.replaceState(history.state,'',hash)}catch{}
  }
  for(const a of langs)a.hash=location.hash;
}
sync(active,false);
const scene=mountSeta(stage,{
  guide:open,initial:active,lang:root.lang,
  onSettle:sync,
  onDraw(frame){
    // Multi-section shortcuts interpolate the two chosen profiles directly.
    mark(frame.f<.5?frame.a:frame.b);
    const apex=frame.apex.toFixed(2)+'px';
    if(hub.style.getPropertyValue('--apex')!==apex)hub.style.setProperty('--apex',apex);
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
const arrows=[...hub.querySelectorAll('[data-step]')];
// Accept a drag that starts on a chevron. Ignore its synthetic click on
// release, while a normal tap or keyboard press still moves one section.
for(const control of arrows)control.addEventListener('click',e=>{
  if(e.detail&&locked){e.preventDefault();locked=false;return}
  cancelReel();burst=null;cancelDrag();advance(Number(control.dataset.step));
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
  if(e.ctrlKey||e.altKey||e.metaKey||e.shiftKey||drag||abs(e.deltaY)<abs(e.deltaX) ||
     (window.visualViewport?.scale||1)>1.01)return;
  const dy=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?hub.clientHeight:1);
  if(!dy)return;
  if(e.cancelable)e.preventDefault();
  cancelReel();
  const now=performance.now(),dir=sign(dy),amount=abs(dy);
  const gap=burst?now-burst.time:Infinity;
  const tail=burst?.fired && dir===burst.dir && amount<=burst.last && gap<520 && amount<18;
  const newRun=burst?.fired && burst.tail && dir===burst.dir && gap>45 &&
      amount>Math.max(14,burst.last*2.15);
  if(!burst||(!tail&&gap>194)||newRun || dir!==burst.dir && amount>=5){
    burst={time:now,dir,total:0,fired:false,last:0,peak:0,tail:false};
  }
  if(dir!==burst.dir)return;
  burst.time=now;burst.last=amount;burst.peak=Math.max(burst.peak,amount);
  if(burst.fired){
    if(amount<burst.peak*.38)burst.tail=true;
    return;
  }
  burst.total+=amount;
  if(burst.total>=16){
    burst.fired=true;
    advance(dir);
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
  if(e.button||drag)return;
  cancelReel();burst=null;locked=false;
  if(scene.jumping || (window.visualViewport?.scale||1)>1.01){locked=true;return}
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,t:performance.now(),moving:false};
},{passive:true});
hub.addEventListener('pointermove',e=>{
  if(!drag){
    if(e.pointerType!=='touch'&&e.isPrimary)scene.setPointer(2*e.clientX/hub.clientWidth-1,2*e.clientY/hub.clientHeight-1);
    return;
  }
  if(e.pointerId!==drag.id)return;
  const dy=drag.y-e.clientY,dx=drag.x-e.clientX;
  if(!drag.moving){
    if(Math.hypot(dx,dy)>7)locked=true;
    if(!locked||scene.jumping)return;
    drag.axis=abs(dx)>abs(dy)?'x':'y';
    drag.base=scene.position;drag.start=Math.round(drag.base);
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
  const dy=old.y-e.clientY,dx=old.x-e.clientX;
  if(abs(dx)>8||abs(dy)>8)locked=true;
  if(old.axis==='x'){scene.releaseTwist();return}
  const vertical=abs(dy)>abs(dx)*.92;
  const flick=abs(dy)>18 && performance.now()-old.t<290;
  const valid=vertical && (abs(dy)>Math.min(62,hub.clientHeight*.11)||flick);
  if(!old.moving){if(valid)advance(sign(dy));return}
  const dest=old.start+(valid?sign(dy):0);
  scene.settle(dest,Math.min(1050,Math.max(225,(valid?882:530)*Math.pow(abs(dest-scene.position),.82))));
}
window.addEventListener('pointerup',up);
window.addEventListener('pointercancel',e=>{if(e.pointerId===drag?.id)cancelDrag()});
hub.addEventListener('lostpointercapture',e=>{if(e.target===hub&&e.pointerId===drag?.id)cancelDrag()});
hub.addEventListener('pointerleave',()=>{if(!drag)scene.clearPointer()});
window.addEventListener('blur',()=>{cancelDrag();scene.clearPointer();burst=null});
// Only a plain activation of the centre dives into the glass. Read the
// resolved destination before the dive, in the current site's language.
let returnTimer;
function resurface(){
  clearTimeout(returnTimer);
  hub.classList.remove('is-entering');
  scene.surface();
}
open.addEventListener('click',e=>{
  cancelReel();
  if((e.detail&&locked)||scene.moving||hub.classList.contains('is-entering')){
    e.preventDefault();locked=false;return;
  }
  if(e.defaultPrevented||e.button||e.ctrlKey||e.metaKey||e.altKey||e.shiftKey)return;
  e.preventDefault();
  const href=open.href;
  hub.classList.add('is-entering');
  scene.plungeInto(()=>{
    location.href=href;
    returnTimer=setTimeout(resurface,1800);
  });
});

// Keep native IT/EN links and modifier keys on every dock item.
dock.addEventListener('click',cancelReel);
root.querySelector('.mm-brand').addEventListener('click',e=>{
  if(e.button||e.ctrlKey||e.metaKey||e.altKey||e.shiftKey)return;
  e.preventDefault();cancelReel();select(0);
});
window.addEventListener('keydown',e=>{
  if((e.key===' '||e.key==='Enter')&&e.target.closest?.('[data-step]'))return;
  if(e.defaultPrevented||e.metaKey||e.ctrlKey||e.altKey||e.repeat||drag)return;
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
window.addEventListener('pagehide',e=>{clearTimeout(returnTimer);cancelReel();if(!e.persisted)scene.destroy()});
window.addEventListener('pageshow',e=>{if(e.persisted){resurface();scene.clearPointer();sync(scene.active,false)}});

// The single-file edition can switch language without fetching a second page.
if(root.hasAttribute('data-seta-preview')){
  const title=hub.querySelector('h1'),italian=title.textContent;
  for(const a of langs)a.addEventListener('click',e=>{
    e.preventDefault();
    const en=a.dataset.langSwitch==='en'?1:0;
    root.lang=en?'en':'it';
    title.textContent=en?'Memento Design Studio in Maniago, Italy: visual identities, websites and 3D experiences':italian;
    root.querySelector('.mm-brand').setAttribute('aria-label',en?'Memento — back to home':'Memento — torna alla home');
    dock.setAttribute('aria-label',en?'Main navigation':'Navigazione principale');
    hub.setAttribute('aria-label',en?'Explore Memento':'Esplora Memento');
    a.parentElement.setAttribute('aria-label',en?'Language':'Lingua');
    for(const entry of langs){
      if(entry===a)entry.setAttribute('aria-current','true');
      else entry.removeAttribute('aria-current');
    }
    links[1].setAttribute('aria-label',en?'Services':'Servizi');
    links.forEach((link,j)=>{
      link.href=new URL((en?'/en/':'/')+slugs[j]+'/',link.href).href;
    });
    arrows[0].setAttribute('aria-label',en?'Previous section':'Sezione precedente');
    arrows[1].setAttribute('aria-label',en?'Next section':'Sezione successiva');
    scene.setLanguage(root.lang);
    sync(active,false);
  });
  if(/^en(?:-|$)/i.test(new URLSearchParams(location.search).get('lang')||'')){
    langs.find(a=>a.dataset.langSwitch==='en')?.click();
  }
}
