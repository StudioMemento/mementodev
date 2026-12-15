import {useState,useRef,useEffect} from 'react'
import {scents,bottle} from './media'
import {Button,still,clamp,tr} from './ui'
import {paintBox} from './carton'
import {boardTexture} from './paper'
export default function Pack({active}){
 const cn=useRef(),stock=useRef(null),value=useRef(0),frame=useRef(),grab=useRef()
 const [index,choose]=useState(2),[at,set]=useState(0),[run,running]=useState(false)
 const stop=()=>{cancelAnimationFrame(frame.current);running(false)}
 function update(n){
   n=clamp(n);value.current=n;set(n)
   paintBox(cn.current,stock.current,n)
 }
 function foldTo(end){
  stop()
  const origin=value.current
  if(still.matches||origin===end)return update(end)
  const start=performance.now(),duration=4300*Math.abs(end-origin)
  running(true)
  function tick(now){
   const f=clamp((now-start)/duration)
   update(f>=1?end:origin+(end-origin)*f)
   if(f<1)frame.current=requestAnimationFrame(tick)
   else running(false)
  }
  frame.current=requestAnimationFrame(tick)
 }
 useEffect(()=>{
  let dead=false
  const image=new Image()
  image.onload=()=>{if(dead)return;stock.current=boardTexture(image,index);paintBox(cn.current,stock.current,value.current)}
  image.src=scents[index].src
  return ()=>{dead=true}
 },[index])
 useEffect(()=>{
  const surface=cn.current
  const observer=new ResizeObserver(([entry])=>{
   const rect=entry.contentRect
   const pixel=Math.min(2,devicePixelRatio,1640/Math.max(1,rect.width))
   surface.width=Math.round(rect.width*pixel);surface.height=Math.round(rect.height*pixel)
   paintBox(surface,stock.current,value.current)
  })
  observer.observe(surface)
  return ()=>{observer.disconnect();cancelAnimationFrame(frame.current)}
 },[])
 useEffect(()=>{if(!active)stop()},[active])
 return <div className={'lu-pack v'+index+(at>=1?' packed':'')} style={{'--hue':['#d47722','#926acd','#969334'][index]}}>
   <div className="lu-tabletop" onPointerDown={e=>{if(e.isPrimary&&!e.button){e.currentTarget.setPointerCapture(e.pointerId);grab.current={x:e.clientX,from:at}}}}
     onPointerMove={e=>{const a=grab.current;if(!a||!e.isPrimary)return
       const delta=e.clientX-a.x
       if(Math.abs(delta)>6||a.moved){a.moved=true;stop();update(a.from+delta/(e.currentTarget.clientWidth*.68))}}}
     onPointerCancel={()=>grab.current=null} onPointerUp={()=>{if(grab.current&&!grab.current.moved){if(run)stop();else foldTo(at>=1?0:1)}grab.current=null}}>
    <svg viewBox="0 0 290 44" aria-label="Auren"><use href="#lu-s-aurenlogo"/></svg>
    <canvas ref={cn} aria-hidden="true"/>
    {at>=1&&<div className="lu-flacon"><img src={bottle} alt={tr('Profumo Auren','Auren fragrance')}/></div>}
   </div>
   <div className="lu-tools lu-papers">{scents.map((s,i)=><Button key={i} active={i===index} label={tr(s.name,s.en)} on={()=>choose(i)}><img alt="" src={s.src}/></Button>)}</div>
   <div className="lu-tools lu-fold">
    <Button id="flat" label={tr('Apri la fustella','Unfold box')} on={()=>foldTo(0)} active={at===0}/>
    <input className="lu-range" type="range" min="0" max="1000" value={Math.round(at*1000)} style={{'--pos':at*100+'%'}} aria-label={tr('Montaggio della scatola','Box assembly')} onChange={e=>{stop();update(e.target.value/1000)}}/>
    <Button id="cube" label={tr('Chiudi la scatola','Close box')} on={()=>foldTo(1)} active={at===1}/>
    <Button id={run?'pause':at===1?'again':'play'} className="lu-round" label={run?tr('Pausa','Pause'):at===1?tr('Riapri','Reopen'):tr('Avvia montaggio','Start folding')} on={()=>run?stop():foldTo(at===1?0:1)}/>
   </div>
 </div>
}
