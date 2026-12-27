import {handheld,scrolling,whenRested,horizontal,grip} from './mobile'
import {useEffect,useRef,useState,useLayoutEffect} from 'react'
export const en=document.documentElement.lang.startsWith('en')
export const tr=(it,eng)=>en?eng:it
export const clamp=(n,min=0,max=1)=>Math.min(max,Math.max(min,n))
export const mod=(a,n)=>(a%n+n)%n
export const still=matchMedia('(prefers-reduced-motion: reduce)')
export const lite=still.matches||!!navigator.connection?.saveData
export function Icon({id}){
 return <svg viewBox="0 0 24 24" className="lu-i" aria-hidden="true"><use href={'#lu-s-'+id}/></svg>
}
export function Button({id,label,active,on,className='',children,...attrs}){
 return <button type="button" className={'lu-btn '+className} aria-label={label} title={label} aria-pressed={active} onClick={on} {...attrs}>
 {children||<Icon id={id}/>}</button>
}
export function Logo(){return <svg className="lu-logo" viewBox="0 0 121 142" aria-hidden="true"><use href="#lu-s-mmt" fill="currentColor"/></svg>}
export function Phone({children,className=''}){
 return <div className={'lu-phone '+className}><i className="lu-buttons"/><div className="lu-glass">{children}<span className="lu-island"/></div></div>
}
// A native range seeks on touch-down, before the browser knows whether the
// gesture will scroll. Keep the input for desktop, keyboard and accessibility.
export function Scrub({inputRef,onValue,className='lu-range',...attrs}){
 const drag=useRef(null)
 const abort=()=>{cancelAnimationFrame(drag.current?.frame);drag.current=null}
 useEffect(()=>abort,[])
 function setAt(a,x){
   const el=a.el
   const min=Number(el.min||0),max=Number(el.max||100),step=Number(el.step||1)
   const f=clamp((x-a.left-5.5)/Math.max(1,a.width-11))
   const value=clamp(+(min+Math.round(f*(max-min)/step)*step).toFixed(5),min,max)
   if(el.valueAsNumber!==value)onValue(value)
 }
 return <span className="lu-scrub"
  onPointerDown={e=>{
   if(e.target!==e.currentTarget||!e.isPrimary||e.button)return
   const el=e.currentTarget.firstElementChild
   const {left,width}=el.getBoundingClientRect()
   drag.current={id:e.pointerId,x:e.clientX,y:e.clientY,left,width,el};grip(e)
  }}
  onPointerMove={e=>{
   const a=drag.current
   if(!horizontal(a,e))return
   a.last=e.clientX
   if(!a.frame)a.frame=requestAnimationFrame(()=>{a.frame=0;setAt(a,a.last)})
  }}
  onPointerUp={e=>{
   const a=drag.current
   if(!a||e.pointerId!==a.id)return
   horizontal(a,e)
   if(a.axis!=='y')setAt(a,e.clientX)
   abort()
  }}
  onPointerCancel={abort} onLostPointerCapture={abort}>
  <input {...attrs} className={className} ref={inputRef} type="range" onChange={e=>onValue(e.target.valueAsNumber)}/>
 </span>
}
export function useSwipe(step){
 const start=useRef(null),until=useRef(0)
 return {
  onPointerDown(e){if(e.isPrimary&&!e.button){until.current=0;start.current={x:e.clientX,y:e.clientY,id:e.pointerId}}},
  onPointerMove(e){const a=start.current;if(horizontal(a,e))grip(e)},
  onPointerUp(e){const a=start.current; start.current=null;if(!horizontal(a,e))return
   if(Math.abs(e.clientX-a.x)>26){until.current=performance.now()+360;step(e.clientX<a.x?1:-1)}},
  onPointerCancel(){start.current=null},
  onClickCapture(e){if(e.detail&&performance.now()<until.current){e.preventDefault();e.stopPropagation()}}
 }
}
// Two budgets: mount the light DOM ahead of the viewport and prepare its
// render surface closer in. Video and animation run only in the viewport.
export function useVisibility(node){
 const [near,arm]=useState(false),[active,show]=useState(false),[warm,prime]=useState(false)
 useEffect(()=>{
  if(!('IntersectionObserver' in window)){arm(true);prime(true);show(true);return}
  const name=node.dataset.lab
  const heavy=['modello','montaggio','packaging','menu-food'].includes(name)
  const threshold=name==='shorts'?.49:.06
  let inView=false,close=false,cancel=()=>{}
  const approach=new IntersectionObserver(([e])=>{
   if(e.isIntersecting){approach.disconnect();arm(true)}
  },{rootMargin:Math.round(innerHeight*(navigator.connection?.saveData ? .45 : 1.65))+'px 0px'})
  const engage=()=>{
   if(document.hidden)return
   arm(true)
   if(heavy&&(close||inView))prime(true)
   if(inView)show(true)
  }
  function update(){
   cancel()
   if(!inView||document.hidden)show(false)
   if(document.hidden||!(inView||close))prime(false)
   if(document.hidden||!(inView||close))return
   // Re-entering the editor during a long flick must also restart its clock.
   if(name==='montaggio'&&inView)engage()
   else if(heavy||name==='shorts')cancel=whenRested(engage)
   else engage()
  }
  const prep=heavy&&!navigator.connection?.saveData?new IntersectionObserver(([e])=>{
   if(close===e.isIntersecting)return
   close=e.isIntersecting
   if(close)arm(true)
   update()
  },{rootMargin:Math.round(Math.min(900,.85*innerHeight))+'px 0px'}):null
  const visible=new IntersectionObserver(([e])=>{
   const height=Math.min(e.boundingClientRect.height,e.rootBounds?.height||innerHeight)
   const hit=e.isIntersecting&&e.intersectionRect.height>=threshold*height
   if(hit===inView)return
   inView=hit
   if(hit)arm(true)
   update()
  },{threshold:[0,.015,.03,.06,.12,.25,.32,.4,.49,.7,1]})
  // The idle queue may mount the controls before the viewport approaches.
  // Never create a render surface or start playback from this event.
  function prepare(){approach.disconnect();arm(true)}
  node.addEventListener('levelup:prepare',prepare)
  if(node.dataset.prepared)prepare()
  else approach.observe(node)
  visible.observe(node);prep?.observe(node)
  function interact(){if(!scrolling()){inView=true;engage()}}
  document.addEventListener('visibilitychange',update)
  node.addEventListener('pointerdown',interact,{passive:true})
  return ()=>{cancel();node.removeEventListener('levelup:prepare',prepare);approach.disconnect();visible.disconnect();prep?.disconnect()
    document.removeEventListener('visibilitychange',update);node.removeEventListener('pointerdown',interact)}
 },[node])
 return {near,active,warm:active||warm}
}
export const goTo=id=>document.getElementById('lu-'+id)?.scrollIntoView({block:'center',behavior:still.matches?'instant':'smooth'})

