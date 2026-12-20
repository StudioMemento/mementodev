import {fold} from './carton.js'
import {pattern,signature,stamp,base} from './print.js'

// A single flat press sheet. The same coordinates feed both renderers,
// including nonrectangular tabs. Leave a 0.06-unit bleed all around the cut.
const flat=fold(0,0,true)
const dx=5.76,dy=4.8
export const sheetUV=flat.map(f=>f.p.map(([x,y])=>[(x+dx)/(2*dx),(y+dy)/(2*dy)]))
const printed=new Set(['main','front','lock','back','right','label'])
function owner(f){
 while(!printed.has(f.id))f=flat[f.parent]
 return f
}
const panels=flat.filter(f=>printed.has(f.id)).map(face=>{
 const parts=flat.filter(f=>owner(f)===face)
 const coords=parts.flatMap(f=>f.p)
 const xs=coords.map(p=>p[0]),ys=coords.map(p=>p[1])
 const x=(dx+Math.min(...xs))*200,y=(dy+Math.min(...ys))*200
 const w=(Math.max(...xs)-Math.min(...xs))*200,h=(Math.max(...ys)-Math.min(...ys))*200
 return {face,parts,x,y,w,h}
})
function faceLook(look,f){
 const {mode,ink,paper,accent,flip}=look
 const end=f.id==='label'||f.id==='right'
 // One shape family, direction and colour hierarchy across the net.
 // Only end panels can reverse the stock and ink.
 const inverse=end&&(mode===1||mode===4||mode===5)
 return {...look,flip,ink:inverse?paper:ink,paper:inverse?ink:paper,accent}
}
function separate(c,look){
 // Bleed outside the cut first. Repaint the exact faces over that bleed so
 // adjacent colours meet on the crease without travelling across it.
 for(const bleed of [12,0]){
  for(const {face,parts,x,y,w,h} of panels){
   const variant=faceLook(look,face)
   c.save()
   c.beginPath()
   for(const {p} of parts){
    const cx=p.reduce((n,q)=>n+q[0],0)/4,cy=p.reduce((n,q)=>n+q[1],0)/4
    for(const [j,[px,py]] of p.entries()){
     const m=(px+dx)*200+Math.sign(px-cx)*(bleed+.38)
     const n=(py+dy)*200+Math.sign(py-cy)*(bleed+.38)
     if(j===0)c.moveTo(m,n);else c.lineTo(m,n)
    }
    c.closePath()
   }
   c.clip()
   // One origin for the entire print run lets a curve or pinstripe
   // continue across adjacent flaps even where the ink is reversed.
   if(look.mode)pattern(c,-14,-14,dx*400+28,dy*400+28,variant)
   else pattern(c,x-14,y-14,w+28,h+28,variant)
   c.restore()
  }
 }
}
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
   c.fillStyle=look.paper;c.fillRect(0,0,w,h)
   separate(c,look)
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
   else if(printed.has(f.id))signature(c,f,a,b,faceLook(look,f))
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
