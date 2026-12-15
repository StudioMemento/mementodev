// The first visitor can scroll straight to any of the chapters.
const stages=[...document.querySelectorAll('[data-lab]')]
const en=document.documentElement.lang==='en'
function retry(node){
 const fallback=node.querySelector('.lu-preview')
 if(!fallback||fallback.querySelector('button'))return
 const button=document.createElement('button')
 button.type='button'
 button.className='lu-retry'
 button.textContent=en?'Reload experience ↻':'Ricarica esperienza ↻'
 button.onclick=()=>location.reload()
 fallback.append(button)
}
async function start(){
 try{
  const {mount}=await import('./lab/index.js')
  mount(retry)
 }catch(error){
  console.warn('LevelUp',error)
  stages.forEach(retry)
 }
}
if(!('IntersectionObserver' in window))start()
else{
 const boot=new IntersectionObserver(rows=>{
  if(rows.some(row=>row.isIntersecting)){boot.disconnect();start()}
 },{rootMargin:'660px 0px'})
 stages.forEach(el=>boot.observe(el))
}
