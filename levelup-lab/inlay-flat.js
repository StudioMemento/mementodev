// Orthographic fallback. Place the side render in the base plane at its true
// elevation, so camera orbits and the moving lid use the same local axes.
import {socket,trayX,trayY} from './carton'
export function layIn(ctx,f,pose,scale,project,img){
 const [a,b,,d]=f.p
 const x=b.map((v,i)=>(v-a[i])/5.06),y=d.map((v,i)=>(v-a[i])/2.4)
 const z=[x[1]*y[2]-x[2]*y[1],x[2]*y[0]-x[0]*y[2],x[0]*y[1]-x[1]*y[0]]
 if(z[2]<.01||!pose.trayScale||pose.fold>=.881)return
 const center=a.map((v,i)=>(v+f.p[2][i])/2)
 const place=(lift,size)=>{
  const origin=project(center.map((v,i)=>v+z[i]*lift))
  const k=scale*size
  ctx.setTransform(x[0]*k,x[1]*k,y[0]*k,y[1]*k,...origin)
 }
 ctx.save()
 place(pose.trayZ+.58,pose.trayScale)
 ctx.fillStyle='#353336'
 ctx.fillRect(-trayX,-trayY,2*trayX,2*trayY)
 ctx.beginPath()
 socket.forEach(([u,v],i)=>i?ctx.lineTo(u,-v):ctx.moveTo(u,-v))
 ctx.closePath();ctx.fillStyle='#181616';ctx.fill()
 ctx.strokeStyle=pose.latch>.5?'#ff8b48':'#aa5932';ctx.lineWidth=.024;ctx.stroke()
 for(const s of [-1,1]){
  const X=s*(2.15-.167*pose.latch),Y=s<0?.23:.456
  ctx.fillStyle='#181818';ctx.fillRect(X-.12,Y-.22,.24,.44)
  ctx.fillStyle='#ff7950';ctx.fillRect(X-.024,Y-.16,.048,.32)
 }
 if(pose.shoeScale&&img){
  place(pose.shoeZ+.875,pose.shoeScale)
  ctx.drawImage(img,-1.9,-.95,3.8,1.9)
 }
 ctx.restore()
}
