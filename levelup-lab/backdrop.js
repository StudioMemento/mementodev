// Wrap Inter around the far side of the turntable. The projection is fixed
// to the camera. It is drawn only when the name changes, never during a drag.
export function inscribe(canvas,name){
 const ctx=canvas.getContext('2d')
 const glyphs=document.createElement('canvas'),source=glyphs.getContext('2d')
 if(!ctx||!source)return
 const setType=()=>{
  source.font='740 540px Inter, sans-serif'
  source.letterSpacing='-13px'
  source.textBaseline='alphabetic'
 }
 setType()
 const m=source.measureText(name)
 glyphs.width=Math.ceil(m.actualBoundingBoxLeft+m.actualBoundingBoxRight)+4
 glyphs.height=Math.ceil(m.actualBoundingBoxAscent+m.actualBoundingBoxDescent)+4
 setType()
 source.fillText(name,m.actualBoundingBoxLeft+2,m.actualBoundingBoxAscent+2)
 const {width:w,height:h}=canvas
 ctx.globalCompositeOperation='source-over'
 ctx.clearRect(0,0,w,h)
 const arc=.94,edge=Math.sin(arc),rise=1-Math.cos(arc)
 let start=0
 for(let x=0;x<w;x++){
  const theta=Math.asin(edge*(2*(x+1)/w-1))
  const end=(theta/arc+1)*glyphs.width/2
  const depth=(1-Math.cos(theta))/rise
  ctx.drawImage(glyphs,start,0,end-start,glyphs.height,x,.145*depth*h,1,(.80+.055*depth)*h)
  start=end
 }
 const light=ctx.createLinearGradient(0,0,0,h)
 for(const [t,color] of [[0,'#e3e1dd'],[.21,'#c7c6c5'],[.49,'#929294'],[.80,'#3f4044'],[1,'#222327']])light.addColorStop(t,color)
 ctx.globalCompositeOperation='source-in';ctx.fillStyle=light
 ctx.fillRect(0,0,w,h)
}
