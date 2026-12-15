import {handheld,scrolling,horizontal,grip} from './mobile'
import {useState,useRef,useEffect} from 'react'
import {scents,finishes} from './media'
import {Button,Scrub,still,clamp,tr} from './ui'
import {paintBox} from './carton'
import {boardTexture} from './paper'
export default function Pack({active,scent:index,variant:choose}){
 const view=useRef(),pose=useRef({yaw:0,pitch:0,flip:false}),theme=useRef(0),flat=useRef(),[fallback,useFlat]=useState(true)
 const cn=useRef(),stock=useRef(null),value=useRef(0),frame=useRef(),grab=useRef()
 const imageReady=useRef(false),bottle=useRef(),pending=useRef(0)
 const [at,set]=useState(0),[run,running]=useState(false)
 const stop=()=>{cancelAnimationFrame(frame.current);running(false)}
 function draw(){
   const {yaw,pitch,flip}=pose.current
   view.current?.render(value.current,yaw,pitch,flip)
   if(!view.current&&flat.current&&stock.current)paintBox(flat.current,stock.current,value.current,yaw,pitch,flip,bottle.current)
 }
 function update(n){
   n=clamp(n);value.current=n;set(n)
   draw()
 }
 function foldTo(end){
  stop()
  pose.current={yaw:0,pitch:0,flip:false}
  const origin=value.current
  if(still.matches||origin===end)return update(end)
  const start=performance.now(),duration=8200*Math.abs(end-origin)
  running(true)
  function tick(now){
   if(scrolling()){running(false);return}
   const f=clamp((now-start)/duration)
   update(f>=1?end:origin+(end-origin)*f)
   if(f<1)frame.current=requestAnimationFrame(tick)
   else running(false)
  }
  frame.current=requestAnimationFrame(tick)
 }
 useEffect(()=>{
  if(!fallback)return
  const image=new Image()
  bottle.current=null
  image.onload=()=>{bottle.current=image;draw()}
  image.src=finishes[index].views[1]
  return ()=>{image.onload=null;bottle.current=null}
 },[index,fallback])
 useEffect(()=>{
  let dead=false
  const image=new Image()
  image.onload=image.onerror=()=>{
    if(dead)return
    stock.current=boardTexture(image,index);theme.current=index
    view.current?.paper(stock.current,index);imageReady.current=true;draw()
    useFlat(!view.current)
  }
  image.src=scents[index].src
  return ()=>{dead=true}
 },[index])
 useEffect(()=>{
  let dead=false
  const surface=cn.current
  const resize=()=>{
   const r=surface.getBoundingClientRect(),scale=Math.min(handheld.matches?1.65:2,devicePixelRatio,(handheld.matches?830:1520)/r.width)
   const w=Math.round(r.width*scale),h=Math.round(r.height*scale)
   if(!w||!h)return
   if(flat.current){flat.current.width=w;flat.current.height=h}
   view.current?.resize(w,h);draw()
  }
  const ro=new ResizeObserver(resize);ro.observe(surface)
  const lost=e=>{
   e.preventDefault();view.current?.destroy();view.current=null;useFlat(true);resize()
  }
  surface.addEventListener('webglcontextlost',lost)
  if(!navigator.connection?.saveData)import('./box-view').then(m=>m.makeCarton(surface)).then(v=>{
   if(dead)return v.destroy()
   view.current=v
   if(stock.current)v.paper(stock.current,theme.current)
   resize();if(imageReady.current)useFlat(false)
  }).catch(()=>{if(!dead){useFlat(true);resize()}})
  return ()=>{dead=true;surface.removeEventListener('webglcontextlost',lost);ro.disconnect();view.current?.destroy();cancelAnimationFrame(frame.current);cancelAnimationFrame(pending.current)}
 },[])
 useEffect(()=>{if(!active)stop()},[active])
 return <div className={'lu-pack v'+index+(at>=1?' packed':'')} style={{'--hue':['#d47722','#926acd','#969334'][index]}}>
   <div className="lu-tabletop" role="group" tabIndex={0} aria-label={tr('Ruota la scatola','Rotate box')}
    onKeyDown={e=>{if(e.key.startsWith('Arrow')){e.preventDefault();stop();pose.current.yaw+=e.key==='ArrowRight'?.2:e.key==='ArrowLeft'?-.2:0;pose.current.pitch+=e.key==='ArrowUp'?.15:e.key==='ArrowDown'?-.15:0;draw()}}}
    onPointerDown={e=>{if(e.isPrimary&&!e.button){grab.current={x:e.clientX,y:e.clientY,id:e.pointerId,w:e.currentTarget.clientWidth,...pose.current}}}}
    onPointerMove={e=>{const a=grab.current;if(!horizontal(a,e))return
     if(!a.drag){a.drag=true;stop();grip(e)}
     pose.current.yaw=a.yaw-(e.clientX-a.x)*6.28/a.w
     pose.current.pitch=clamp(a.pitch+(e.clientY-a.y)*.007,-2.8,2.8);if(!pending.current)pending.current=requestAnimationFrame(()=>{pending.current=0;draw()})}}
    onPointerUp={()=>grab.current=null} onPointerCancel={()=>grab.current=null}>
    <canvas ref={cn} style={{opacity:fallback?0:1}} aria-hidden="true"/><canvas ref={flat} style={{opacity:fallback?1:0}} aria-hidden="true"/>
   </div>
   <div className="lu-tools lu-papers">{scents.map((s,i)=><Button key={i} active={i===index} label={tr(s.name,s.en)} on={()=>choose(i)}><img alt="" src={s.src}/></Button>)}<Button id="loop" label={tr('Capovolgi la scatola','Turn box over')} on={()=>{stop();pose.current={yaw:0,pitch:0,flip:!pose.current.flip};draw()}}/></div>
   <div className="lu-tools lu-fold">
    <Button id="flat" label={tr('Apri la fustella','Unfold box')} on={()=>foldTo(0)} active={at===0}/>
    <Scrub min="0" max="1000" value={Math.round(at*1000)} style={{'--pos':at*100+'%'}} aria-label={tr('Montaggio della scatola','Box assembly')} onValue={n=>{stop();update(n/1000)}}/>
    <Button id="cube" label={tr('Chiudi la scatola','Close box')} on={()=>foldTo(1)} active={at===1}/>
    <Button id={run?'pause':at===1?'again':'play'} className="lu-round" label={run?tr('Pausa','Pause'):at===1?tr('Riapri','Reopen'):tr('Avvia montaggio','Start folding')} on={()=>run?stop():foldTo(at===1?0:1)}/>
   </div>
 </div>
}
