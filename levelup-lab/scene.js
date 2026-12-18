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
// Each preset describes one physical move. Entries in the last two columns
// are either coverage of a full shot, or a detail field in world units.
//                   az   arc  elevation  roll     distance   coverage/field
export const cuts=[
 /* 0 push-in    */[-58, 42,  8, 24,  -3,  0, 12,  5.2, .68,.915],
 /* 1 track      */[ 21,-25, 16, 25,   7, -4,  6,  6,   1.15,.88],
 /* 2 arc        */[128,120,  4, 13,  -9,  6,  6, 10,   .9,.69],
 /* 3 jib        */[ 28,-48, 80, 31,  -2,  8,  9,  4.8, .72,.91],
 /* 4 pull focus */[-26, 29,  4, 10,   0,  0,  7, 11.5, .92,.78],
 /* 5 macro pan  */[ -7,  9,  6, 10, -14, -6,  4,  3.2, .79,.59],
 /* 6 whip       */[135,119,  5, 23,  11, -9,  4.5,7.8, 1.52,2.38],
 /* 7 overhead   */[-29, 16, 84, 69, -25, 29,  8,  5.4, 2.12,1.52],
 /* 8 reverse    */[170, 29, 12,  3,  -7,-13,  5,  3.8, .97,.51],
 /* 9 crane      */[-82, 20,  1, 53,   4, -5,  6,  9.5, 1.38,2.42],
 /*10 lens pull  */[ 37,-15, 20, 13,  18,  0,  7,  7,    .7,2.64],
 /*11 silhouette */[102,-83,  5,  9,   0,  0, 13,  7.5, .71,.92]
]
export function lens(model,angle,clip,f){
 const id=clip.id,[start,arc,low,high,r0,r1,d0,d1,z0,z1]=cuts[id]
 const smooth=f*f*(3-2*f),out=1-(1-f)**3
 const u=[.72*out+.28*f,f,.58*f+.42*smooth,Math.sin(f*Math.PI*.5),.64*smooth+.36*f,
  .42*smooth+.58*f,.17*f+.83*(.5+.5*Math.tanh((f-.52)*6)),.6*f+.4*out,f,smooth,out,smooth][id]
 const mix=(a,b)=>a+(b-a)*u
 const phone=model.profile==='phone',car=model.profile==='porsche'
 const full=[0,2,3,4,11].includes(id)
 const base=phone?1.06:car?.63:.86
 const drift=clip.azimuth||0
 // Close shots have their own marks so spinning the product 180 degrees
 // first can never point a macro at the empty side of the object.
 let target=[0,base,0],az=full?angle:model.angle
 let scale=1
 if(!full){
  if(phone){
   target=({
    1:[mix(.32,-.32),1.81,-.04],5:[mix(.05,.33),mix(1.76,1.89),-.08],
    6:[0,mix(.92,1.23),0],7:[.08,mix(1.19,1.77),-.05],
    8:[mix(-.22,.13),1.85,.08],9:[0,mix(.34,1.34),0],10:[.19,mix(1.82,1.05),-.06]
   })[id]
   scale=({1:.72,5:.58,6:.86,7:.63,8:.79,9:.8,10:.8})[id]
   if(id===5||id===1||id===7)az=179
  }else if(['gpu','aorus'].includes(model.profile)){
   const wide=model.profile==='gpu',run=wide?1.5:.48
   target=({
    1:[mix(-run,run),1.08,.32],5:[mix(-run,-run*.72),mix(.94,1.3),wide?.34:.12],
    6:[0,mix(.68,1.34),0],7:[mix(-run*.6,run*.6),1.86,0],
    8:[mix(.18,-.34),1.14,-.17],9:[-run,mix(.62,1.38),0],10:[mix(run,0),1.08,.16]
   })[id]
   scale=wide?1.12:.9
   if(id===1||id===5)az=0
  }else if(car){
   target=({
    1:[mix(-1.26,.9),.48,.9],5:[mix(-1.51,-1.03),.36,.96],
    6:[.19,.67,0],7:[mix(-.88,-1.37),.71,.12],8:[1.96,.71,mix(-.69,.2)],
    9:[-1.6,mix(.44,.9),.15],10:[mix(-1.83,-.4),.6,mix(.69,0)]
   })[id]
   scale=({1:1,5:1.04,6:1.39,7:1.08,8:1,9:1.13,10:1.56})[id]
   if(id===5||id===1||id===8)az=9
   if(id===9)az=161
  }else{
   target=({
    1:[mix(.61,-.53),1.14,.28],5:[mix(-.4,.39),mix(1.24,1.13),.29],
    6:[0,1.13,0],7:[mix(-.14,.24),1.25,0],8:[mix(.32,-.53),1.15,-.28],
    9:[-.41,mix(.57,1.21),.05],10:[mix(.31,.02),mix(1.18,.88),.19]
   })[id]
  }
 }
 const z=mix(z0,z1),speed=Math.sin(Math.PI*u),zoom=clip.zoom??1
 const defocus=id===4?1.07*Math.max(0,1-f*3.1)**2:id===1?.4*Math.max(0,1-f*4):
  id===5?.63*(1-u)**4:id===6?.67*Math.exp(-((f-.52)**2)*85):id===8?.84*u**5:id===10?1.04*(1-smooth)**6:0
 const offset=full?[id===0?-.1*(1-u):0,id===2?.06*u:id===4?-.07*u:-.01]:
  [id===1||id===5?.14-.28*u:id===7?-.09:.02,id===6?.08:id===9?.19-.36*u:id===7?.13*speed:0]
 return {deg:az+start+drift+arc*u*(clip.arc??1),tilt:mix(low,high)*(phone&&[3,7].includes(id)?.47:1),
  radius:mix(d0,d1)+(id===6?-.78*speed:0),roll:mix(r0,r1)+(id===6?12*speed:0),target,
  id,u,defocus,offset,full,showFloor:![1,5,7,8].includes(id),
  fill:Math.min(.924,z*zoom),field:z*scale/zoom,minimum:phone?1.94:car?1.32:1.5,
  mag:full?z/.87:Math.min(3.9,1.97/z),profile:model.profile}
}
export function light(v,s,portrait=false){
 const [,,,main,fill]=sets[s.id]
 v.rim.color.set(main);v.key.color.set(fill)
 const [key,rim,env,exposure]=[
  [2.4,9.4,.56,1.09],[1.45,3.8,.83,1.01],[1.5,7.8,.44,1.01],[1.65,3,.7,1.03],[1.86,5.1,.52,1.1],
  [1.32,6.9,.45,1.09],[2.5,8,.47,1.12],[1.44,2.8,.71,1],[1.6,7.3,.46,1.02],
  [1.5,6.9,.62,1.06],[1.83,3.3,.78,1],[.21+2.6*s.u,8,.06+.59*s.u,1.12]
 ][s.id]
 const a=s.id*2.39,b=s.u*(s.id%2?-1:1)
 v.key.intensity=key*(s.id===5?.64+s.u*.78:1);v.rim.intensity=rim
 v.key.position.set(5*Math.cos(a)-b*3,1.4+(s.id%4)+s.u,2.6+Math.sin(a)*1.6)
 v.rim.position.set(Math.sin(a)*5+b*4,2.8+Math.cos(a)*2,-3.3)
 v.scene.environmentIntensity=env;v.renderer.toneMappingExposure=exposure
 v.film(s,portrait)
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
 const blur=s.defocus>.025
 if(blur)g.filter='blur('+s.defocus*h*.007+'px)'
 if(s.fallback){
  const factor=({phone:4.63,porsche:1.17,gpu:1.22,aorus:2.86})[s.profile]||1.97
  const dw=(tall?w*factor:h*(s.profile==='porsche'?1.84:2.16))*s.mag
  const dh=dw*source.height/source.width
  const x=(s.target[0]/(s.profile==='porsche'?4.46:2.54))*.36
  const y=(s.target[1]-(s.profile==='phone'?1.06:s.profile==='porsche'?.63:.86))*.28
  g.save();g.translate(w*.5,h*.5);g.rotate(-s.roll*Math.PI/180)
  g.drawImage(source,(-.5-x)*dw,(-.54+y)*dh,dw,dh);g.restore()
 }else if(s.thumbnail){
  g.drawImage(source,0,0,s.thumbnail.w,s.thumbnail.h,0,0,w,h)
 }else if(tall){
  const width=Math.round(source.height*9/16)
  g.drawImage(source,0,0,width,source.height,0,0,w,h)
 }else g.drawImage(source,0,0,w,h)
 if(blur)g.filter='none'
}
