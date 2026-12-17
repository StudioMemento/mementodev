// Shared shot library for the two monitors and the exported cut.
export const sets=[
 ['Rosso','#350108','#21030a','#ff1739','#ffe4dc'],
 ['Polar','#f4f4f6','#d8dce2','#ffffff','#dae8ff'],
 ['Duotone','#110618','#1a081a','#ff1690','#05dafa'],
 ['Pearl','#ddd9cf','#c8c0b9','#ffedd1','#aacafa'],
 ['Carbon','#07080b','#15161a','#e7eeff','#fff6ed'],
 ['Graphite','#101013','#17191c','#d2ecff','#ffe3c9'],
 ['Cobalt','#020621','#0b1c47','#3964ff','#a1bafc'],
 ['Dune','#f6e5ce','#b8a797','#fff6e6','#ffe5c7'],
 ['Infrared','#180707','#410d01','#ff4b11','#ffe389'],
 ['Ice','#05171b','#0a3443','#57deed','#d5faff'],
 ['Quartz','#c4c6ce','#f7f7ff','#faffff','#afbae7'],
 ['Eclipse','#070707','#101010','#ffaa62','#fff2dd']
]
// azimuth, arc, tilt in/out, optical zoom in/out, portrait framing
export const cuts=[
 [-53,66,8,14,1.56,1.005,1.88],
 [15,-23,18,26,2.52,2.86,1.16],
 [125,103,7,9,1.08,1.30,1.74],
 [36,-77,66,40,1.37,1.12,1.8],
 [-42,60,8,11,1.32,1.01,1.86],
 [-16,36,3,7,3.8,3.05,1.44],     // embossed side detail
 [62,-120,12,27,1.82,1.32,1.69], // speed ramp
 [-22,55,77,51,2.1,1.76,1.5],   // lace and camera island overhead
 [190,-34,5,19,2.26,3.45,1.44], // reverse macro
 [-72,49,6,36,1.22,1.91,1.57],  // rising dolly
 [34,-50,21,5,3.05,1.24,1.65],  // focus pull to full shot
 [123,-132,16,11,1.18,1.01,1.9] // backlit reveal
]
export function lens(model,angle,clip,f){
 const id=clip.id,[start,arc,low,high,z0,z1,tall]=cuts[id]
 const smooth=f*f*(3-2*f),out=1-(1-f)**3
 const u=[.78*out+.22*f,f,.6*f+.4*smooth,Math.sin(f*Math.PI*.5),.64*smooth+.36*f,
  smooth,.14*f+.86*(.5+.5*Math.tanh((f-.52)*6)),.6*f+.4*out,f,smooth,out,smooth][id]
 const phone=model.profile==='phone'
 const mag=(z0+(z1-z0)*u)*(clip.zoom??1)
 const panX=(phone?[0,.22-.44*u,0,0,0,.24-.46*u,0,-.17+.28*u,.09-.24*u,0,.14*(1-u),0]:
  [.16*(1-u),.69-1.32*u,0,.14-.23*u,.13*(1-u),-.44+.86*u,0,.37-.61*u,.39-.96*u,-.15+.24*u,-.52*(1-u),0])[id]
 const panY=(phone?[.24*(1-u),.68-.24*u,.08*u,0,.16*(1-u),.68+.13*u,.12,.32+.1*u,.4-.62*u,-.28+.58*u,.69*(1-u),.13*(1-u)]:
  [.39*(1-u),.335+.22*u,.04+.16*u,.12,.19*(1-u),.3+.16*u,.25-.17*u,.08,.28+.13*u,-.12+.48*u,.4*(1-u),.06])[id]
 const portrait=phone?1.12:tall
 const defocus=id===4?Math.max(0,1-f*3.1):id===1?.35*Math.max(0,1-f*5):id===5?.58*(1-u)**3:
  id===6?.54*Math.exp(-((f-.52)**2)*85):id===8?.84*u**4:id===10?1.28*(1-smooth)**5:0
 return {deg:angle+start+(clip.azimuth??0)+arc*u*(clip.arc??1),tilt:(low+(high-low)*u)*(phone&&[3,7].includes(id)?.56:1),mag,panX,panY,portrait,defocus,id,u}
}
export function light(v,s){
 const [,,,main,fill]=sets[s.id]
 v.rim.color.set(main);v.key.color.set(fill)
 const [key,rim,env,exposure]=[
  [2.5,9.4,.57,1.11],[1.45,2.8,.83,1.01],[1.5,7.8,.44,1.01],[1.65,3,.7,1.03],[1.86,5.1,.52,1.1],
  [1.34,6.9,.52,1.12],[2.5,8,.47,1.12],[1.44,2.8,.71,1],[1.6,7.3,.46,1.02],
  [1.5,6.9,.62,1.06],[1.83,3.3,.78,1],[.21+2.6*s.u,8,.06+.59*s.u,1.12]
 ][s.id]
 v.key.intensity=key;v.rim.intensity=rim
 v.key.position.set(6-9*s.u,2+1.5*s.u,3.8)
 v.rim.position.set(-4+6*s.u,3.25,-3.3)
 v.scene.environmentIntensity=env;v.renderer.toneMappingExposure=exposure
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
 const bright=[1,3,7,10].includes(s.id)
 glow(.2+s.u*.57,.53,.78,.62,accent+(s.id===0?'cc':s.id===2?'99':bright?'b8':'47'))
 glow(.96-.32*s.u,.46,.54,.75,fill+(s.id===2?'88':bright?'92':'25'))
 glow(.48,.83,.78,.17,accent+(bright?'60':'4c'))
 const k=tall?1/s.portrait:1
 // Overscan preserves the lower edge of the box in the vertical composition.
 let dw=16/9*h*k,dh=dw*source.height/source.width,dy=(h-dh)*.5
 if(s.fullFrame){dw=w;dh=h;dy=0}
 if(s.fallback){dw=h*k*2*s.mag;dh=dw/2;dy=(h-dh)*.5}
 if(s.defocus>.025)g.filter='blur('+s.defocus*h*.007+'px)'
 g.drawImage(source,(w-dw)*.5,dy,dw,dh)
 if(s.defocus>.025)g.filter='none'
}
