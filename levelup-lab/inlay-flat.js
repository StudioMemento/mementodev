// Orthographic fallback. Place the side render in the base plane at its true
// elevation, so camera orbits and the moving lid use the same local axes.
import {pair,pairRatio,trayX,trayY,trayHeight} from './carton'
export function layIn(ctx,f,pose,scale,project,img){
 const [a,b,,d]=f.p
 const x=b.map((v,i)=>(v-a[i])/5.06),y=d.map((v,i)=>(v-a[i])/2.4)
 const z=[x[1]*y[2]-x[2]*y[1],x[2]*y[0]-x[0]*y[2],x[0]*y[1]-x[1]*y[0]]
 if(z[2]<.01||!pose.trayAlpha||pose.fold>=.881)return
 const center=a.map((v,i)=>(v+f.p[2][i])/2)
 const place=(lift,size)=>{
  const origin=project(center.map((v,i)=>v+z[i]*lift))
  const k=scale*size
  ctx.setTransform(x[0]*k,x[1]*k,y[0]*k,y[1]*k,...origin)
 }
 ctx.save()
 ctx.globalAlpha=pose.trayAlpha
 place(pose.trayZ+trayHeight,1)
 ctx.fillStyle='#353336'
 ctx.fillRect(-trayX,-trayY,2*trayX,2*trayY)
 for(const {socket} of pair){
 ctx.beginPath()
 socket.forEach(([u,v],i)=>i?ctx.lineTo(u,-v):ctx.moveTo(u,-v))
 ctx.closePath();ctx.fillStyle='#181616';ctx.fill()
 ctx.strokeStyle=pose.latch>.5?'#ff8b48':'#aa5932';ctx.lineWidth=.024;ctx.stroke()
 }
 for(const s of [-1,1]){
  const X=s*(2.18-.102*pose.latch),Y=-s*.48
  ctx.fillStyle='#181818';ctx.fillRect(X-.07,Y-.20,.14,.40)
  ctx.fillStyle='#ff7950';ctx.fillRect(X-.024,Y-.16,.048,.32)
 }
 if(pose.shoeAlpha&&img){
  for(const {x,y,sign} of pair){
   ctx.globalAlpha=pose.shoeAlpha
   place(pose.shoeZ+.63,1)
   ctx.translate(x,-y);ctx.scale(sign*pairRatio,sign*pairRatio)
   ctx.drawImage(img,-1.9,-.95,3.8,1.9)
  }
 }
 ctx.restore()
}
