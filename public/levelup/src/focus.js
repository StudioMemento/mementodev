// A crossing of the middle of the viewport is the touch equivalent of hovering.
// Only decorate the visible item. Never move DOM focus, activate a control,
// synthesize a click, or read a list of bounding boxes during scrolling.
export function mountPhoneFocus(){
 if(!('IntersectionObserver' in window))return
 const touch=matchMedia('(pointer:coarse),(max-width:767px)')
 const contrast=matchMedia('(forced-colors:active)')
 const nodes=[...document.querySelectorAll('#levelup :is(.opening-heading,#benefits,.chapter-title,.lu-stage,#demo-panel,.lead-card,.lead-links,.mm-ready)')]
 const lit=new Set()
 let watch,height=0,frame=0
 function light(el,on){
  if(on)lit.add(el)
  else lit.delete(el)
  el.toggleAttribute('data-scroll-focus',on)
  if(el.matches('#demo-panel,.mm-ready'))(el.querySelector('.demo-screen')||el).toggleAttribute('data-mm-hover',on)
  const cards=el.id==='benefits'?[...el.querySelectorAll('[data-slide]')]:[]
  for(const card of cards)card.toggleAttribute('data-mm-hover',on&&card.dataset.active==='true')
  const labels=el.matches('.mm-type')?[el]:el.querySelectorAll('.mm-type')
  for(const title of labels){
   const active=on&&!title.closest('[data-active=false]')
   title.toggleAttribute('data-lit',active)
   if(active){
    title.style.setProperty('--mm-warm','.95')
    title.style.setProperty('--ink-x','50%');title.style.setProperty('--ink-y','48%')
   }else for(const p of ['--mm-warm','--ink-x','--ink-y'])title.style.removeProperty(p)
  }
 }
 function update(){
  frame=0
  const next=touch.matches&&!contrast.matches?innerHeight:0
  if(height===next)return
  height=next
  watch?.disconnect()
  if(!height){for(const node of lit)light(node,false);return}
  // Percent rootMargins are width-relative in several engines.
  const inset=Math.round(height*.347)
  const observer=new IntersectionObserver(rows=>{
   if(observer!==watch)return
   for(const {target,isIntersecting} of rows){
    if(isIntersecting!==lit.has(target))light(target,isIntersecting)
   }
  },{rootMargin:'-'+inset+'px 0px -'+inset+'px 0px'})
  watch=observer
  nodes.forEach(el=>watch.observe(el))
 }
 const resize=()=>{if(!frame)frame=requestAnimationFrame(update)}
 touch.addEventListener('change',resize)
 contrast.addEventListener('change',resize)
 addEventListener('resize',resize,{passive:true})
 document.addEventListener('memento:slide-active',({target})=>{
  if(target.id==='benefits'&&lit.has(target))light(target,true)
 })
 update()
}
