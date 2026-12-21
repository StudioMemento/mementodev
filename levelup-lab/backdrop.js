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
// Keep each word as a single shaped line. Build its tonal ramp once in
// float precision, then quantise with stationary, monochrome dither.
const painted=new Map()
export function inscribe(canvas,name){
 const c=canvas.getContext('2d')
 if(!c)return
 const w=canvas.width,key=name+'-'+w
 if(!painted.has(key)){
  const m=measureRun(name),scale=(w-2)/m.width
  const ink=document.createElement('canvas'),h=Math.ceil(m.height*scale)+10
  ink.width=w;ink.height=h
  const t=ink.getContext('2d',{willReadFrequently:true})
  t.font=font;t.translate(1,5);t.scale(scale,scale);t.fillStyle='white';t.fillText(name,m.left,m.top)
  const data=t.getImageData(0,0,w,h).data
  // Use the flat baseline. Rounded overshoots (O, 0, S) can overlap the
  // mirror by a couple of pixels, but flat letters always touch it.
  function coverage(y){
   let total=0
   for(let i=4*w*y+3,n=i+4*w;i<n;i+=4)total+=data[i]
   return total/(w*255)
  }
  let top=0,base=h-1
  while(top<h-1&&coverage(top)<.0008)top++
  while(base>top&&coverage(base)<.071)base--
  // The curved 0 and the bottom of the 3 overshoot Inter's baseline.
  // Reflect from the flat strokes, never from that overshoot.
  const baseline=Math.floor(5+m.top*scale)-1
  if(baseline>top&&baseline<base)base=baseline
  const tail=Math.ceil((base-top)*.22),out=c.createImageData(w,base-top+1+tail)
  let seed=127
  for(let y=0;y<out.height;y++){
   const r=y+top-base,ref=r>0,src=ref?base-r+1:y+top
   const v=Math.max(0,Math.min(1,(src-top)/(base-top)))
   const shade=78-52*(v*(1.9-.9*v))+4*v**8
   const fade=ref?.63*(1-(r-1)/tail)**2.4:1
   for(let x=0;x<w;x++){
    const i=4*(y*w+x),a=data[4*(src*w+x)+3]
    const below=ref&&y+top<h?data[4*((y+top)*w+x)+3]:0
    if(!a&&!below)continue
    seed=(Math.imul(seed,1664525)+1013904223)>>>0
    const noise=(seed/4294967296-.5)*3.1
    const value=shade+noise
    out.data[i]=value;out.data[i+1]=value+.7;out.data[i+2]=value+2.7
    out.data[i+3]=Math.max(a*fade,below)
   }
  }
  // Limit retained bitmap memory on small devices.
  if(painted.size>=2)painted.delete(painted.keys().next().value)
  painted.set(key,out)
 }
 const out=painted.get(key)
 canvas.height=out.height
 c.putImageData(out,0,0)
}
