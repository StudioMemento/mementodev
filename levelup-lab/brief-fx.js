import {screen,orb,warp,thread,weave,field,cloth} from './brief-shaders'
import {scrolling} from './mobile'

// One context, one animation clock, independent physics per question. The
// native buttons, the keyboard and vertical swipes remain completely free.
function renderer(canvas){
 const g=canvas.getContext('webgl2',{alpha:true,antialias:false,depth:false,stencil:false,powerPreference:'low-power'})
 if(!g)return null
 function program(vertex,fragment){
  const p=g.createProgram(),uniforms=new Map()
  for(const [type,src] of [[g.VERTEX_SHADER,vertex],[g.FRAGMENT_SHADER,fragment]]){
   const shader=g.createShader(type)
   g.shaderSource(shader,src);g.compileShader(shader)
   if(!g.getShaderParameter(shader,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(shader))
   g.attachShader(p,shader);g.deleteShader(shader)
  }
  g.linkProgram(p)
  if(!g.getProgramParameter(p,g.LINK_STATUS))throw Error(g.getProgramInfoLog(p))
  return values=>{
   g.useProgram(p)
   for(const name in values){
    if(!uniforms.has(name))uniforms.set(name,g.getUniformLocation(p,name))
    const loc=uniforms.get(name),v=values[name]
    if(typeof v==='number')g.uniform1f(loc,v)
    else if(v.length===2)g.uniform2fv(loc,v)
    else if(v.length===3)g.uniform3fv(loc,v)
    else g.uniform4fv(loc,v)
   }
  }
 }
 const sphere=program(screen,orb),lines=program(warp,thread),resolve=program(screen,weave)
 const fabric=program(screen,cloth),bloom=program(screen,field)
 function target(mip){
  const buffer=g.createFramebuffer(),image=g.createTexture()
  g.bindTexture(g.TEXTURE_2D,image)
  g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE)
  g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE)
  g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,mip?g.LINEAR_MIPMAP_LINEAR:g.LINEAR)
  let width=0,height=0
  return (w,h,draw)=>{
   g.bindFramebuffer(g.FRAMEBUFFER,buffer)
   if(w!==width||h!==height){
    g.bindTexture(g.TEXTURE_2D,image)
    g.texImage2D(g.TEXTURE_2D,0,g.RGBA,w,h,0,g.RGBA,g.UNSIGNED_BYTE,null)
    g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,image,0)
    if(g.checkFramebufferStatus(g.FRAMEBUFFER)!==g.FRAMEBUFFER_COMPLETE)throw Error('Missing offscreen surface')
    width=w;height=h
   }
   g.bindTexture(g.TEXTURE_2D,null)
   g.viewport(0,0,w,h);g.clear(g.COLOR_BUFFER_BIT)
   draw()
   g.bindFramebuffer(g.FRAMEBUFFER,null);g.bindTexture(g.TEXTURE_2D,image)
   if(mip)g.generateMipmap(g.TEXTURE_2D)
  }
 }
 const threads=target(false),silk=target(true)
 const triangle=()=>g.drawArrays(g.TRIANGLES,0,3)
 return (states,time)=>{
  g.clear(g.COLOR_BUFFER_BIT)
  for(const [i,s] of states.entries()){
   const {w,h,left,bottom,notch,x,y,energy:a,level,age}=s
   const pulse=Math.max(0,1-age/1.05)**2
   const common={uOrigin:[left,bottom],uLevel:level,uNotch:notch}
   if(i===0){
    // Reach bends the near edge of the orb. A confirmed answer emits a ring.
    const dx=x-.63,dy=y-.65
    sphere({...common,uTint:[.56,.105,.025],uResolution:[w,h],uTime:time*.75,uRotation:0,
     uColor1:[1,.19,.075],uColor2:[1,.67,.26],uColor3:[.46,.06,.018],uBackground:[0,0,0],
     uNear:a,uReach:[dx*a*.64,dy*a*.64],uAwake:.12+a*.23,uTilt:[dy*a*.5,-dx*a*.53],
     uScale:.91-.065*pulse,uWobble:1.04+a*.58,uGlow:1.42,uBleed:1.28,uHighlight:1,
     uSwirl:time*.51,uOrbit:1.7-time*.68,uTrail:1.4,uEcho:[age*.62,pulse],uReveal:1,uOpacity:1})
   }else if(i===1){
    // Part the individual strands in their rotated, local coordinate frame.
    const angle=1.1+.08*Math.sin(time*.25),c=Math.cos(angle),d=Math.sin(angle)
    const px=w*(x-.5),py=h*(y-.5)
    threads(w,h,()=>{
     lines({uTime:time*.56,uResolution:[w,h],uFrame:[w*c+h*d,h*c+w*d],
      uColor:[.42,.34,1],uAccent:[.69,.82,1],uCount:41,uThickness:.38,uSoftness:.3,
      uDistance:.69,uWaves:1,uSeed:0,uSplit:0,uFray:.36,uTaper:.67,
      uPart:[px*c+py*d,-px*d+py*c,a*2.15+pulse*2.35,Math.min(w,h)*(.19+.19*pulse)],
      uTurn:[c,d],uAmplitude:1.04+a*.36,uMouse:[.5+(x-.5)*a,.5+(y-.5)*a]})
     g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA)
     g.drawArraysInstanced(g.TRIANGLE_STRIP,0,322,41)
     g.disable(g.BLEND)
    })
    resolve({...common,uTint:[.13,.08,.53],uResolution:[w,h],uCurve:.94,uFade:0,uOpacity:1})
   }else{
    // Bend the weave by pointer velocity and propagate up to four waves.
    const bw=Math.max(16,w>>2),bh=Math.max(16,h>>2)
    const folds={uScale:.89,uRotation:-.64,uTime:time*.84,uWave:1,uRipple:.34,uFold:1,
     uShift:[.16,.22],uPointer:[x,y,a,.31],uDrag:[s.dx+(x-.5)*.11,s.dy+(y-.5)*.11],
     'uWaves[0]':s.waves}
    silk(bw,bh,()=>{bloom({...folds,uView:[bw,bh]});triangle()})
    fabric({...common,...folds,uTint:[.005,.17,.13],uView:[w,h],uNoiseIntensity:.21,
     uStep:[1/470,1/470],uColor:[.018,.63,.54],uSheenColor:[.28,1,.96],uDepth:.86,
     uSheen:.74,uGlow:.21,uLightMode:0,uLight:[-.54+a*(x-.2),.7+a*(y-.7),a],uPresence:1,uFade:0})
   }
   g.viewport(left,bottom,w,h)
   triangle()
  }
  return !g.isContextLost()
 }
}

