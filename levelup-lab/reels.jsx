import {useEffect,useRef,useState,useLayoutEffect} from 'react'
import {tr,mod,clamp,lite,still} from './ui'
import {horizontal,grip} from './mobile'
import {reels} from './media'

// The five places include one spare at either end. Only the centre decodes video.
export function Shorts({active}){
 const [index,select]=useState(0),[sound,audio]=useState(false),[paused,pause]=useState(lite)
 const clip=useRef(),rail=useRef(),hand=useRef(),timer=useRef(),busy=useRef(false)
 const item=reels[index]
 function move(dx){rail.current.style.transform='translate3d('+dx+'px,0,0)'}
 function go(n){
  if(busy.current)return
  const el=rail.current
  busy.current=true
  el.style.transition=still.matches?'none':'transform 345ms cubic-bezier(.19,.8,.25,1)'
  move(-n*el.firstChild.getBoundingClientRect().width)
  timer.current=setTimeout(()=>{
   el.style.transition='none';busy.current=false
   if(n){select(i=>mod(i+n,reels.length));pause(lite)}
   else move(0)
  },still.matches?0:345)
 }
 useLayoutEffect(()=>{move(0)},[index])
 useEffect(()=>()=>clearTimeout(timer.current),[])
 useEffect(()=>{
  const v=clip.current
  v.muted=!sound
  if(!active||paused){v.pause();return}
  v.play().catch(e=>{if(e.name==='NotAllowedError'){v.muted=true;audio(false);v.play().catch(()=>pause(true))}})
  return ()=>v.pause()
 },[active,index,sound,paused])
 function finish(e){
  const a=hand.current
  if(!a||e.pointerId!==a.id)return
  hand.current=null
  if(a.axis==='x'){
   const drift=e.timeStamp-a.t<85?a.velocity*160*.5:0
   const d=e.clientX-a.x+drift
   go(Math.abs(d)>a.w*.19?-Math.sign(d):0)
  }else if(!a.axis&&Math.abs(e.clientY-a.y)<6){
   if(a.target)go(a.target)
   else pause(p=>!p)
  }
 }
 return <div className="short-loop" role="region" tabIndex={0} aria-roledescription={tr('Carosello','Carousel')} aria-label={'Memento Reel · '+item.title}
 onKeyDown={e=>{if(e.target!==e.currentTarget)return
  if(['ArrowRight','ArrowLeft',' ','Enter'].includes(e.key)){e.preventDefault();if(e.key.startsWith('Arrow'))go(e.key==='ArrowRight'?1:-1);else pause(p=>!p)}}}
 onPointerDown={e=>{
  if(busy.current||!e.isPrimary||e.button||e.target.closest('button'))return
  const r=rail.current.children[2].getBoundingClientRect()
  hand.current={id:e.pointerId,x:e.clientX,y:e.clientY,last:e.clientX,t:e.timeStamp,velocity:0,w:r.width,target:e.clientX<r.left?-1:e.clientX>r.right?1:0}
  grip(e)
 }}
 onPointerMove={e=>{const a=hand.current;if(!horizontal(a,e))return
  a.velocity=.5*a.velocity+.5*(e.clientX-a.last)/Math.max(1,e.timeStamp-a.t)
  a.last=e.clientX;a.t=e.timeStamp;move(clamp(e.clientX-a.x,-a.w,a.w))}}
 onPointerUp={finish} onPointerCancel={()=>{if(hand.current?.axis==='x')go(0);hand.current=null}}>
 <div ref={rail} className="short-rail">{[-2,-1,0,1,2].map(n=>{
  const r=reels[mod(index+n,reels.length)]
  return <div key={n} className="short-frame" data-center={n===0?'':undefined}>
   <img alt="" draggable="false" src={r.cover}/>
   {n===0&&<><video ref={clip} poster={item.cover} src={item.video} playsInline loop muted={!sound} preload="metadata" aria-label={item.title}/>
   <button type="button" className="short-audio" aria-pressed={sound} aria-label={sound?tr('Disattiva audio','Mute'):tr('Attiva audio','Unmute')} onClick={()=>{
    const v=clip.current;v.muted=sound;audio(!sound)
    if(!sound){pause(false);v.play().catch(()=>audio(false))}
   }}><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3 9h4l5-4v14l-5-4H3Z"/><path d={sound?'M15 8q4 4 0 8M18 5q7 7 0 14':'m16 9 6 6m0-6-6 6'}/></svg></button></>}
  </div>
 })}</div></div>
}
