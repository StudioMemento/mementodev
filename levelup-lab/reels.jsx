import {useEffect,useRef,useState,useLayoutEffect} from 'react'
import {createPortal} from 'react-dom'
import {tr,Icon} from './ui'
import {reels} from './media'
import {Slider} from '../public/js/slider.mjs'

// A single video follows the actual front face, including cloned loop slots.
// All starts are inline and muted. Sound is enabled only by a user gesture.
export function Shorts({active}){
 const [index,select]=useState(0),[screen,project]=useState(null)
 const [muted,mute]=useState(true),[paused,pause]=useState(false),[error,fail]=useState(false)
 const rail=useRef(),deck=useRef(),player=useRef(),progress=useRef()
 const item=reels[index]
 const label=step=>step<0?tr('Reel precedente','Previous reel'):tr('Reel successivo','Next reel')
 const play=video=>{
  video.play().catch(e=>{
   if(player.current!==video||e.name==='AbortError')return
   if(!video.muted){video.muted=true;mute(true);play(video);return}
   pause(true)
  })
 }
 function toggle(){
  const video=player.current
  if(!video)return
  if(video.error){fail(false);video.load()}
  if(video.paused)play(video)
  else video.pause()
 }
 function sound(){
  const video=player.current
  if(!video)return
  video.muted=!video.muted
  mute(video.muted)
 }
 const nav=step=><button type="button" className="short-skip lu-btn glass-key" data-no-swipe="" aria-controls="shorts-deck"
  aria-label={label(step)} onClick={()=>deck.current?.step(step)}>
   <svg viewBox="0 0 24 24" aria-hidden="true"><path d={step<0?'M15.5 3.5 7 12l8.5 8.5':'M8.5 3.5 17 12l-8.5 8.5'}/></svg>
 </button>
 useLayoutEffect(()=>{
   function center(i){
    const face=rail.current.querySelector('.short-frame[data-active=true] .short-front')
    select(i);project(face)
   }
   const slider=new Slider(rail.current,{
    cards:':scope > .short-rail > .short-frame',
    // Do not reparent the playing element at the midpoint of a drag.
    onOpen:toggle,onCommit:center
   })
   deck.current=slider
   center(slider.active)
   return ()=>{slider.destroy();deck.current=null}
 },[])
 useLayoutEffect(()=>{
  const el=player.current
  if(!el)return
  mute(true);pause(false);fail(false)
  el.muted=el.defaultMuted=true
  el.playsInline=true
  const reveal=()=>{if(player.current===el)el.setAttribute('data-decoded','')}
  const frame=el.requestVideoFrameCallback?.(reveal)
  if(frame==null)el.addEventListener('loadeddata',reveal,{once:true})
  el.src=item.src
  play(el)
  return ()=>{
   if(frame!=null)el.cancelVideoFrameCallback?.(frame)
   el.removeEventListener('loadeddata',reveal)
   el.removeAttribute('data-decoded')
   el.pause()
   el.removeAttribute('src')
   el.load()
  }
 },[active,screen,item])
 const action=error?tr('Riprova','Retry'):paused?tr('Riproduci','Play'):tr('Pausa','Pause')
 useEffect(()=>{
  if(!screen)return
  const key=screen.querySelector('.short-toggle')
  key.setAttribute('aria-label',action+' · '+item.title)
  return ()=>key.setAttribute('aria-label',item.title)
 },[screen,action,item])
 function tick(e){
  const v=e.currentTarget
  const bar=progress.current
  if(!bar||!(v.duration>0))return
  // Snap back to the start on loop, then let the next update animate.
  bar.style.transitionDuration=v.currentTime<.32?'0s':''
  bar.style.transform='scaleX('+v.currentTime/v.duration+')'
 }
 const audioLabel=muted?tr('Attiva audio','Unmute'):tr('Disattiva audio','Mute')
 return <div className="short-gallery">
  <div id="shorts-deck" ref={rail} className="short-loop" role="region"
   aria-roledescription={tr('Carosello','Carousel')} aria-label="Memento Reel">
   <div className="short-rail">{reels.map((r,i)=>
    <div key={r.key} className="short-frame mm-tab" data-slide={i} role="group" aria-label={r.title}>
     <div className="short-front mm-slide-face">
      <img className="short-diffuse" alt="" draggable="false" decoding="async" data-src={r.cover}/>
      <img className="short-sharp" alt="" draggable="false" decoding="async" data-src={r.cover}/>
      <button type="button" className="short-toggle" data-slide-primary="" aria-label={r.title}/>
     </div><span className="lu-halo" aria-hidden="true"/>
    </div>
   )}</div>
  </div>
  {screen&&active&&createPortal(<>
    <video ref={player} key={item.key} className="short-player" poster={item.cover} muted autoPlay playsInline loop
     preload="auto" disablePictureInPicture aria-label={item.title}
     onTimeUpdate={tick} onPlay={()=>pause(false)} onPlaying={()=>{pause(false);fail(false)}}
     onPause={e=>{if(e.currentTarget===player.current&&e.currentTarget.paused)pause(true)}}
     onError={e=>{if(e.currentTarget===player.current&&e.currentTarget.hasAttribute('src')){fail(true);pause(true)}}}/>
    {paused&&<span className="short-play" aria-hidden="true">
     {error?<b>{tr('Tocca per riprovare','Tap to retry')}</b>:<svg viewBox="0 0 32 32"><path fill="currentColor" d="M10 6 26 16 10 26Z"/></svg>}
    </span>}
    <span className="short-progress" aria-hidden="true"><i ref={progress}/></span>
   </>,screen,item.key)}
  <div className="short-controls">{nav(-1)}
   <button type="button" className="short-skip short-playback lu-btn glass-key" data-no-swipe="" aria-controls="shorts-deck"
    aria-label={action} title={action} onClick={toggle}>
    <Icon id={paused?'play':'pause'}/>
   </button>
   <button type="button" className="short-skip short-sound lu-btn glass-key" data-no-swipe="" aria-controls="shorts-deck"
    aria-label={audioLabel} title={audioLabel} data-muted={muted} onClick={sound}>
    <svg viewBox="0 0 24 24" aria-hidden="true">
     <path d="M3 9h4l5-4v14l-5-4H3Z"/>
     <path d={muted?'M16 9.5l5 5m0-5-5 5':'M15.8 8.7a4.9 4.9 0 0 1 0 6.6M18.5 6a8.6 8.6 0 0 1 0 12'}/>
    </svg>
   </button>
   {nav(1)}</div>
  <span className="sr-only" aria-live="polite" aria-atomic="true">{item.title} · {index+1} / {reels.length}</span>
 </div>
}