const limit=x=>Math.max(0,Math.min(1,x))
export function mountBriefEffects(root){
 const canvas=document.createElement('canvas')
 canvas.setAttribute('aria-hidden','true')
 const quiet=matchMedia('(prefers-reduced-motion: reduce), (forced-colors: active)')
 let draw,failed=false,visible=false,raf=0,stamp=0,time=0,dirty=true
 const states=[...root.querySelectorAll('.lead-card')].map(card=>{
  const state={card,tx:.5,ty:.5,x:.5,y:.5,dx:0,dy:0,age:10,energy:0,level:card.classList.contains('locked') ? .17 : .51,ring:0,waves:new Float32Array(16)}
  function at(x,y){
   const r=card.getBoundingClientRect()
   state.tx=limit((x-r.left)/r.width);state.ty=limit(1-(y-r.top)/r.height)
  }
  function move(e){if(e.isPrimary){at(e.clientX,e.clientY);state.hover=true}}
  function leave(){state.hover=false}
  card.addEventListener('pointerenter',move,{passive:true})
  card.addEventListener('pointermove',move,{passive:true})
  card.addEventListener('pointerdown',move,{passive:true})
  card.addEventListener('pointerleave',leave)
  card.addEventListener('pointercancel',leave)
  card.addEventListener('pointerup',e=>{if(e.pointerType!=='mouse')leave()})
  card.addEventListener('focusin',e=>{
   if(!e.target.matches(':focus-visible'))return
   const r=e.target.getBoundingClientRect()
   at(r.left+r.width*.55,r.top+r.height*.5);state.focus=true
  })
  card.addEventListener('focusout',()=>{state.focus=false})
  card.addEventListener('click',e=>{
   if(!e.target.closest('button:enabled'))return
   if(e.detail)at(e.clientX,e.clientY)
   state.age=0;state.waves.set([state.tx,state.ty,0,1.35],state.ring)
   state.ring=(state.ring+4)%16
  })
  return state
 })
 if(states.length!==3)return
 function measure(){
  const box=root.getBoundingClientRect()
  if(!box.width||!box.height)return
  const dpr=Math.min(devicePixelRatio||1,1.65,Math.sqrt(770000/(box.width*box.height)),3050/Math.max(box.width,box.height))
  const width=Math.round(box.width*dpr),height=Math.round(box.height*dpr)
  if(canvas.width!==width)canvas.width=width
  if(canvas.height!==height)canvas.height=height
  for(const state of states){
   const r=state.card.getBoundingClientRect()
   Object.assign(state,{left:Math.round((r.left-box.left)*dpr),bottom:Math.round((box.bottom-r.bottom)*dpr),
    w:Math.max(1,Math.round(r.width*dpr)),h:Math.max(1,Math.round(r.height*dpr)),notch:13*dpr})
  }
  dirty=false
 }
 function step(s,dt){
  const locked=s.card.classList.contains('locked'),done=s.card.classList.contains('done')
  const over=s.hover||s.focus
  const influence=over?1:Math.max(0,1-s.age*1.6)
  const k=1-Math.exp(-dt*12)
  s.dx=(s.dx+(s.tx-s.x)*k*.64)*Math.exp(-dt*5)
  s.dy=(s.dy+(s.ty-s.y)*k*.64)*Math.exp(-dt*5)
  s.x+=(s.tx-s.x)*k;s.y+=(s.ty-s.y)*k
  s.energy+=(influence-s.energy)*k
  s.level+=((locked ? .17 : done ? .93 : .51)+s.energy*(locked ? .11 : .18)-s.level)*(1-Math.exp(-dt*7))
  s.age=Math.min(10,s.age+dt)
  for(let i=0;i<16;i+=4){
   s.waves[i+2]+=dt*.82
   s.waves[i+3]=Math.max(0,s.waves[i+3]-dt*.93)
  }
 }
 function frame(now){
  raf=requestAnimationFrame(frame)
  if(scrolling()&&stamp)return
  const quick=states.some(s=>s.hover||s.focus||s.age<1.6)
  if(stamp&&now-stamp<(quick?15:32))return
  const dt=stamp?Math.min(.075,(now-stamp)/1000):.06
  stamp=now;time+=dt
  if(dirty)measure()
  if(dirty)return
  for(const s of states)step(s,dt)
  try{root.classList.toggle('live',draw(states,time))}
  catch{failed=true;sync()}
 }
 function sync(){
  cancelAnimationFrame(raf);stamp=0
  if(failed||quiet.matches){root.classList.remove('live');canvas.hidden=true;return}
  if(!visible||document.hidden)return
  canvas.hidden=false
  if(!draw){
   try{draw=renderer(canvas)}catch{failed=true;return}
   if(!draw){failed=true;return}
   root.prepend(canvas)
  }
  dirty=true;raf=requestAnimationFrame(frame)
 }
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();failed=true;draw=null;sync()})
 canvas.addEventListener('webglcontextrestored',()=>{failed=false;sync()})
 const size=new ResizeObserver(()=>{dirty=true})
 size.observe(root);states.forEach(s=>size.observe(s.card))
 document.addEventListener('visibilitychange',sync)
 quiet.addEventListener('change',sync)
 new IntersectionObserver(([e])=>{visible=e.isIntersecting;sync()},{rootMargin:'150px 0px'}).observe(root)
}
