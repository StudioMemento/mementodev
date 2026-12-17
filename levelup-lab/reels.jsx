import {useEffect,useRef,useState,useLayoutEffect} from 'react'
import {tr,mod,clamp,lite,still} from './ui'
import {horizontal,grip} from './mobile'
import {reels} from './media'
import {sharpChevronPath} from '../public/js/interface-icons.mjs'

// x, z, yaw, scale and exposure, in container units. Only transforms and opacity
// change during a drag. The two hidden slots let the wheel wrap behind the row.
const wide=[[0,0,0,1,1],[31.8,-10,31,.92,1],[48.5,-27,126,.854,.96],[48,-43,158,.74,.46],[0,-53,180,.72,.72]]
const slim=[[0,0,0,1,1],[45.4,-26,62,.81,.98],[69.5,-52,131,.85,.98],[64,-75,160,.73,.6],[0,-70,180,.65,.6]]
export function Shorts({active}){
 const [index,select]=useState(0),[sound,audio]=useState(false),[paused,pause]=useState(lite)
 const clip=useRef(),rail=useRef(),hand=useRef(),frame=useRef(),busy=useRef(false),offset=useRef(0)
 const item=reels[index],count=reels.length
 const audible=sound&&item.hasAudio
 function paint(progress){
  offset.current=progress
  const path=matchMedia('(max-width:767px)').matches?slim:wide
  for(const [i,el] of [...rail.current.children].entries()){
   const d=mod(i-index-progress+count/2,count)-count/2,x=Math.abs(d)
   const step=Math.min(3,Math.floor(x)),t=x-step
   const [u,z,yaw,s,opacity]=path[step].map((v,n)=>v+(path[step+1][n]-v)*t)
   const sign=Math.sign(d)
   el.style.transform='translate3d(calc(-50% + '+(u*sign)+'cqw),-50%,'+z+'cqw) rotateY('+(yaw*sign)+'deg) scale('+s+')'
   el.style.zIndex=String(90-Math.round(19*x))
   el.style.setProperty('--exposure',String(opacity*clamp((2.85-x)/.62)))
  }
 }
 useLayoutEffect(()=>{
   paint(0)
   const r=new ResizeObserver(()=>paint(offset.current));r.observe(rail.current)
   return()=>r.disconnect()
 },[index])
 function go(n){
  if(busy.current)return
  const start=performance.now(),from=offset.current
  const duration=still.matches?0:Math.min(570,225+180*Math.abs(n-from))
  busy.current=true
  function move(now){
   const f=duration?clamp((now-start)/duration):1
   paint(from+(n-from)*(1-(1-f)**3))
   if(f<1){frame.current=requestAnimationFrame(move);return}
   busy.current=false
   if(n){select(i=>mod(i+n,count));pause(lite)}
  }
  frame.current=requestAnimationFrame(move)
 }
 useEffect(()=>()=>cancelAnimationFrame(frame.current),[])
 useEffect(()=>{
  let live=true
  const v=clip.current
  v.muted=!audible
  if(!active||paused){v.pause();return}
  v.play().catch(e=>{
    if(!live||e.name==='AbortError')return
    if(audible&&e.name==='NotAllowedError'){v.muted=true;audio(false)}
    else pause(true)
  })
  return ()=>{live=false;v.pause()}
 },[active,index,sound,paused])
 function finish(e){
  const a=hand.current
  if(!a||e.pointerId!==a.id)return
  hand.current=null
  horizontal(a,e)
  if(a.axis==='x'){
   const drift=e.timeStamp-a.t<85?a.velocity*80:0
   const dx=e.clientX-a.x+drift
   go(Math.abs(dx)>a.w*.17?-Math.sign(dx):0)
  }else if(!a.axis&&Math.abs(e.clientY-a.y)<6){
    if(a.target)go(a.target)
    else pause(p=>!p)
  }
 }
 return <div className="short-loop" role="region" tabIndex={0} aria-roledescription={tr('Carosello','Carousel')} aria-label={'Memento Reel · '+item.title}
 onKeyDown={e=>{if(e.target!==e.currentTarget&&!e.key.startsWith('Arrow'))return
  if(['ArrowRight','ArrowLeft',' ','Enter'].includes(e.key)){e.preventDefault();if(e.key.startsWith('Arrow'))go(e.key==='ArrowRight'?1:-1);else pause(p=>!p)}}}
 onPointerDown={e=>{
  if(busy.current||!e.isPrimary||e.button||e.target.closest('button'))return
  const r=rail.current.children[index].getBoundingClientRect()
  hand.current={id:e.pointerId,x:e.clientX,y:e.clientY,last:e.clientX,t:e.timeStamp,velocity:0,w:r.width,target:e.clientX<r.left?-1:e.clientX>r.right?1:0}
  grip(e)
 }}
 onPointerMove={e=>{const a=hand.current;if(!horizontal(a,e))return
  a.velocity=.5*a.velocity+.5*(e.clientX-a.last)/Math.max(1,e.timeStamp-a.t)
  a.last=e.clientX;a.t=e.timeStamp;paint(clamp((a.x-e.clientX)/a.w,-1,1))}}
 onPointerUp={finish} onLostPointerCapture={()=>{if(hand.current?.axis==='x')go(0);hand.current=null}}
 onPointerCancel={()=>{if(hand.current?.axis==='x')go(0);hand.current=null}}>
 <div ref={rail} className="short-rail">{reels.map((r,i)=>
  <div key={r.key} className="short-frame" data-center={index===i?'':undefined} aria-hidden={i!==index}>
   <div className="short-back"/>
   <div className="short-front">
    <img alt="" draggable="false" src={r.cover}/>
    {i===index&&<><video ref={clip} poster={item.cover} src={item.video} playsInline loop muted={!audible} preload={active?'metadata':'none'} aria-label={item.title}/>
     {paused&&<span className="short-play" aria-hidden="true"><svg viewBox="0 0 32 32"><path fill="currentColor" d="M8 3 28 16 8 29Z"/></svg></span>}
     {item.hasAudio&&<button type="button" className="short-audio" aria-pressed={sound} aria-label={sound?tr('Disattiva audio','Mute'):tr('Attiva audio','Unmute')} onClick={()=>{
      const v=clip.current;v.muted=sound;audio(!sound)
      if(!sound){pause(false);v.play().catch(()=>audio(false))}
     }}><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3 9h4l5-4v14l-5-4H3Z"/><path d={sound?'M15 8q4 4 0 8M18 5q7 7 0 14':'m16 9 6 6m0-6-6 6'}/></svg></button>}</>}
   </div>
  </div>
 )}</div>
 {[-1,1].map(n=><button key={n} type="button" className={'short-step '+(n<0?'prev':'next')}
   aria-label={n<0?tr('Reel precedente','Previous reel'):tr('Reel successivo','Next reel')}
   onClick={()=>go(n)}>
   <svg viewBox="0 0 32 64" aria-hidden="true"><path fill="currentColor" d={sharpChevronPath} transform={n<0?'translate(0 64) rotate(-90)':'translate(32 0) rotate(90)'}/></svg>
 </button>)}
 <span className="sr-only" aria-live="polite" aria-atomic="true">{item.title} · {index+1} / {count}</span>
 </div>
}
