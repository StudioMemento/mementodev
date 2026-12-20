import {useEffect,useRef,useState,useLayoutEffect} from 'react'
import {createPortal} from 'react-dom'
import {tr,Icon} from './ui'
import {reels} from './media'
import {Slider} from '../public/js/slider.mjs'
import {handheld} from './mobile'

// Let WebKit scroll a flat strip of stills. The decoder stays in the same
// fixed window. A single reusable canvas holds the outgoing frame in place
// on its own card until the strip has snapped.
function touchDeck(host,player,select,toggle){
 const track=host.querySelector('.reel-track'),slots=Array.from(track.children)
 const n=reels.length,freeze=document.createElement('canvas')
 freeze.setAttribute('aria-hidden','true')
 let here=n,offset=0,step=0,timer=0,moving=false,down=false,resume=false
 const wrap=i=>(i%n+n)%n
 function align(){
  const stride=slots[1].getBoundingClientRect().left-slots[0].getBoundingClientRect().left
  if(!stride||stride===step)return
  step=stride;offset=step*here;track.scrollLeft=offset
 }
 function start(){
  if(moving)return
  moving=true
  const el=player.current
  resume=!!el&&!el.paused
  if(el?.readyState>=2&&el.hasAttribute('data-decoded')){
   freeze.width=Math.min(720,el.videoWidth);freeze.height=Math.round(freeze.width*el.videoHeight/el.videoWidth)
   try{
    freeze.getContext('2d').drawImage(el,0,0,freeze.width,freeze.height)
    slots[here].append(freeze)
   }catch{freeze.remove()}
  }
  host.dataset.sliding=''
  if(resume)el.pause()
 }
 function settle(){
  clearTimeout(timer)
  if(down||!moving||!step)return
  const next=wrap(Math.round(track.scrollLeft/step)),same=next===wrap(here)
  here=next+n;offset=here*step
  if(Math.abs(track.scrollLeft-offset)>1)track.scrollLeft=offset
  const el=player.current
  if(!same){
   el?.removeAttribute('data-decoded')
   freeze.remove()
   select(next)
  }else if(resume&&el?.paused)el.play().catch(()=>{})
  moving=false
  delete host.dataset.sliding
 }
 function schedule(){
  clearTimeout(timer)
  if(!down)timer=setTimeout(settle,145)
 }
 function scroll(){
  if(!step||(!moving&&Math.abs(track.scrollLeft-offset)<1.5))return
  start();schedule()
 }
 function touch(){down=true;clearTimeout(timer)}
 function lift(){down=false;if(moving)schedule()}
 function advance(dir){
  if(!step||moving)return
  start()
  track.scrollTo({left:offset+dir*step,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'})
  schedule()
 }
 function click(e){
  const card=e.target.closest('button')
  if(!card||moving)return
  const dir=Math.sign(slots.indexOf(card)-here)
  if(dir)advance(dir)
  else toggle()
 }
 const events={scroll,click,touchstart:touch,touchend:lift,touchcancel:lift}
 const observer=new ResizeObserver(align)
 align();observer.observe(slots[here])
 for(const [name,fn] of Object.entries(events))track.addEventListener(name,fn,{passive:true})
 return {step:advance,destroy(){
  observer.disconnect();clearTimeout(timer);freeze.remove()
  for(const [name,fn] of Object.entries(events))track.removeEventListener(name,fn)
 }}
}

export function Shorts({active}){
 const [touch,setTouch]=useState(handheld.matches)
 useEffect(()=>{
  const update=()=>setTouch(handheld.matches)
  handheld.addEventListener('change',update)
  return ()=>handheld.removeEventListener('change',update)
 },[])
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
   if(touch){
    project(rail.current.querySelector('.reel-screen'));select(0)
    const slider=touchDeck(rail.current,player,select,toggle)
    deck.current=slider
    return ()=>{slider.destroy();deck.current=null}
   }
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
 },[touch])
 useLayoutEffect(()=>{
  const el=player.current
  if(!el)return
  mute(true);pause(false);fail(false)
  el.muted=el.defaultMuted=true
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
  el.src=item.src
  play(el)
  return ()=>{
   clearTimeout(fallback)
   if(frame!=null)el.cancelVideoFrameCallback?.(frame)
   el.removeEventListener('loadeddata',decoded)
   el.removeEventListener('playing',decoded)
   el.removeAttribute('data-decoded')
   el.pause()
   if(!touch||!el.isConnected){el.removeAttribute('src');el.load()}
  }
 },[active,screen,item])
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
  const bar=progress.current
  if(!bar||!(v.duration>0))return
  // Snap back to the start on loop, then let the next update animate.
  bar.style.transitionDuration=v.currentTime<.32?'0s':''
  bar.style.transform='scaleX('+v.currentTime/v.duration+')'
 }
 const audioLabel=muted?tr('Attiva audio','Unmute'):tr('Disattiva audio','Mute')
 return <div className="short-gallery">
  <div id="shorts-deck" ref={rail} className={touch?"short-loop native-strip":"short-loop"} role="region"
   aria-roledescription={tr('Carosello','Carousel')} aria-label="Memento Reel">
   {touch?<><div className="reel-track">
    {Array.from({length:3*reels.length},(_,slot)=>{
     const i=slot%reels.length,r=reels[i],center=slot===reels.length+index
     return <button key={slot} type="button" className="reel-poster" aria-hidden={!center} tabIndex={center?0:-1}
      aria-label={center?action+' · '+r.title:r.title} data-slide={i} data-active={center}>
       <img alt="" src={r.cover} decoding="async" draggable="false"/>
     </button>
    })}
   </div><div className="reel-screen"/></>:<div className="short-rail">{reels.map((r,i)=>
    <div key={r.key} className="short-frame mm-tab" data-slide={i} role="group" aria-label={r.title}>
     <div className="short-front mm-slide-face">
      <img className="short-diffuse" alt="" draggable="false" decoding="async" data-src={r.cover}/>
      <img className="short-sharp" alt="" draggable="false" decoding="async" data-src={r.cover}/>
      <button type="button" className="short-toggle" data-slide-primary="" aria-label={r.title}/>
     </div><span className="lu-halo" aria-hidden="true"/>
    </div>
   )}</div>}
  </div>
  {screen&&active&&createPortal(<>
    <video ref={player} key={touch?'mobile':item.key} className="short-player" poster={item.cover} muted autoPlay playsInline loop
     preload="auto" disablePictureInPicture aria-label={item.title}
     onTimeUpdate={tick} onPlay={()=>pause(false)} onPlaying={()=>{pause(false);fail(false)}}
     onPause={e=>{if(e.currentTarget===player.current&&e.currentTarget.paused&&!rail.current?.hasAttribute('data-sliding'))pause(true)}}
     onError={e=>{if(e.currentTarget===player.current&&e.currentTarget.hasAttribute('src')){fail(true);pause(true)}}}/>
    {paused&&<span className="short-play" aria-hidden="true">
     {error?<b>{tr('Tocca per riprovare','Tap to retry')}</b>:<svg viewBox="0 0 32 32"><path fill="currentColor" d="M10 6 26 16 10 26Z"/></svg>}
    </span>}
    <span className="short-progress" aria-hidden="true"><i ref={progress}/></span>
   </>,screen,touch?'mobile':item.key)}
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