// During a rotation or window resize, update only the visible renderer.
// Inactive scenes consume the latest size once, on their next activation.
export function useStageResize(active){
 const awake=useRef(active),pending=useRef(null)
 useLayoutEffect(()=>{
   awake.current=active
   if(active&&pending.current){const apply=pending.current;pending.current=null;apply()}
 },[active])
 return callback=>{
   const observer=new ResizeObserver(rows=>{
     if(awake.current)callback(rows)
     else pending.current=()=>callback(rows)
   })
   return {observe:el=>observer.observe(el),disconnect:()=>{pending.current=null;observer.disconnect()}}
 }
}

// A short trip to a neighbouring chapter can reuse the display. If a
// different 3D chapter is actually entered, retire hidden contexts first.
// Two simultaneously visible sections keep their independent controls.
const waitingForRelease=new Set(),inView3D=new Set()
export function useRendererLifetime(active,release){
 const last=useRef(release)
 last.current=release
 useEffect(()=>{
  if(active){
   for(const free of waitingForRelease)free()
   inView3D.add(last)
   return ()=>{inView3D.delete(last)}
  }
  if(inView3D.size||document.hidden){last.current();return}
  let timer
  function cancel(){
   clearTimeout(timer);waitingForRelease.delete(free)
  }
  function free(){cancel();last.current()}
  waitingForRelease.add(free)
  timer=setTimeout(free,handheld.matches?2400:5000)
  return cancel
 },[active])
}
