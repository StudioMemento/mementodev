import {useEffect,useRef,useState} from 'react'
import {useRendererLifetime,useStageResize,Button,Scrub,clamp,still,tr} from './ui'
import {horizontal,grip,whenRested} from './mobile'
import {fold,viewWidth,assembly,openPose} from './carton'
import {layIn} from './inlay-flat'

import {branding as printPanel,design} from './print'
import {kraft,inlays} from './media'
const stock={}
function branding(ctx,w,h,face,inside,look){
 printPanel(ctx,w,h,face,inside,0,stock,look)
}
async function loadStock(){
 if(stock.kraft)return
 const img=new Image()
 img.src=kraft;await img.decode();stock.kraft=img
}
function draw(canvas,p,print,yaw,pitch,printShoe,look){
 const pose=assembly(p),t=pose.fold
 const ctx=canvas.getContext('2d'),W=canvas.width,H=canvas.height
 const faces=fold(t,yaw,false,pitch)
 const scale=W/viewWidth(canvas,t,faces)
 const project=([x,y])=>[W/2+x*scale,H/2+y*scale]
 ctx.clearRect(0,0,W,H)
 for(const f of faces){
  const [a,b,c,d]=f.p.map(project)
  const u=[b[0]-a[0],b[1]-a[1]],v=[d[0]-a[0],d[1]-a[1]]
  const det=u[0]*v[1]-u[1]*v[0]
  if(Math.abs(det)<.01)continue
  const inside=det>0&&!print
  const path=new Path2D()
  path.moveTo(...a);path.lineTo(...b);path.lineTo(...c);path.lineTo(...d);path.closePath()
  const main=f.id==='main',ear=['ear','dust','tongue'].includes(f.id)
  const grad=ctx.createLinearGradient(...a,...c)
  const colors=inside?['#ba9978','#957457']:ear?['#272728','#171719']:main?['#535356','#131314']:f.id==='front'?['#404042','#212123']:['#2a2a2c','#151517']
  grad.addColorStop(0,colors[0]);grad.addColorStop(1,colors[1])
  ctx.fillStyle=grad;ctx.fill(path)
  ctx.lineWidth=Math.max(.85,W/1200);ctx.strokeStyle='#ffffff31';ctx.stroke(path)
  if(!ear){
   ctx.save();ctx.clip(path)
   const h=f.id==='main'?500:f.id==='label'||f.id==='right'?1550:300
   ctx.setTransform(u[0]/1000,u[1]/1000,v[0]/h,v[1]/h,...a)
   if(det<0){ctx.translate(0,h);ctx.scale(1,-1)}
   if(!inside&&['label','right'].includes(f.id)){
    if(f.id==='label'){ctx.translate(1000,0);ctx.rotate(Math.PI/2)}
    else{ctx.translate(0,h);ctx.rotate(-Math.PI/2)}
    branding(ctx,h,1000,f,false,look)
   }else branding(ctx,1000,h,f,inside,look)
   ctx.restore()
  }
  if(f.key===0)layIn(ctx,f,pose,scale,project,printShoe)
 }
 if(t<.19)return faces.map(f=>({...f,p:f.p.map(project)}))
}
// Project the real hinges onto the ink layer. No perimeter strokes.
function dieline(el,faces,progress){
 const ctx=el.getContext('2d'),d=el.width/Math.max(el.clientWidth,1)
 ctx.clearRect(0,0,el.width,el.height)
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
export default function Pack({active,selected}){
 const watch=useStageResize(active)
 const tone=selected[0]
 const look=useRef(),sequence=useRef(0)
 const [edition,setEdition]=useState(0)
 function remix(){
  if(!sequence.current)sequence.current=1+Math.floor(Math.random()*1000000)
  look.current=design(++sequence.current)
  board?.view?.reprint(look.current)
  setEdition(n=>n+1)
  paint.current()
 }
 const [board,attach]=useState(null),[loaded,mark]=useState(false)
 const goal=useRef(null),side=useRef(),applied=useRef(-1),first=useRef(true)
 const plane=useRef(),pitch=useRef(0),ref=useRef(),hand=useRef(),value=useRef(still.matches?openPose:.416),yaw=useRef(0),frame=useRef(),paint=useRef(()=>{}),[progress,set]=useState(value.current)
 const [fallback,switchTo2D]=useState(()=>!!navigator.connection?.saveData)
 const [resident,keep]=useState(active)
 useEffect(()=>{if(active)keep(true)},[active])
 useRendererLifetime(active,()=>{attach(null);mark(false);keep(false)})
 useEffect(()=>{
  if(!resident)return
  let dead=false,view,ro,scheduled=0
  const el=ref.current
  const lost=e=>{e.preventDefault();switchTo2D(true)}
  el.addEventListener('webglcontextlost',lost)
  function init(v){
   if(dead){v?.destroy();return}
   view=v;applied.current=-1;mark(false);attach({view:v})
   el.dataset.engine=v?'webgl':'canvas'
   const drawNow=()=>{
    scheduled=0
    const p=value.current
    const faces=view?view.render(p,yaw.current,pitch.current):draw(el,p,false,yaw.current,pitch.current,side.current,look.current)
    if(faces||plane.current.dataset.ink){
      dieline(plane.current,faces,assembly(p).fold)
      plane.current.dataset.ink=faces?'on':''
    }
   }
   paint.current=()=>{if(!scheduled)scheduled=requestAnimationFrame(drawNow)}
   const resize=()=>{
    const r=Math.min(devicePixelRatio,el.clientWidth<600?1.6:1.75,1320/el.clientWidth)
    const w=Math.max(1,Math.round(el.clientWidth*r)),h=Math.max(1,Math.round(el.clientHeight*r))
    plane.current.width=w;plane.current.height=h
    if(view)view.resize(w,h);else {el.width=w;el.height=h}
    drawNow()
   }
   ro=watch(resize);ro.observe(el);resize()
  }
  const cancelStart=whenRested(()=>loadStock().catch(()=>{}).then(async()=>{
    if(dead)return
    if(fallback){init(null);return}
    const m=await import('./board')
    if(!dead)init(m.makeBoard(el,branding,stock.kraft,look.current))
  }).catch(()=>{if(!dead)switchTo2D(true)}))
  return ()=>{dead=true;cancelStart();el.removeEventListener('webglcontextlost',lost);ro?.disconnect();view?.destroy();cancelAnimationFrame(scheduled);paint.current=()=>{}}
 },[fallback,resident])
 useEffect(()=>{
   if(!board||!active||applied.current===tone)return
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
     if(first.current&&!still.matches&&!navigator.connection?.saveData){
       value.current=.416
       animate(openPose)
     }
     if(first.current&&(still.matches||navigator.connection?.saveData))update(openPose)
     first.current=false
     paint.current()
   }
   load().catch(()=>{if(!stale){if(board.view)switchTo2D(true);else mark(true)}})
   return()=>{stale=true}
 },[board,active,tone])
 function cancel(){goal.current=null;cancelAnimationFrame(frame.current)}
 useEffect(()=>{
   // An interrupted automatic move should never leave the product floating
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
   const origin=value.current,a=yaw.current,b=pitch.current,start=performance.now(),duration=still.matches?0:Math.abs(to-origin)*3030+520
   function tick(now){
    const u=duration?clamp((now-start)/duration):1,f=.26*u+.74*u*u*(3-2*u)
    yaw.current=a*(1-f);pitch.current=b*(1-f);update(origin+(to-origin)*f)
    if(u<1)frame.current=requestAnimationFrame(tick)
    else goal.current=null
   }
   frame.current=requestAnimationFrame(tick)
 }
 const latched=progress>=.735&&progress<=.76
 const status=progress<.02?tr('Fustella','Dieline'):progress<.416?tr('Montaggio','Assembly'):
  progress<.554?tr('Inserto sagomato','Fitted insert'):progress<.689?tr('Inserimento','Insertion'):
  latched?tr('Paio inserito','Pair in place'):progress<.735?tr('Fissaggio','Securing'):progress<.98?tr('Chiusura','Closing'):tr('Confezione chiusa','Box closed')
 return <div className="shoe-pack" data-drawn={loaded?'':undefined}>
  <canvas key={String(fallback)+String(resident)} ref={ref} aria-label={tr('Scatola automontante Memento OFF in 3D','Memento OFF self-locking mailer in 3D')} tabIndex={0}
   onDoubleClick={()=>animate(value.current)}
   onKeyDown={e=>{
    if(e.key==='Home'){e.preventDefault();animate(value.current);return}
    const dir={ArrowLeft:[.2,0],ArrowRight:[-.2,0],ArrowUp:[0,.2],ArrowDown:[0,-.2]}[e.key]
    if(dir){e.preventDefault();cancel();yaw.current+=dir[0];pitch.current+=dir[1];paint.current()}
   }}
   onPointerDown={e=>{if(e.isPrimary&&!e.button){hand.current={id:e.pointerId,x:e.clientX,y:e.clientY,a:yaw.current,b:pitch.current};grip(e)}}}
   onPointerMove={e=>{const h=hand.current
    if(!h||h.id!==e.pointerId||e.pointerType==='touch'&&!horizontal(h,e))return
    // A vertical page scroll across the window must not pause assembly.
    if(!h.orbit){
     if(Math.hypot(e.clientX-h.x,e.clientY-h.y)<3)return
     cancel();h.orbit=true;h.a=yaw.current;h.b=pitch.current
    }
    yaw.current=h.a-(e.clientX-h.x)*Math.PI*2/e.currentTarget.clientWidth
    pitch.current=h.b-(e.clientY-h.y)*Math.PI/e.currentTarget.clientHeight
    paint.current()
   }}
   onLostPointerCapture={()=>hand.current=null}
   onPointerCancel={()=>hand.current=null} onPointerUp={()=>hand.current=null}/>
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
    </div>
    <span className="sr-only" aria-live="polite">{edition>0?tr('Nuova grafica applicata, variante ','New artwork applied, variation ')+edition:''}</span>
  </div></div>
 </div>
}
