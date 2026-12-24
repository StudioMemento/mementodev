import './ready-electric.mjs';
import { MEDIA } from '../media.mjs';

import { fitInk, fitOnResize } from '../fit-ink.mjs';

// Match the width of the actual letterforms, including the bearings on R and ?.
fitOnResize(document.querySelectorAll('.mm-ready-label'), (label,width) => {
  for (const line of label.children) fitInk(line,width);
});

const still=matchMedia(MEDIA.still);
const cycle=7800;
const clamp=t=>Math.min(1,Math.max(0,t));
const ease=t=>t*t*(3-2*t);

// A sheet of fixed pixels. A slanted light passes over them, so the grid
// stays registered to the photograph. Sample every cell at its own centre.
function mountSweep(card) {
  const canvas=card.querySelector('.mm-ready-sweep');
  const ctx=canvas?.getContext('2d',{alpha:true});
  if (!ctx) return;
  let visible=false, timer=0, frame=0, started=null, last=-1, duration=0;
  let w=0,h=0,step=0,gap=0,tilt=0,tail=0,lead=0;
  const shades=Array.from({length:128},(_,i)=>{
    const t=i/127, core=ease(clamp((t-.35)/.65));
    return 'rgba(255,'+Math.round(143+104*core)+','+Math.round(53+175*core)+','+(t*.91).toFixed(4)+')';
  });
  function resize() {
    if (!visible || still.matches || document.hidden) return;
    const box=canvas.getBoundingClientRect();
    if (!box.width || !box.height) return;
    const dpr=Math.min(devicePixelRatio||1,2,Math.sqrt(1050000/(box.width*box.height)));
    const nextW=Math.max(1,Math.round(box.width*dpr)), nextH=Math.max(1,Math.round(box.height*dpr));
    if (w===nextW && h===nextH) return;
    w=canvas.width=nextW;
    h=canvas.height=nextH;
    step=Math.max(5,Math.round(dpr*Math.max(5,Math.min(12,box.width/105))));
    gap=Math.max(1,Math.round(step*.135));
    tilt=.34;
    tail=Math.max(step*9,w*.41);
    lead=Math.max(step*3,w*.115);
    if (started!==null && last>=0) draw(last);
  }
  function draw(t) {
    ctx.clearRect(0,0,w,h);
    if (!w || !h || t<=0 || t>=1) return;
    // The swept coordinate x + tilt*y covers the full diagonal. Give
    // both ends a completely transparent run-in outside the furthest corner.
    const front=-lead-2*step+(w+tilt*h+tail+lead+4*step)*t;
    const rise=ease(clamp(t/.13)), fade=ease(clamp((1-t)/.22));
    ctx.globalAlpha=rise*fade;
    const x0=front-tail, span=(tail+lead)/(1+tilt*tilt);
    const light=ctx.createLinearGradient(x0,0,x0+span,span*tilt);
    const crest=tail/(tail+lead);
    light.addColorStop(0,'rgba(255,144,50,0)');
    light.addColorStop(crest*.58,'rgba(255,158,76,.035)');
    light.addColorStop(crest*.86,'rgba(255,183,116,.18)');
    light.addColorStop(crest,'rgba(255,232,200,.58)');
    light.addColorStop(crest+(1-crest)*.45,'rgba(255,192,132,.09)');
    light.addColorStop(1,'rgba(255,184,105,0)');
    ctx.fillStyle=light;
    ctx.fillRect(0,0,w,h);
    for(let y=0;y<h;y+=step) {
      const centre=front-(y+step*.5)*tilt;
      const left=Math.max(0,Math.floor((centre-tail)/step)*step);
      const right=Math.min(w,centre+lead+step);
      for(let x=left;x<right;x+=step) {
        const d=x+step*.5-centre;
        const u=d/(d<0 ? tail : lead);
        if (Math.abs(u)>=1) continue;
        const broad=1-ease(Math.abs(u));
        const lobe=d/(d<0 ? tail*.21 : lead*.48);
        const core=Math.exp(-lobe*lobe);
        // A faint fixed variation breaks up the trailing light, with a
        // continuous ivory highlight across the leading tiles.
        const seed=(Math.imul(x+23,73856093)^Math.imul(y+51,19349663))>>>0;
        const gain=.8+.2*((seed>>>8)&255)/255;
        const energy=(.40*broad*broad+.60*core)*(gain+(1-gain)*core);
        const shade=Math.round(127*energy);
        if (!shade) continue;
        ctx.fillStyle=shades[shade];
        ctx.fillRect(x,y,step-gap,step-gap);
        if (shade>38 && step>=8) {
          ctx.fillStyle=shades[Math.round(shade*.44)];
          ctx.fillRect(x,y,step-gap,1);
        }
      }
    }
    ctx.globalAlpha=1;
  }
  function tick(now) {
    frame=0;
    if (started===null) started=now;
    last=clamp((now-started)/duration);
    draw(last);
    if (last<1) frame=requestAnimationFrame(tick);
    else {
      started=null;
      last=-1;
      timer=setTimeout(()=>play(false),cycle-duration);
    }
  }
  function play(hover) {
    if (!visible || still.matches || document.hidden || frame) return;
    clearTimeout(timer);
    duration=hover ? 1580 : 2680;
    frame=requestAnimationFrame(tick);
  }
  function sync() {
    cancelAnimationFrame(frame);clearTimeout(timer);
    frame=0;started=null;last=-1;
    ctx.clearRect(0,0,w,h);
    card.toggleAttribute('data-glowing',visible);
    if (!visible || still.matches || document.hidden) return;
    resize();
    play(false);
  }
  new ResizeObserver(resize).observe(canvas);
  new IntersectionObserver(([entry])=>{
    const show=entry.isIntersecting && (visible || entry.intersectionRatio>=.18);
    if (visible!==show) {visible=show;sync();}
  },{threshold:[0,.18]}).observe(card);
  card.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch') play(true);});
  card.addEventListener('focusin',()=>play(true));
  document.addEventListener('visibilitychange',sync);
  still.addEventListener('change',sync);
}
if(document.documentElement.dataset.mementoNative!=='levelup'||!matchMedia(MEDIA.coarse+', '+MEDIA.phone).matches)
 for (const card of document.querySelectorAll('.mm-ready-section .mm-ready')) mountSweep(card);
