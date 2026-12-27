// The first visitor can scroll straight to any of the chapters.
const stages=[...document.querySelectorAll('[data-lab]')]
const en=document.documentElement.lang==='en'
function retry(node){
 const fallback=node
 fallback.classList.add('lu-failed')
 if(fallback.querySelector('.lu-retry'))return
 const button=document.createElement('button')
 button.type='button'
 button.className='lu-retry'
 button.textContent=en?'Reload experience ↻':'Ricarica esperienza ↻'
 button.onclick=()=>location.reload()
 fallback.append(button)
}
// Let the current slide and the first paint win on cold visits. A jump to a
// chapter can always bypass the idle schedule, including on constrained links.
const net=navigator.connection
const prepare=!(net?.saveData||/^(2g|slow-2g)$/.test(net?.effectiveType))
let started=false,boot
async function start(){
 if(started)return
 started=true
 boot?.disconnect()
 try{
  const {mount}=await import('./lab/index.js')
  mount(retry,prepare)
 }catch(error){
  console.warn('LevelUp',error)
  stages.forEach(retry)
 }
}
if(!('IntersectionObserver' in window))start()
else{
 boot=new IntersectionObserver(rows=>{
  if(rows.some(row=>row.isIntersecting)){boot.disconnect();start()}
 },{rootMargin:(prepare?Math.max(900,1.35*innerHeight):Math.max(240,.4*innerHeight))+'px 0px'})
 stages.forEach(el=>boot.observe(el))
}

if(prepare){
 const hero=document.querySelector('#benefits .card-art[fetchpriority="high"]')
 const slide=hero?.decode?.().catch(()=>{})
 Promise.race([slide,new Promise(r=>setTimeout(r,780))]).then(()=>requestAnimationFrame(()=>{
  if(window.requestIdleCallback)requestIdleCallback(start,{timeout:180})
  else setTimeout(start,35)
 }))
}
