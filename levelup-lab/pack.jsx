import {useEffect,useRef,useState} from 'react'
import {useRendererLifetime,useStageResize,Button,Scrub,clamp,still,tr} from './ui'
import {grip,whenRested} from './mobile'
import {fold,boardFrame,assembly,openPose,projectPanels} from './carton'
import {layIn} from './inlay-flat'

import {design,base} from './print'
import {press,projectSheet} from './print-sheet'
import {kraft,inlays} from './media'
// Open on the light printed side, without changing OFF's 360° artwork.
const firstPrint={...base,paper:base.ink,ink:base.paper,accent:'#a44d30'}
const stock={},touchSurface=matchMedia('(any-pointer:coarse)')
async function loadStock(){
 if(stock.kraft)return
 const img=new Image()
 img.src=kraft;await img.decode();stock.kraft=img
}
function draw(canvas,p,sheet,yaw,pitch,printShoe,look){
 sheet.update(look)
 const pose=assembly(p),t=pose.fold
 const ctx=canvas.getContext('2d'),W=canvas.width,H=canvas.height
 const faces=fold(t,yaw,false,pitch)
 const {width,center}=boardFrame(canvas,t,faces,pitch)
 const scale=W/width
 const project=([x,y])=>[W/2+x*scale,H/2+(y-center)*scale]
 ctx.clearRect(0,0,W,H)
 for(const f of faces){
  const [a,b,c,d]=f.p.map(project)
  const u=[b[0]-a[0],b[1]-a[1]],v=[d[0]-a[0],d[1]-a[1]]
  const det=u[0]*v[1]-u[1]*v[0]
  if(Math.abs(det)<.01)continue
  const inside=det>0
  const path=new Path2D()
  path.moveTo(...a);path.lineTo(...b);path.lineTo(...c);path.lineTo(...d);path.closePath()
  ctx.save();ctx.clip(path)
  projectSheet(ctx,f,inside,sheet,a,u,v)
  ctx.restore()
  if(f.key===0)layIn(ctx,f,pose,scale,project,printShoe)
 }
 return projectPanels(faces,canvas,width,center)
}
// Capture a two-axis touch only over the projected carton. Use an invisible
// convex hull instead of trapping page scroll on a full-width canvas.
function hitShape(target,canvas,panels){
 if(!target||!touchSurface.matches)return
 const points=panels.flatMap(f=>f.p).sort((a,b)=>a[0]-b[0]||a[1]-b[1])
 const turn=([x,y],b,c)=>(b[0]-x)*(c[1]-y)-(b[1]-y)*(c[0]-x)
 function chain(list){
  const out=[]
  for(const p of list){
   while(out.length>=2&&turn(out[out.length-2],out[out.length-1],p)<=0)out.pop()
   out.push(p)
  }
  out.pop();return out
 }
 const hull=chain(points).concat(chain(points.reverse()))
 const polygon=hull.map(([x,y])=>(100*x/canvas.width).toFixed(2)+'% '+(100*y/canvas.height).toFixed(2)+'%')
 target.style.clipPath='polygon('+polygon.join(',')+')'
}
// Project the real hinges onto the ink layer. No perimeter strokes.
function dieline(el,faces,progress,overSheet=false){
 const ctx=el.getContext('2d'),d=el.width/Math.max(el.clientWidth,1)
 if(!overSheet)ctx.clearRect(0,0,el.width,el.height)
 if(!faces)return
 ctx.save();ctx.globalAlpha=clamp((.19-progress)/.14)
 const score=new Path2D()
 for(const f of faces)for(const i of f.crease){
  score.moveTo(...f.p[i]);score.lineTo(...f.p[(i+1)%4])
 }
 ctx.setLineDash([4*d,3.8*d])
 ctx.lineWidth=d*2.35;ctx.strokeStyle='#120a05bd';ctx.stroke(score)
 ctx.lineWidth=d*1.1;ctx.strokeStyle='#fff9ed';ctx.stroke(score)
 ctx.restore()
}
export default function Pack({active,warm,selected}){
 const watch=useStageResize(warm)
 const tone=selected[0]
 const look=useRef(firstPrint),sequence=useRef(0)
 const [edition,setEdition]=useState(0)
 function remix(){
  if(!sequence.current)sequence.current=1+Math.floor(Math.random()*1000000)
  look.current=design(++sequence.current)
  board?.view?.reprint(look.current)
  setEdition(n=>n+1)
  paint.current()
 }
 const [board,attach]=useState(null),[loaded,mark]=useState(false)
 const goal=useRef(null),side=useRef(),applied=useRef(-1)
 const hit=useRef(),plane=useRef(),pitch=useRef(0),ref=useRef(),hand=useRef(),value=useRef(0),yaw=useRef(0),frame=useRef(),paint=useRef(()=>{}),[progress,set]=useState(value.current)
 const [fallback,switchTo2D]=useState(()=>!!navigator.connection?.saveData)
 const [resident,keep]=useState(warm)
 useEffect(()=>{if(warm)keep(true)},[warm])
 // A single, static print proof covers the very first approach, even if the
 // visitor scrolls straight through the section before WebGL can initialise.
 // Use the crease overlay itself, then retire it on the first live frame.
 useEffect(()=>{
  if(board||progress!==0)return
  const el=plane.current
  let cancel=()=>{}
  const observer=new ResizeObserver(()=>{
   cancel()
   cancel=whenRested(()=>{
    if(!el.isConnected||value.current||ref.current?.dataset.engine||!el.clientWidth||!el.clientHeight)return
    const ratio=Math.min(devicePixelRatio||1,1.5,1450/Math.max(el.clientWidth,el.clientHeight))
    el.width=Math.round(el.clientWidth*ratio);el.height=Math.round(el.clientHeight*ratio)
    const faces=draw(el,0,press(960,stock.kraft),yaw.current,pitch.current,null,look.current)
    dieline(el,faces,0,true)
    el.dataset.proof=''
   })
  })
  observer.observe(el)
  return ()=>{observer.disconnect();cancel()}
 },[board,progress===0,edition])
 useRendererLifetime(warm,()=>{attach(null);mark(false);keep(false)})
 useEffect(()=>{
  if(!resident)return
  let dead=false,view,ro,scheduled=0
  const el=ref.current
  const lost=e=>{e.preventDefault();switchTo2D(true)}
  el.addEventListener('webglcontextlost',lost)
  function init(v){
   const sheet=v?null:press(1344,stock.kraft)
   if(dead){v?.destroy();return}
   view=v;applied.current=-1;mark(false);attach({view:v})
   el.dataset.engine=v?'webgl':'canvas'
   const drawNow=()=>{
    scheduled=0
    const p=value.current
    const faces=view?view.render(p,yaw.current,pitch.current):draw(el,p,sheet,yaw.current,pitch.current,side.current,look.current)
    hitShape(hit.current,el,faces)
    const t=assembly(p).fold
    if(t<.19||plane.current.dataset.ink){
      dieline(plane.current,t<.19?faces:null,t)
      plane.current.dataset.ink=t<.19?'on':''
    }
   }
   paint.current=()=>{if(!scheduled)scheduled=requestAnimationFrame(drawNow)}
   const resize=()=>{
    const r=Math.min(devicePixelRatio,el.clientWidth<600?1.6:1.75,Math.min(2304,Math.max(1320,el.clientWidth/Math.max(1,el.parentElement.clientWidth)*1200))/el.clientWidth)
    const w=Math.max(1,Math.round(el.clientWidth*r)),h=Math.max(1,Math.round(el.clientHeight*r))
    delete plane.current.dataset.proof
    plane.current.width=w;plane.current.height=h
    if(view)view.resize(w,h);else {el.width=w;el.height=h}
    drawNow()
   }
   ro=watch(resize);ro.observe(el);resize()
   // The flat sheet needs no shoes or insert. Reveal its first painted
   // frame immediately while the shared OFF model is still being decoded.
   if(value.current===0)mark(true)
  }
  const cancelStart=whenRested(()=>Promise.allSettled([loadStock(),document.fonts?.load("720 52px Inter")]).then(async()=>{
    if(dead)return
    if(fallback){init(null);return}
    const m=await import('./board')
    if(!dead)init(m.makeBoard(el,stock.kraft,look.current))
  }).catch(()=>{if(!dead)switchTo2D(true)}))
  return ()=>{dead=true;cancelStart();el.removeEventListener('webglcontextlost',lost);ro?.disconnect();view?.destroy();cancelAnimationFrame(scheduled);paint.current=()=>{}}
 },[fallback,resident])
 useEffect(()=>{
   if(!board||!warm||applied.current===tone)return
   let stale=false
   async function load(){
     if(board.view){
      if(!await board.view.dress(tone,()=>stale))return
     }else{
      const img=new Image()
      img.src=inlays[tone];await img.decode()
      if(stale)return
      side.current=img
     }
     if(stale)return
     applied.current=tone;mark(true)
     paint.current()
   }
   load().catch(()=>{if(!stale){if(board.view)switchTo2D(true);else mark(true)}})
   return()=>{stale=true}
 },[board,warm,tone])
 function cancel(){goal.current=null;cancelAnimationFrame(frame.current)}
 useEffect(()=>{
   // An interrupted preset animation should never leave the product floating
   // over the box on return. A position chosen manually is kept as-is.
   if(!active&&goal.current!==null){
     const end=goal.current
     cancel()
     yaw.current=pitch.current=0
     update(end)
   }
   return ()=>cancelAnimationFrame(frame.current)
 },[active])
 function update(p){value.current=p;set(p);paint.current()}
 function animate(to){
   cancel();goal.current=to
   const origin=value.current,a=Math.atan2(Math.sin(yaw.current),Math.cos(yaw.current)),b=Math.atan2(Math.sin(pitch.current),Math.cos(pitch.current)),start=performance.now(),duration=still.matches?0:Math.abs(to-origin)*3030+520
   function tick(now){
    const u=duration?clamp((now-start)/duration):1,f=.26*u+.74*u*u*(3-2*u)
    yaw.current=a*(1-f);pitch.current=b*(1-f);update(origin+(to-origin)*f)
    if(u<1)frame.current=requestAnimationFrame(tick)
    else goal.current=null
   }
   frame.current=requestAnimationFrame(tick)
 }
 const stopDrag=()=>{hand.current=null}
 const orbit={
  onDoubleClick:()=>animate(value.current),
  onPointerDown(e){
   if(!e.isPrimary||e.button)return
   const el=e.currentTarget
   hand.current={id:e.pointerId,x:e.clientX,y:e.clientY,
    horizontal:2*Math.PI/Math.max(1,el.parentElement.clientWidth),
    vertical:Math.PI/Math.max(1,el.clientHeight)}
   grip(e)
  },
  onPointerMove(e){
   const h=hand.current
   if(!h||h.id!==e.pointerId)return
   const x=e.clientX-h.x,y=e.clientY-h.y
   if(!h.orbit){
    if(Math.hypot(x,y)<(e.pointerType==='touch'?6:3))return
    if(e.pointerType==='touch'&&e.currentTarget===ref.current&&Math.abs(y)>Math.abs(x))return
    cancel();h.orbit=true;h.a=yaw.current;h.b=pitch.current
   }
   // Elevation and azimuth share the same starting pose. Neither is
   // derived from the other or from the previous pointer sample.
   yaw.current=h.a+x*h.horizontal
   pitch.current=h.b-y*h.vertical
   paint.current()
  },
  onLostPointerCapture:stopDrag,onPointerCancel:stopDrag,onPointerUp:stopDrag
 }
 const latched=progress>=.735&&progress<=.76
 const status=progress<.02?tr('Fustella','Dieline'):progress<.416?tr('Montaggio','Assembly'):
  progress<.554?tr('Inserto sagomato','Fitted insert'):progress<.689?tr('Inserimento','Insertion'):
  latched?tr('Paio inserito','Pair in place'):progress<.735?tr('Fissaggio','Securing'):progress<.98?tr('Chiusura','Closing'):tr('Confezione chiusa','Box closed')
 return <div className="shoe-pack" aria-busy={!loaded} data-drawn={loaded?'':undefined}>
  <canvas key={String(fallback)+String(resident)} ref={ref} aria-label={tr('Scatola automontante Memento OFF in 3D','Memento OFF self-locking mailer in 3D')} tabIndex={0}
   {...orbit}
   aria-description={tr('Trascina sulla scatola o usa i tasti freccia per ruotare. Home ricentra la vista.','Drag on the box or use the arrow keys to rotate. Home resets the view.')}
   onKeyDown={e=>{
    if(e.key==='Home'){e.preventDefault();animate(value.current);return}
    const dir={ArrowLeft:[-.2,0],ArrowRight:[.2,0],ArrowUp:[0,.2],ArrowDown:[0,-.2]}[e.key]
    if(dir){e.preventDefault();cancel();yaw.current+=dir[0];pitch.current+=dir[1];paint.current()}
   }}
  />
  <div ref={hit} className="pack-orbit" aria-hidden="true" {...orbit}/>
  <canvas ref={plane} className="die-ink" aria-hidden="true"/>
  <div className="pack-dock">
   <div className="pack-tools">
    <Scrub min={0} max={1} step={.001} value={progress} style={{'--pos':progress*100+'%'}} aria-label={tr('Monta la scatola','Assemble box')} aria-valuetext={status+' · '+Math.round(progress*100)+'%'} onValue={p=>{cancel();update(p)}}/>
    <div className="pack-presets">
     <Button id="flat" label={tr('Fustella stampata','Printed dieline')} active={progress<.03} on={()=>animate(0)}/>
     <Button id="openbox" label={tr('Confezione aperta con le due scarpe','Open box with both shoes')} active={latched} on={()=>animate(openPose)}/>
     <Button id="cube" label={tr('Scatola chiusa','Closed box')} active={progress>.97} on={()=>animate(1)}/>
     <Button id="sparkles" className="pack-remix" label={tr('Genera una nuova grafica','Generate new artwork')} on={remix}>
      <svg key={edition} className="lu-i" viewBox="0 0 24 24" aria-hidden="true"><use href="#lu-s-sparkles"/></svg>
     </Button>
     <Button id="again" className="pack-reset" label={tr('Ripristina la vista','Reset view')} on={()=>animate(value.current)}/>
    </div>
    <span className="sr-only" aria-live="polite">{edition>0?tr('Nuova grafica applicata, variante ','New artwork applied, variation ')+edition:''}</span>
  </div></div>
 </div>
}
