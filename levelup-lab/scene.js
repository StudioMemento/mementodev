// Adapted from the endless studio palettes in ProductVis V015 / cinemaCatalog.
// The same lens, key and seamless backdrop are used for both screens and export.
export const sets=[
 ['Rosso','#350108','#21030a','#ff1739','#ffe4dc'],
 ['Polar','#f4f4f6','#d8dce2','#ffffff','#dae8ff'],
 ['Duotone','#110618','#1a081a','#ff1690','#05dafa'],
 ['Pearl','#ddd9cf','#c8c0b9','#ffedd1','#aacafa'],
 ['Carbon','#07080b','#15161a','#e7eeff','#fff6ed']
]
export const cuts=[
 [-40,56,6,16,1.42,.97,2.1,1.1],
 [72,-44,17,26,1.44,1.78,1.8,1.15],
 [140,95,12,4,.9,1.12,2.1,1.15],
 [48,-94,64,32,1.13,.91,1.8,1.05],
 [-71,72,18,8,.93,1.02,2.2,1.2]
]
export function lens(model,angle,clip,f){
 const [start,arc,low,high,z0,z1]=cuts[clip.id],smooth=f*f*(3-2*f)
 const u=[.78*(1-(1-f)**3)+.22*f, f, smooth,Math.sin(f*Math.PI*.5),.64*smooth+.36*f][clip.id]
 const phone=model.profile==='phone',wide=model.profile==='lvx'
 const adjust=phone&&clip.id===3?-.46:0
 const zoom=(z0+(z1-z0)*u)*clip.zoom*(wide?.91:1)
 return {deg:angle+start+arc*u,tilt:low+(high-low)*u+adjust*low,mag:zoom,
  panX:clip.id===1?((phone?.2:.52)*(f-.5)):0,
  panY:clip.id===1&&!phone?.36:clip.id===0&&!phone?.23*(1-u):0,
  portrait:phone?1:clip.id===1?1.32:wide?2.45:1.88,
  color:sets[clip.id][3],id:clip.id,u}
}
export function light(v,s){
 const [,,,main,fill]=sets[s.id]
 v.rim.color.set(main);v.key.color.set(fill)
 v.key.intensity=[2.5,1.45,1.5,1.65,1.86][s.id]
 v.rim.intensity=[9.4,2.8,7.8,3,5.1][s.id]
 v.key.position.set(6-9*s.u,2+1.5*s.u,3.8)
 v.rim.position.set(-4+6*s.u,3.25,-3.3)
 v.scene.environmentIntensity=[.57,.83,.44,.7,.52][s.id]
 v.renderer.toneMappingExposure=[1.11,1.01,1.01,1.03,1.1][s.id]
 v.render(s.deg,s.tilt,s.mag,s.panX,s.panY)
}
export function compose(canvas,source,s,tall=false){
 const g=canvas.getContext('2d',{alpha:false}),w=canvas.width,h=canvas.height
 const [,top,foot,accent,fill]=sets[s.id]
 const y=h*.7,angle=s.id===2?.2:s.id===0?-.13:.03
 let grad=g.createLinearGradient(0,0,w*angle,h)
 grad.addColorStop(0,top);grad.addColorStop(.67,foot);grad.addColorStop(1,top)
 g.fillStyle=grad;g.fillRect(0,0,w,h)
 function glow(cx,cy,dx,dy,color,mid=0){
  g.save();g.translate(cx*w,cy*h);g.scale(w*dx,h*dy)
  const l=g.createRadialGradient(0,0,mid,0,0,1)
  l.addColorStop(0,color);l.addColorStop(1,color.slice(0,7)+'00')
  g.fillStyle=l;g.fillRect(-1,-1,2,2);g.restore()
 }
 const bright=s.id===1||s.id===3
 glow(.2+s.u*.57,.53,.78,.62,accent+(s.id===0?'cc':s.id===2?'99':bright?'b8':'47'))
 glow(.96-.32*s.u,.46,.54,.75,fill+(s.id===2?'88':bright?'92':'25'))
 glow(.48,.83,.78,.17,accent+(bright?'60':'4c'))
 const k=tall?1/s.portrait:1
 // Overscan preserves the lower edge of the box in the vertical composition.
 let dw=16/9*h*k,dh=dw*source.height/source.width,dy=(h-dh)*.5
 if(s.fullFrame){dw=w;dh=h;dy=0}
 if(s.fallback){dw=h*k*2*s.mag;dh=dw/2;dy=(h-dh)*.5}
 const base=.5+.36*k*Math.min(1.13,s.mag)
 glow(.5,base,.31*(tall?1.4:1),.064*k,'#08060698')
 glow(.5,base,.21*(tall?1.38:1),.024*k,'#05050590')
 g.drawImage(source,(w-dw)*.5,dy,dw,dh)
}
