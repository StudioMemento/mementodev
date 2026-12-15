// Fixed timestamps keep the exported cut independent of the screen refresh
// rate, page scrolling and the time it takes a phone to render each frame.
import {makeView} from './turntable'
import {download} from './edition'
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
function compose(g,src,tone){
 const env=g.createLinearGradient(0,0,width*.37,height)
 env.addColorStop(0,'#08080a');env.addColorStop(.63,'#1b1b1d');env.addColorStop(1,'#08080a')
 g.fillStyle=env;g.fillRect(0,0,width,height)
 g.save();g.scale(1,1.58)
 const pool=g.createRadialGradient(width*.5,750,0,width*.5,750,690)
 pool.addColorStop(0,tone+'48');pool.addColorStop(1,tone+'00')
 g.fillStyle=pool;g.fillRect(0,0,width,height);g.restore()
 g.save();g.translate(width*.5,height*.88);g.scale(1,.225)
 const shade=g.createRadialGradient(0,0,0,0,0,340)
 shade.addColorStop(0,'#000c');shade.addColorStop(1,'#0000')
 g.fillStyle=shade;g.fillRect(-350,-350,700,700);g.restore()
 g.drawImage(src,0,0)
}
export async function renderFilm({model,list,frame,signal,progress}){
 const {config,mp4,video}=await selectEncoder()
 const {Muxer,ArrayBufferTarget}=await (mp4?import('mp4-muxer'):import('webm-muxer'))
 const target=new ArrayBufferTarget()
 const mux=new Muxer({target,video,...(mp4?{fastStart:'in-memory'}:{})})
 let failure
 const source=document.createElement('canvas'),out=document.createElement('canvas')
 out.width=width;out.height=height
 const g=out.getContext('2d',{alpha:false})
 signal.throwIfAborted()
 const view=await makeView(source,model)
 let encoder
 try{
  encoder=new VideoEncoder({output:(chunk,meta)=>{try{mux.addVideoChunk(chunk,meta)}catch(err){failure=err}},error:err=>failure=err})
  encoder.configure(config)
  const timestamp=i=>Math.round(i*1e6/fps)
  const count=Math.round(list.reduce((sum,c)=>sum+c.seconds,0)*fps)
  let index=0,previous=0
  for(const item of list){
   const zoomOut=model.profile==='lvx'&&item.id!==1?1.95:1
   if(zoomOut!==previous)view.resize(width,height,16/9/zoomOut)
   previous=zoomOut
   const frames=Math.round(item.seconds*fps)
   for(let j=0;j<frames;j++,index++){
    signal.throwIfAborted()
    if(failure)throw failure
    const {deg,tilt,mag,color}=frame(item,j/frames)
    view.rim.color.set(color);view.rim.intensity=4.8
    view.render(deg,tilt,mag)
    compose(g,source,color)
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
