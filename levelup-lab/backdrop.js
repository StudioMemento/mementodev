// Shape the full word with Inter’s own spacing. Its ink bounds determine
// the intrinsic canvas height. CSS scales the entire image by width only.
const font='720 520px Inter, Arial, sans-serif'
const cache=new Map()
function measureRun(name){
 if(cache.has(name))return cache.get(name)
 const probe=document.createElement('canvas'),p=probe.getContext('2d',{willReadFrequently:true})
 p.font=font
 const m=p.measureText(name)
 const x=12+m.actualBoundingBoxLeft,y=12+m.actualBoundingBoxAscent
 const w=probe.width=Math.ceil(x+m.actualBoundingBoxRight)+12
 const h=probe.height=Math.ceil(y+m.actualBoundingBoxDescent)+12
 p.font=font
 p.fillText(name,x,y)
 // Browser text metrics include a different amount of air on round glyphs.
 // Sample all the letters as one line to find its optical top and sides.
 const pixels=p.getImageData(0,0,w,h).data
 let left=w,right=-1,top=h,bottom=-1
 for(let row=0;row<h;row++){
  const start=4*row*w+3
  let l=0,r=w-1
  while(l<w&&pixels[start+4*l]<80)l++
  if(l===w)continue
  while(r>l&&pixels[start+4*r]<80)r--
  left=Math.min(left,l);right=Math.max(right,r);top=Math.min(top,row);bottom=row
 }
 probe.width=probe.height=1
 const run=right<left?{left:m.actualBoundingBoxLeft,top:m.actualBoundingBoxAscent,width:m.width,height:m.actualBoundingBoxAscent+m.actualBoundingBoxDescent}
   :{left:x-left,top:y-top,width:right-left+1,height:bottom-top+1}
 cache.set(name,run)
 return run
}
export function inscribe(canvas,name){
 const c=canvas.getContext('2d')
 if(!c)return
 const m=measureRun(name)
 const w=canvas.width,scale=(w-2)/m.width
 const h=Math.ceil(m.height*scale)+2
 canvas.height=h+Math.ceil(h*.25)
 c.save()
 c.font=font
 c.save()
 c.translate(1,1)
 c.scale(scale,scale)
 c.fillText(name,m.left,m.top)
 c.restore()
 const ramp=c.createLinearGradient(0,0,0,h)
 for(const [t,color] of [[0,'#e1dfdb'],[.2,'#b1b1b0'],[.55,'#57585c'],[.84,'#252629'],[1,'#36373b']])ramp.addColorStop(t,color)
 c.globalCompositeOperation='source-in'
 c.fillStyle=ramp;c.fillRect(0,0,w,h)
 c.globalCompositeOperation='source-over'
 // Reflect the same pixels at the baseline in one raster, including Firefox.
 const tail=canvas.height-h
 c.save()
 c.translate(0,2*h-1)
 c.scale(1,-1)
 c.drawImage(canvas,0,h-tail-1,w,tail+1,0,h-tail-1,w,tail+1)
 c.restore()
 c.beginPath();c.rect(0,h,w,tail);c.clip()
 c.globalCompositeOperation='destination-in'
 const mask=c.createLinearGradient(0,h,0,h+tail)
 mask.addColorStop(0,'rgba(0,0,0,.68)')
 mask.addColorStop(.31,'rgba(0,0,0,.31)')
 mask.addColorStop(.74,'rgba(0,0,0,.04)')
 mask.addColorStop(1,'transparent')
 c.fillStyle=mask;c.fillRect(0,h,w,tail)
 c.restore()
}
