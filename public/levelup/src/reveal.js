import {say as t} from './routes.js'
const clamp=v=>Math.min(1,Math.max(0,v))
const reduce=matchMedia('(prefers-reduced-motion: reduce)')
// Derive a line drawing from the exact published image for the site and identity studies.
// The two photographic studies already have matching pencil drawings.
function linework(img,canvas){
 if(canvas.dataset.ready)return
 const w=canvas.width=img.naturalWidth,h=canvas.height=img.naturalHeight
 const pen=canvas.getContext('2d',{willReadFrequently:true})
 pen.drawImage(img,0,0)
 const pixels=pen.getImageData(0,0,w,h),a=pixels.data
 const L=new Uint8Array(w*h)
 for(let i=0;i<L.length;i++)L[i]=.28*a[4*i]+.6*a[4*i+1]+.12*a[4*i+2]
 for(let i=0;i<L.length;i++){
   const x=i%w,y=Math.floor(i/w),v=L[i]
   const edge=(x>1&&x<w-2&&y>1&&y<h-2)?
    Math.abs(L[i+1]-L[i-1])+Math.abs(L[i+w]-L[i-w])+.6*(Math.abs(L[i+2]-L[i-2])+Math.abs(L[i+w*2]-L[i-w*2])):0
   const c=Math.min(245,.28*v+.85*edge+(v>20&&((x+y)%7===0)?5:0))
   a[4*i]=c;a[4*i+1]=c*1.01;a[4*i+2]=c*1.04
 }
 pen.putImageData(pixels,0,0)
 canvas.dataset.ready='true'
}
export function mountReveal(){
 const box=document.querySelector('.ex-cinema'),art=box.querySelector('.ex-art'),dust=box.querySelector('.ex-dust')
 const glint=box.querySelector('.ex-line'),input=box.querySelector('.ex-handle input'),grip=box.querySelector('.ex-handle')
 const ctx=dust.getContext('2d'),quiet=()=>reduce.matches||navigator.connection?.saveData
 let w=1,h=1,s=1,showing=true,last=0,frame=0,run=0,motion=null,gesture=null
 let pos=.65,dragSpeed=0
 const particles=[]
 function resize(){
  w=art.clientWidth;h=art.clientHeight;s=Math.min(2,window.devicePixelRatio||1)
  dust.width=Math.round(w*s);dust.height=Math.round(h*s)
  ctx?.setTransform(s,0,0,s,0,0)
 }
 new ResizeObserver(resize).observe(art)
 resize()
 function paint(value){
  const n=clamp(value)
  dragSpeed=(n-pos)*w;pos=n
  const x=.945-.51*n
  art.style.setProperty('--reveal',x*100+'%')
  glint.style.left=100*(1-n)+'%'
  const v=Math.round(n*100)
  input.value=String(v)
  const pct=t(v+'% risultato, '+(100-v)+'% disegno',v+'% finished, '+(100-v)+'% drawing')
  if(input.getAttribute('aria-valuetext')!==pct)input.setAttribute('aria-valuetext',pct)
  if(quiet()||!ctx||!showing||Math.abs(dragSpeed)<.3)return
  const amount=Math.min(16,Math.ceil(Math.abs(dragSpeed)*.6))
  for(let i=0;i<amount&&particles.length<135;i++){
   const f=Math.random()
   particles.push({x:x*w+dragSpeed*Math.random()*.42,y:h*(.07+.86*Math.random()),a:1,
    vx:Math.random()*1.7-.85+Math.min(2,Math.max(-2,dragSpeed*.028)),vy:-.3-Math.random()*1.08,
    life:245+Math.random()*535,size:.45+1.25*f,glyph:f>.9?'MEMENTO'[Math.floor(7*Math.random())]:''})
  }
 }
 function request(){if(!frame&&showing&&!document.hidden)frame=requestAnimationFrame(draw)}
 function draw(now){
   frame=0
   if(motion){
    const u=clamp((now-motion.start)/motion.duration)
    const v=u<.78?.055+.807*(.5-.5*Math.cos(Math.PI*u/.78)):.862-.197*(.5-.5*Math.cos(Math.PI*(u-.78)/.22))
    if(u>0)paint(v)
    if(u>=1)motion=null
   }
   const dt=Math.min(40,now-(last||now-16));last=now
   if(ctx){
    ctx.clearRect(0,0,w,h)
    ctx.globalCompositeOperation='lighter'
    ctx.font='9px monospace'
    for(let i=particles.length-1;i>=0;i--){
      const p=particles[i]
      p.a-=dt/p.life
      if(p.a<=0||quiet()){particles.splice(i,1);continue}
      p.x+=p.vx*dt/16;p.y+=p.vy*dt/16
      ctx.globalAlpha=Math.min(.94,1.3*p.a)
      ctx.fillStyle=p.a>.68?'#ffcd94':'#ff6430'
      if(p.glyph)ctx.fillText(p.glyph,p.x,p.y)
      else ctx.fillRect(p.x,p.y,p.size,p.size)
    }
    ctx.globalAlpha=1
   }
   if(motion||particles.length)request()
 }
 function manual(v){
  motion=null;paint(v);request()
 }
 function toPosition(e){
  const b=grip.getBoundingClientRect()
  return clamp(1-(e.clientX-b.left)/b.width)
 }
 grip.addEventListener('pointerdown',e=>{
  if(!e.isPrimary||e.button!==0)return
  e.preventDefault();motion=null;grip.setPointerCapture(e.pointerId)
  input.focus({preventScroll:true})
  gesture={initial:pos,id:e.pointerId,x:e.clientX,y:e.clientY,axis:e.pointerType==='touch'?'':'x'}
  if(gesture.axis)manual(toPosition(e))
 })
 grip.addEventListener('pointermove',e=>{
   if(gesture?.id!==e.pointerId)return
   if(!gesture.axis){
    const x=Math.abs(e.clientX-gesture.x),y=Math.abs(e.clientY-gesture.y)
    if(Math.max(x,y)<5)return
    gesture.axis=x>y?'x':'y'
   }
   if(gesture.axis==='x')manual(toPosition(e))
 })
 grip.addEventListener('pointerup',e=>{if(gesture?.id===e.pointerId&&gesture.axis!=='y')manual(toPosition(e));gesture=null})
 grip.addEventListener('pointercancel',()=>{if(gesture)manual(gesture.initial);gesture=null})
 grip.addEventListener('lostpointercapture',()=>{gesture=null})
 input.addEventListener('input',()=>manual(input.valueAsNumber/100))
 input.addEventListener('keydown',e=>{
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();manual(pos+(e.key==='ArrowRight'?-.05:.05))}
 })
 new IntersectionObserver(([e])=>{
  showing=e.isIntersecting
  if(showing)request()
  else if(motion){motion=null;paint(.665);particles.length=0;ctx?.clearRect(0,0,w,h)}
 }).observe(box)
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)request()})
 async function load(image){
  if(image.dataset.src&&!image.getAttribute('src'))image.src=image.dataset.src
  try{await image.decode()}catch{if(!image.naturalWidth)throw Error('Missing artwork')}
 }
 return async id=>{
   const serial=++run,shot=art.querySelector('[data-shot="'+id+'"]')
   const img=shot.querySelector('.beauty'),sketch=shot.querySelector('.sketch')
   const previous=art.querySelector('[data-shot]:not([hidden])')
   motion=null;particles.length=0;ctx?.clearRect(0,0,w,h)
   try{
     await Promise.all([load(img),sketch.tagName==='IMG'?load(sketch):Promise.resolve()])
     if(run!==serial)return
     if(sketch.tagName==='CANVAS')linework(img,sketch)
     if(previous!==shot){
       previous.hidden=true;shot.hidden=false
       if(!quiet())shot.animate?.([{opacity:0},{opacity:1}],{duration:420,easing:'ease-out'})
     }
     grip.classList.add('on');art.classList.add('on')
     if(quiet()||!showing)paint(.665)
     else{
      paint(.055);particles.length=0
      motion={start:performance.now()+(serial===1?260:35),duration:serial===1?2050:1100}
      request()
     }
   }catch{
     if(run!==serial)return
     grip.classList.remove('on');art.classList.remove('on')
     if(img.naturalWidth){previous.hidden=true;shot.hidden=false}
   }
 }
}
