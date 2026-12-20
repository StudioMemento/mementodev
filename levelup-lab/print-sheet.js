import {fold} from './carton.js'
import {pattern,signature,stamp,base} from './print.js'

// A single flat press sheet. The same coordinates feed both renderers,
// including nonrectangular tabs. Leave a 0.06-unit bleed all around the cut.
const flat=fold(0,0,true)
const dx=5.76,dy=4.8
export const sheetUV=flat.map(f=>f.p.map(([x,y])=>[(x+dx)/(2*dx),(y+dy)/(2*dy)]))
export function press(size,stock){
 const newSheet=()=>{
  const canvas=document.createElement('canvas')
  canvas.width=size;canvas.height=Math.round(size*dy/dx)
  return canvas
 }
 const front=newSheet(),back=newSheet()
 const w=2*dx*200,h=2*dy*200
 function draw(canvas,inside,look=base){
  const c=canvas.getContext('2d')
  c.save();c.scale(canvas.width/w,canvas.height/h)
  if(inside){
   c.fillStyle='#aa8563';c.fillRect(0,0,w,h)
   if(stock)c.drawImage(stock,0,0,w,h)
  }else{
   pattern(c,0,0,w,h,look)
   if(stock){
    c.save();c.globalAlpha=.13;c.globalCompositeOperation='soft-light';c.drawImage(stock,0,0,w,h);c.restore()
   }
  }
  for(const f of flat){
   if(inside&&(!f.lid||f.id!=='main'))continue
   const x=f.p.map(p=>(p[0]+dx)*200),y=f.p.map(p=>(p[1]+dy)*200)
   let a=Math.max(...x)-Math.min(...x),b=Math.max(...y)-Math.min(...y)
   c.save();c.translate(Math.min(...x)+a/2,Math.min(...y)+b/2)
   if(f.id==='label'||f.id==='right'){
    c.rotate(f.id==='right'?-Math.PI/2:Math.PI/2)
    ;[a,b]=[b,a]
   }else if(f.id==='back')c.rotate(Math.PI)
   c.translate(-a/2,-b/2)
   if(inside)stamp(c,a,b)
   else signature(c,f,a,b,look)
   c.restore()
  }
  c.restore()
 }
 draw(back,true)
 let previous
 function update(look=base){
  if(look!==previous){draw(front,false,look);previous=look}
  return look
 }
 return {front,back,update}
}

// Orthographic projection on each folded panel is an affine map. Clip to
// the actual four corners, never the aligned bounds of a tapered flap.
export function projectSheet(ctx,f,inside,box,origin,u,v){
 const img=inside?box.back:box.front
 const [a,b,,d]=sheetUV[f.key]
 const ux=(b[0]-a[0])*img.width,uy=(b[1]-a[1])*img.height
 const vx=(d[0]-a[0])*img.width,vy=(d[1]-a[1])*img.height
 const det=ux*vy-uy*vx
 ctx.setTransform((u[0]*vy-v[0]*uy)/det,(u[1]*vy-v[1]*uy)/det,
   (v[0]*ux-u[0]*vx)/det,(v[1]*ux-u[1]*vx)/det,...origin)
 ctx.drawImage(img,-a[0]*img.width,-a[1]*img.height)
}
