// Download sequentially without running a bank of video decoders. Reuse
// completed media on this page and preserve instant native range requests
// when someone reaches a reel before its background download finishes.
// On WebKit, range decoding may fail part way into a Blob URL even when
// the MP4 plays normally. Warm the actual video element in that case.
export const nativeMedia='webkitEnterFullscreen' in HTMLVideoElement.prototype
export function mediaBudget(){
 const net=navigator.connection
 return !(net?.saveData||/^(slow-2g|2g|3g)$/.test(net?.effectiveType)||(net?.downlink>0&&net.downlink<2.5))
}
const files=new Map()
export async function cacheReel(src){
 if(files.has(src))return
 const request=new AbortController()
 files.set(src,request)
 try{
  const response=await fetch(src,{signal:request.signal,priority:'low'})
  if(!response.ok||response.status===206)return
  const blob=new Blob([await response.arrayBuffer()],{type:'video/mp4'})
  if(!request.signal.aborted&&blob.size)files.set(src,URL.createObjectURL(blob))
 }finally{
  if(files.get(src)===request)files.delete(src)
 }
}
export function playbackURL(src){
 const file=files.get(src)
 if(typeof file==='string')return file
 file?.abort()
 files.set(src,null)
 return src
}
export function forgetReel(src){
 const file=files.get(src)
 if(typeof file==='string')URL.revokeObjectURL(file)
 files.set(src,null)
}
window.addEventListener('pagehide',event=>{
 if(event.persisted)return
 for(const file of files.values()){
  if(typeof file==='string')URL.revokeObjectURL(file)
  else file?.abort()
 }
 files.clear()
})
