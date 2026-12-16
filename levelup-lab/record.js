// Fixed timestamps keep the exported cut independent of the screen refresh
// rate, page scrolling and the time it takes a phone to render each frame.
import {makeView} from './turntable'
import {light,compose} from './scene'


function download(blob,name){
 const url=URL.createObjectURL(blob)
 const link=document.createElement('a')
 link.href=url;link.download=name;document.body.append(link);link.click();link.remove()
 setTimeout(()=>URL.revokeObjectURL(url),60000)
}

const fps=24,width=720,height=1280
async function selectEncoder(){
 for(const codec of ['avc1.42001f','vp09.00.31.08','vp8']){
  const mp4=codec.startsWith('avc')
  const config={codec,width,height,bitrate:5200000,framerate:fps,latencyMode:'realtime',...(mp4?{avc:{format:'avc'}}:{})}
  const test=await VideoEncoder.isConfigSupported(config).catch(()=>null)
  if(test?.supported)return {config,mp4,video:{codec:mp4?'avc':codec==='vp8'?'V_VP8':'V_VP9',width,height,frameRate:fps}}
 }
 throw Error('VideoEncoder')
}
export async function renderFilm({model,list,frame,signal,progress}){
 const {config,mp4,video}=await selectEncoder()
 const {Muxer,ArrayBufferTarget}=await (mp4?import('mp4-muxer'):import('webm-muxer'))
 const target=new ArrayBufferTarget()
 const mux=new Muxer({target,video,...(mp4?{fastStart:'in-memory'}:{})})
 let failure
 const source=document.createElement('canvas'),out=document.createElement('canvas')
 out.width=width;out.height=height
 
 signal.throwIfAborted()
 const view=await makeView(source,model,true)
 let encoder
 try{
  encoder=new VideoEncoder({output:(chunk,meta)=>{try{mux.addVideoChunk(chunk,meta)}catch(err){failure=err}},error:err=>failure=err})
  encoder.configure(config)
  const timestamp=i=>Math.round(i*1e6/fps)
  const count=Math.round(list.reduce((sum,c)=>sum+c.seconds,0)*fps)
  let index=0
  // Render the vertical camera at native size, including details beyond the landscape frame.
  for(const item of list){
   view.resize(width,height,16/9/frame(item,0).portrait)
   const frames=Math.round(item.seconds*fps)
   for(let j=0;j<frames;j++,index++){
    signal.throwIfAborted()
    if(failure)throw failure
    const shot=frame(item,j/frames)
    shot.fullFrame=true
    light(view,shot)
    compose(out,source,shot,true)
    const v=new VideoFrame(out,{timestamp:timestamp(index),duration:timestamp(index+1)-timestamp(index)})
    try{encoder.encode(v,{keyFrame:j===0||!(index%48)})}finally{v.close()}
    progress(Math.round(100*(index+1)/count))
    if(encoder.encodeQueueSize>=5)await encoder.flush()
    if(index%2===0)await new Promise(r=>setTimeout(r,0))
   }
  }
  await encoder.flush()
  if(failure)throw failure
  signal.throwIfAborted()
  mux.finalize()
  const ext=mp4?'mp4':'webm'
  download(new Blob([target.buffer],{type:'video/'+ext}),'Memento-'+model.name+'-Reel.'+ext)
 }finally{
  if(encoder&&encoder.state!=='closed')encoder.close()
  view.destroy();view.renderer.forceContextLoss()
 }
}
