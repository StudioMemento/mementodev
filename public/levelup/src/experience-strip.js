import { experienceArt } from './content.js'
import { chevronMark } from '../../js/interface-icons.mjs'
import { MEDIA } from '../../js/media.mjs'

function appTile(item,index) {
  const tile=document.createElement('button')
  tile.type='button'
  tile.className='experience-app'
  tile.dataset.appIndex=index
  tile.dataset.experience=item.id
  tile.setAttribute('aria-controls','demo-viewport')
  const symbol=document.createElement('span')
  symbol.className='app-symbol'
  const image=document.createElement('img')
  image.className='mm-nav-symbol'
  image.src=experienceArt(item.id).icon
  image.alt=''
  image.width=image.height=160
  image.decoding='async'
  image.draggable=false
  const lens=document.createElement('span')
  lens.className='lens'
  symbol.append(image,lens)
  const name=document.createElement('span')
  name.className='app-name'
  name.textContent=item.title
  tile.append(symbol,name)
  return tile
}

export function mountExperienceStrip(bar, items, onSelect, onPlay) {
 const rail=bar.querySelector('.demo-app-slider')
 const buttons=items.map(appTile),n=buttons.length
 const lenses=buttons.map(b=>b.querySelector('.lens')),offsets=[]
 if(!n)return
 const cover=bar.closest('#demo-panel').querySelector('.demo-cover')
 const reduced=matchMedia(MEDIA.reducedMotion)
 const wrap=x=>((x%n)+n)%n
 const distance=x=>wrap(x+n/2)-n/2
 rail.replaceChildren(...buttons)
 let pos=0,selected=0,raf=0,drag=null,block=false
 function paint(x){
  pos=x
  buttons.forEach((b,i)=>{
   const d=distance(i-pos)
   // Fully fade the outermost slot before the cyclic position wraps.
   b.style.opacity=String(Math.max(0,Math.min(1,(n/2-Math.abs(d))*2)))
   b.style.transform='translate3d('+((d-.5)*100).toFixed(3)+'%,0,0)'
   const shine=(-23.684+11.842*Math.max(-1,Math.min(1,d))).toFixed(2)
   if(offsets[i]!==shine){offsets[i]=shine;lenses[i].style.transform='translate3d('+shine+'%,0,0)'}
  })
 }
 function select(index){
  selected=wrap(index)
  buttons.forEach((b,i)=>{
   const active=i===selected
   b.tabIndex=active?0:-1
   b.toggleAttribute('data-selected',active)
   b.setAttribute('aria-pressed',String(active))
  })
 }
 function go(index,keyboard=false){
  cancelAnimationFrame(raf)
  const old=selected, start=pos, move=distance(index-start)
  select(index)
  if(old!==selected)onSelect(selected)
  if(keyboard)buttons[selected].focus({preventScroll:true})
  let previous=performance.now(), elapsed=0
  const duration=210+Math.min(240,Math.abs(move)*70)
  function tick(now){
   elapsed+=Math.max(0,Math.min(30,now-previous))
   previous=now
   const f=reduced.matches||Math.abs(move)<.001?1:Math.min(1,elapsed/duration)
   if(f===1){paint(selected);raf=0;return}
   paint(start+move*(1-(1-f)**3))
   raf=requestAnimationFrame(tick)
  }
  tick(previous)
 }
 function bind(el,isCover){
  el.addEventListener('pointerdown',e=>{
   if(!e.isPrimary||e.button||drag||isCover&&bar.closest('#demo-panel').matches('[data-mode]:not([data-mode=preview])'))return
   block=false
   drag={el,id:e.pointerId,x:e.clientX,y:e.clientY,t:e.timeStamp,
    stride:isCover?el.clientWidth*.71:buttons[0].offsetWidth}
  },{passive:true})
  el.addEventListener('pointermove',e=>{
   const a=drag
   if(!a||a.el!==el||e.pointerId!==a.id)return
   const dx=e.clientX-a.x,dy=e.clientY-a.y
   if(!a.lock){
    if(Math.max(Math.abs(dx),Math.abs(dy))<7)return
    if(Math.abs(dx)<1.17*Math.abs(dy)){drag=null;return}
    a.lock=true;block=true;a.base=pos
    cancelAnimationFrame(raf)
    rail.classList.add('is-dragging')
    try{el.setPointerCapture(a.id)}catch{}
   }
   a.delta=dx
   function move(){
    a.paint=0
    const u=a.delta/Math.max(1,a.stride)
    const gap=a.base-Math.sign(u)*Math.min(1,Math.abs(u))-pos
    paint(pos+Math.max(-.20,Math.min(.20,gap)))
    if(Math.abs(gap)>.20)a.paint=requestAnimationFrame(move)
   }
   if(!a.paint)a.paint=requestAnimationFrame(move)
  },{passive:true})
  function end(e){
   const a=drag
   if(!a||a.el!==el||a.id!==e.pointerId||e.type==='lostpointercapture'&&e.target!==el)return
   drag=null
   if(!a.lock)return
   rail.classList.remove('is-dragging')
   cancelAnimationFrame(a.paint)
   const dx=e.clientX-a.x
   const trigger=Math.min(48,Math.max(22,a.stride*.26))
   const commit=e.type==='pointerup'&&(Math.abs(dx)>trigger||Math.abs(dx)>15&&e.timeStamp-a.t<220)
   go(selected-(commit?Math.sign(dx):0))
  }
  for(const name of ['pointerup','pointercancel','lostpointercapture'])el.addEventListener(name,end)
  el.addEventListener('pointerleave',e=>{
   if(e.pointerType==='mouse'&&drag?.el===el&&!drag.lock)drag=null
  })
  el.addEventListener('click',e=>{
    if(block&&e.detail){block=false;e.preventDefault();e.stopImmediatePropagation()}
  },true)
  el.addEventListener('dragstart',e=>e.preventDefault())
 }
 bind(rail,false);if(cover)bind(cover,true)
 rail.addEventListener('click',e=>{
  const btn=e.target.closest('button[data-app-index]')
  if(!btn)return
  const i=+btn.dataset.appIndex
  if(i===selected)onPlay(!e.detail)
  else go(i,!e.detail)
 })
 rail.addEventListener('keydown',e=>{
  if(e.altKey||e.ctrlKey||e.metaKey)return
  const next={ArrowLeft:selected-1,ArrowRight:selected+1,Home:0,End:n-1}[e.key]
  if(next===undefined)return
  e.preventDefault();go(next,true)
 })
 let lastWheel=0
 rail.addEventListener('wheel',e=>{
   if(Math.abs(e.deltaX)<Math.max(Math.abs(e.deltaY)*1.3,4))return
   if(e.timeStamp-lastWheel>160)go(selected+Math.sign(e.deltaX))
   lastWheel=e.timeStamp
 },{passive:true})
 for(const arrow of bar.querySelectorAll('[data-demo-step]')){
  const step=Number(arrow.dataset.demoStep)
  arrow.innerHTML=chevronMark(step<0?'left':'right','picker-chevron')
  arrow.addEventListener('click',()=>go(selected+step))
 }
 select(0);paint(0)
}
