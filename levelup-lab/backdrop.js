// One flat text face. The camera projects the whole face in CSS, keeping
// stems straight and the cap height identical for short and long names.
export function inscribe(canvas,name){
 const c=canvas.getContext('2d')
 if(!c)return
 const {width:w,height:h}=canvas
 c.save()
 c.clearRect(0,0,w,h)
 c.font='720 520px Inter, sans-serif'
 c.letterSpacing='-19px'
 c.textBaseline='alphabetic'
 const m=c.measureText(name)
 const ramp=c.createLinearGradient(0,0,0,m.actualBoundingBoxAscent+m.actualBoundingBoxDescent)
 for(const [t,color] of [[0,'#e1dfdb'],[.2,'#b1b1b0'],[.55,'#57585c'],[.84,'#252629'],[1,'#36373b']])ramp.addColorStop(t,color)
 c.fillStyle=ramp
 c.translate(2,2)
 c.scale((w-4)/(m.actualBoundingBoxLeft+m.actualBoundingBoxRight),(h-4)/(m.actualBoundingBoxAscent+m.actualBoundingBoxDescent))
 c.fillText(name,m.actualBoundingBoxLeft,m.actualBoundingBoxAscent)
 c.restore()
}
