// A single passive listener for all chapters. The browser owns vertical motion.
// Keep the previous frame until deceleration ends instead of drawing over it.
export const handheld=matchMedia('(pointer:coarse), (max-width:767px)')
const jobs=new Set()
let timer=0,frame=0,last=-Infinity
export const scrolling=()=>performance.now()-last<(handheld.matches?145:105)
function flush(){
 frame=0
 if(scrolling()||document.hidden||!jobs.size)return
 const fn=jobs.values().next().value
 jobs.delete(fn);fn()
 if(jobs.size&&!frame)frame=requestAnimationFrame(flush)
}
function schedule(){if(!frame&&jobs.size)frame=requestAnimationFrame(flush)}
export function whenRested(fn){
 jobs.add(fn);schedule()
 return ()=>jobs.delete(fn)
}
// Avoid resampling the moving scene four times underneath the two edge fades.
const page=document.documentElement
function settled(){
 page.removeAttribute('data-mm-coasting')
 schedule()
}
function moved(){
 last=performance.now()
 const touch=handheld.matches
 if(touch&&!page.hasAttribute('data-mm-coasting'))page.setAttribute('data-mm-coasting','')
 clearTimeout(timer)
 timer=setTimeout(settled,touch?165:120)
}
window.addEventListener('scroll',moved,{passive:true})
document.addEventListener('visibilitychange',schedule)
handheld.addEventListener('change',schedule)

// Lock direction once per contact. Never claim a touch that starts vertically.
export function horizontal(a,e){
 if(!a||e.pointerId!==a.id||a.axis==='y')return false
 if(a.axis==='x')return true
 const dx=Math.abs(e.clientX-a.x),dy=Math.abs(e.clientY-a.y)
 if(Math.max(dx,dy)<(e.pointerType==='touch'?7:3))return false
 a.axis=dx>dy*1.14?'x':'y'
 return a.axis==='x'
}
export function grip(e){
 try{if(!e.currentTarget.hasPointerCapture(e.pointerId))e.currentTarget.setPointerCapture(e.pointerId)}catch{}
}
