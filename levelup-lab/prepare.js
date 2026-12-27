import {whenRested,scrolling,handheld} from './mobile'
import {reels,models,lines,studioLight,printPlates,offMaps,inlays,kraft,signature,foodQR} from './media'
import {cacheReel,nativeMedia,mediaBudget} from './reel-cache'

// Keep the browser free to prioritise foreground fetches, scrolling and
// painting. A failed speculative request never disables the normal loaders.
function idle(){
 return new Promise(resolve=>{
  function rest(){
   if(document.hidden||scrolling()){whenRested(rest);return}
   resolve()
  }
  if(window.requestIdleCallback)requestIdleCallback(rest,{timeout:300})
  else setTimeout(rest,26)
 })
}
function limited(){
 const net=navigator.connection
 return net?.saveData||/^(slow-)?2g$/.test(net?.effectiveType)
}
export function preparePage(nodes){
 const pending=nodes.slice(),jobs=[],seen=new Set()
 const slow=!mediaBudget()
 const lanes=slow?1:handheld.matches?2:3
 let busy=0
 function queue(fn){
  jobs.push(fn)
  if(busy<lanes)worker()
 }
 async function worker(){
  busy++
  while(jobs.length){
   await idle()
   if(limited()){jobs.length=0;break}
   const task=jobs.shift()
   if(task)try{await task()}catch{}
  }
  busy--
 }
 function art(src){
  if(!src||seen.has(src))return
  seen.add(src)
  queue(()=>new Promise(resolve=>{
   const img=new Image()
   img.fetchPriority='low';img.decoding='async'
   img.onload=img.onerror=resolve;img.src=src
  }))
 }
 // Mount one lightweight island per idle turn. Its own observer is still
 // responsible for enabling video, WebGL and frame loops.
 function controls(){
  const node=pending.shift()
  if(!node||limited())return
  node.dataset.prepared='true'
  node.dispatchEvent(new Event('levelup:prepare'))
  if(pending.length)whenRested(controls)
 }
 whenRested(controls)
 // Fetch the first visible frame of each experience before filling the queue
 // with secondary finishes. Keep the hero and foreground controls ahead.
 for(const item of reels)art(item.cover)
 art(models[0].views[0])
 queue(()=>import('./turntable'))
 queue(async()=> (await import('./loader')).preloadModel(models[0].file,'low'))
 for(const src of [studioLight,models[0].map,...offMaps])art(src)
 for(const mod of [()=>import('./pack'),()=>import('./collection'),()=>import('./menu')])queue(mod)
 for(const {file} of models.slice(1))queue(async()=> (await import('./loader')).preloadModel(file,'low'))
 // Start the first reel early, in its own sequential lane, after GLBs
 // have been requested. Leave video streaming to the player on slow links.
 if(!slow&&!nativeMedia)queue(()=>{void prepareFilms()})
 for(const src of [kraft,inlays[0],printPlates[0],printPlates[8]])art(src)
 queue(()=>import('./board'))
 queue(async()=> (await import('./menu')).menuArt.forEach(art))
 document.addEventListener('levelup:posters',e=>e.detail.forEach(art),{once:true})
 document.dispatchEvent(new Event('levelup:request-posters'))
 queue(()=>{
  const img=document.querySelector('.mm-ready-art')
  if(img){img.fetchPriority='low';img.loading='eager'}
 })
 for(const src of [signature,foodQR+'?v=36',...inlays,...printPlates])art(src)
 // Only the first fallback frame of each finish is needed to change
 // product. Fetch the remaining rotational views on demand.
 for(const m of lines.flat()){
  art(m.map);art(m.screen);art(m.views[0])
 }
 queue(()=>import('./record'))
}
async function prepareFilms(){
 for(const {src} of reels){
  await idle()
  if(!mediaBudget())break
  try{await cacheReel(src)}catch{}
 }
}
