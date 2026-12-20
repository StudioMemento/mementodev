// Some fonts include a few transparent rows even in actualBoundingBox*.
// Measure the pixels once per glyph, then draw the outline at the final size.
const bounds=new Map()
function measure(c,letter){
 const key=c.font+letter
 if(bounds.has(key))return bounds.get(key)
 const m=c.measureText(letter)
 const w=c.canvas.width=Math.ceil(m.actualBoundingBoxLeft+m.actualBoundingBoxRight)+24
 const h=c.canvas.height=Math.ceil(m.actualBoundingBoxAscent+m.actualBoundingBoxDescent)+24
 c.font=font
 const x=12+m.actualBoundingBoxLeft,y=12+m.actualBoundingBoxAscent
 c.fillText(letter,x,y)
 const data=c.getImageData(0,0,w,h).data
 let l=w,r=0,t=h,b=0
 for(let v=0;v<h;v++){
  let a=0,z=w-1
  const start=v*w*4+3
  while(a<w&&data[start+a*4]<96)a++
  if(a===w)continue
  while(z>a&&data[start+z*4]<96)z--
  l=Math.min(l,a);r=Math.max(r,z);t=Math.min(t,v);b=v
 }
 const cell={letter,left:x-l,top:y-t,width:r-l+1,height:b-t+1}
 if(cell.width>0&&cell.height>0)bounds.set(key,cell)
 return cell
}
const font='720 520px Inter, Arial, sans-serif'
export function inscribe(canvas,name){
 const c=canvas.getContext('2d')
 if(!c)return
 const w=canvas.width,h=Math.round(canvas.height*.8)
 const probe=document.createElement('canvas').getContext('2d',{willReadFrequently:true})
 probe.font=font
 const glyphs=Array.from(name,letter=>measure(probe,letter))
 probe.canvas.width=1
 c.save()
 c.clearRect(0,0,w,canvas.height)
 c.font=font
 const gap=12
 const width=glyphs.reduce((sum,g)=>sum+g.width+gap,-gap)
 let x=0
 for(const g of glyphs){
  c.save()
  c.translate(x*w/width,-1)
  c.scale(w/width,(h+3)/g.height)
  c.fillText(g.letter,g.left,g.top)
  c.restore()
  x+=g.width+gap
 }
 // Apply the ramp in page coordinates, after the individual transforms.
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
