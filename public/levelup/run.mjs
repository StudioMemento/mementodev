// The first visitor can scroll straight to any of the chapters.
const stages=[...document.querySelectorAll('[data-lab]')]
const en=document.documentElement.lang==='en'
function retry(node){
 const fallback=node
 if(fallback.querySelector('.lu-retry'))return
 const button=document.createElement('button')
 button.type='button'
 button.className='lu-retry'
 button.textContent=en?'Reload experience ↻':'Ricarica esperienza ↻'
 button.onclick=()=>location.reload()
 fallback.append(button)
}
const low=!!navigator.connection?.saveData || /^(slow-)?2g$/.test(navigator.connection?.effectiveType)
function loadControls(){
 // Insert at the original position, keeping site-wide overrides last.
 const shell=document.getElementById('lu-studio')
 if(!shell)return Promise.resolve()
 return new Promise((resolve,reject)=>{
  const sheet=document.createElement('link')
  sheet.rel='stylesheet'
  sheet.href=new URL('./lab.css',import.meta.url).href
  sheet.onload=resolve
  sheet.onerror=()=>reject(Error('LevelUp stylesheet'))
  shell.after(sheet)
 })
}
async function start(){
 try{
  const [{mount}]=await Promise.all([import('./lab/index.js'),loadControls()])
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
 },{rootMargin:Math.round(innerHeight*(low?.18:.72))+'px 0px'})
 stages.forEach(el=>boot.observe(el))
}
