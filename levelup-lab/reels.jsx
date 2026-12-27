import {useEffect,useRef,useState,useLayoutEffect} from 'react'
import {createPortal} from 'react-dom'
import {tr,Icon} from './ui'
import {playbackURL,forgetReel,nativeMedia,mediaBudget} from './reel-cache'
import {reels} from './media'
import {Slider} from '../public/js/slider.mjs'
import {handheld,whenRested} from './mobile'

// Only an explicit choice changes this preference. New cards, responsive
// remounts and autoplay denials must not reset it during this visit.
let quiet=false
export function Shorts({active}){
 const [touch,setTouch]=useState(handheld.matches)
 const [prewarm,finishPrime]=useState(()=>nativeMedia&&mediaBudget()&&!active)
 useEffect(()=>{
  const update=()=>setTouch(handheld.matches)
  handheld.addEventListener('change',update)
  return ()=>handheld.removeEventListener('change',update)
 },[])
 const [index,select]=useState(0),[screen,project]=useState(null)
 const [muted,mute]=useState(quiet),[paused,pause]=useState(false),[error,fail]=useState(false)
 const rail=useRef(),deck=useRef(),player=useRef(),progress=useRef()
 const recent=useRef(null)
 const item=reels[index]
 const label=step=>step<0?tr('Reel precedente','Previous reel'):tr('Reel successivo','Next reel')
 const attempt=useRef(0)
 function setAudio(silent){
  for(const v of rail.current.querySelectorAll('video.short-player')){
   v.defaultMuted=silent
   v.muted=silent
  }
  mute(silent)
 }
 function play(video){
  const token=++attempt.current
  video.play().catch(e=>{
   if(token!==attempt.current||player.current!==video||e.name==='AbortError')return
   if(e.name==='NotAllowedError'&&!video.muted){
    // This is a playback restriction, not a choice to mute later reels.
    setAudio(true)
    play(video)
    return
   }
   pause(true)
  })
 }
 function playbackError(e){
  const video=e.currentTarget
  if(video!==player.current||!video.hasAttribute('src'))return
  // Some embedded browsers only decode from the original media URL.
  if(video.getAttribute('src').startsWith('blob:')){
   forgetReel(item.src)
   video.src=item.src
   play(video)
   return
  }
  fail(true);pause(true)
 }
 function resumeSound(e){
  if(e.target.closest('.short-sound')||quiet||!player.current?.muted)return
  setAudio(false)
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
  quiet=!video.muted
  setAudio(quiet)
 }
 const nav=step=><button type="button" className="short-skip lu-btn glass-key" data-no-swipe="" aria-controls="shorts-deck"
  aria-label={label(step)} onClick={()=>deck.current?.step(step)}>
   <svg viewBox="0 0 24 24" aria-hidden="true"><path d={step<0?'M15.5 3.5 7 12l8.5 8.5':'M8.5 3.5 17 12l-8.5 8.5'}/></svg>
 </button>
 useLayoutEffect(()=>{
   if(touch){
    const slider=new Slider(rail.current,{
      cards:':scope > .reel-track > .reel-poster',linear:true,active:index,
      onOpen:toggle,onCommit:select
    })
    deck.current=slider
    project(null)
    return ()=>{slider.destroy();deck.current=null}
   }
   function center(i){
    const face=rail.current.querySelector('.short-frame[data-active=true] .short-front')
    select(i);project(face)
   }
   const slider=new Slider(rail.current,{
    cards:':scope > .short-rail > .short-frame',active:index,
    // Do not reparent the playing element at the midpoint of a drag.
    onOpen:toggle,onCommit:center
   })
   deck.current=slider
   center(slider.active)
   return ()=>{slider.destroy();deck.current=null}
 },[touch])
 // Before the first visit only, reuse the initial inline player. Browser
 // policy determines how much to buffer. No play, focus or audible output.
 useEffect(()=>{
  if(!prewarm)return
  if(active){finishPrime(false);return}
  const el=touch?rail.current.querySelector('[data-slide="0"] video'):player.current
  if(!el)return
  return whenRested(()=>{
   if(!mediaBudget()||el.hasAttribute('src'))return
   el.preload='auto'
   el.src=reels[0].src
  })
 },[active,screen,touch,prewarm])
 useLayoutEffect(()=>{
  if(!active)return
  // The decoder belongs to its own card. Keep the last paused frame on
  // its neighbour for a reversal, at most two sources even after a fling.
  if(touch){
   const el=rail.current.querySelector('[data-slide="'+index+'"] video')
   if(!el)return
   for(const v of rail.current.querySelectorAll('video[src]')){
    if(v!==el&&v!==recent.current){v.removeAttribute('data-decoded');v.removeAttribute('src');v.load()}
   }
   player.current=el
   recent.current=el
  }
  const el=player.current
  if(!el)return
  setAudio(quiet);pause(false);fail(false)
  el.playsInline=true
  if(progress.current){progress.current.style.transitionDuration='0s';progress.current.style.transform='scaleX(0)'}
  const reveal=()=>{
   if(player.current!==el||el.readyState<2)return
   el.setAttribute('data-decoded','')
  }
  // Register only once the new source has data. On a reused video an
  // earlier registration can be consumed by the outgoing decoder.
  let frame,fallback
  function decoded(){
   if(el.readyState<2||frame!=null)return
   if(!el.requestVideoFrameCallback){reveal();return}
   frame=el.requestVideoFrameCallback(reveal)
   fallback=setTimeout(reveal,145)
  }
  el.addEventListener('loadeddata',decoded,{once:true})
  el.addEventListener('playing',decoded,{once:true})
  const src=playbackURL(item.src)
  if(el.getAttribute('src')!==src)el.src=src
  else decoded()
  play(el)
  return ()=>{
   attempt.current++
   clearTimeout(fallback)
   if(frame!=null)el.cancelVideoFrameCallback?.(frame)
   el.removeEventListener('loadeddata',decoded)
   el.removeEventListener('playing',decoded)
   el.pause()
   if(touch)player.current=null
   else {el.removeAttribute('data-decoded');el.removeAttribute('src');el.load()}
  }
 },[active,screen,item,touch])
 useEffect(()=>{
  if(!touch||active||prewarm)return
  const root=rail.current
  const timer=setTimeout(()=>{
   for(const el of root.querySelectorAll('video[src]')){
    el.removeAttribute('data-decoded');el.removeAttribute('src');el.load()
   }
   recent.current=null
  },4000)
  return ()=>clearTimeout(timer)
 },[touch,active,prewarm])
 const action=error?tr('Riprova','Retry'):paused?tr('Riproduci','Play'):tr('Pausa','Pause')
 useEffect(()=>{
  if(!screen)return
  const key=screen.querySelector('.short-toggle')
  if(!key)return
  key.setAttribute('aria-label',action+' · '+item.title)
  return ()=>key.setAttribute('aria-label',item.title)
 },[screen,action,item])
 function tick(e){
  const v=e.currentTarget
  if(player.current!==v)return
  const bar=progress.current
  if(!bar||!(v.duration>0))return
  // Snap back to the start on loop, then let the next update animate.
  bar.style.transitionDuration=v.currentTime<.32?'0s':''
  bar.style.transform='scaleX('+v.currentTime/v.duration+')'
 }
 const audioLabel=muted?tr('Attiva audio per tutti i reel','Unmute all reels'):tr('Disattiva audio per tutti i reel','Mute all reels')
 return <div className="short-gallery" onClickCapture={resumeSound}>
  <div id="shorts-deck" ref={rail} className={touch?"short-loop reel-strip":"short-loop"} role="region"
   aria-roledescription={tr('Carosello','Carousel')} aria-label="Memento Reel">
   {touch?<div className="reel-track">
    {reels.map((r,i)=><button key={r.key} type="button" className="reel-poster" data-slide={i}
       aria-label={i===index?action+' · '+r.title:r.title}>
       <img alt="" src={r.cover} decoding="async" draggable="false"/>
       <video className="short-player" playsInline loop preload="none" disablePictureInPicture aria-hidden="true"
        onTimeUpdate={tick} onPlaying={e=>{if(player.current===e.currentTarget){pause(false);fail(false)}}}
        onPause={e=>{if(player.current===e.currentTarget&&e.currentTarget.paused)pause(true)}}
        onError={playbackError}/>
       {i===index&&<>
        {paused&&<span className="short-play" aria-hidden="true">
         {error?<b>{tr('Tocca per riprovare','Tap to retry')}</b>:<svg viewBox="0 0 32 32"><path fill="currentColor" d="M10 6 26 16 10 26Z"/></svg>}
        </span>}
        <span className="short-progress" aria-hidden="true"><i ref={progress}/></span>
       </>}
    </button>)}
   </div>:<div className="short-rail">{reels.map((r,i)=>
    <div key={r.key} className="short-frame mm-tab" data-slide={i} role="group" aria-label={r.title}>
     <div className="short-front mm-slide-face">
      <img className="short-diffuse" alt="" draggable="false" decoding="async" fetchPriority="low" src={r.cover}/>
      <img className="short-sharp" alt="" draggable="false" decoding="async" fetchPriority="low" src={r.cover}/>
      <button type="button" className="short-toggle" data-slide-primary="" aria-label={r.title}/>
     </div><span className="lu-halo" aria-hidden="true"/>
    </div>
   )}</div>}
  </div>
  {!touch&&screen&&(active||prewarm)&&createPortal(<>
    <video ref={player} key={item.key} className="short-player" poster={item.cover} playsInline loop
     preload="auto" disablePictureInPicture aria-label={item.title}
     onTimeUpdate={tick} onPlay={()=>pause(false)} onPlaying={()=>{pause(false);fail(false)}}
     onPause={e=>{if(e.currentTarget===player.current&&e.currentTarget.paused)pause(true)}}
     onError={playbackError}/>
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
