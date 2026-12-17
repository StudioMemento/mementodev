import {useEffect,useRef,useState,useLayoutEffect} from 'react'
import {tr,lite} from './ui'
import {reels} from './media'
import {Slider,bindDots} from '../public/js/slider.mjs'

// The same deck as Services and Portfolio. Stick to posters while the deck
// is moving and only change the movie when the spring comes to rest.
export function Shorts({active}){
 const [index,select]=useState(0),[sound,audio]=useState(false),[paused,pause]=useState(lite)
 const clip=useRef(),rail=useRef(),dots=useRef(),deck=useRef(),last=useRef(0)
 const item=reels[index],audible=sound&&item.hasAudio
 useLayoutEffect(()=>{
   const slider=new Slider(rail.current,{
    cards:':scope > .short-rail > .short-frame',
    onOpen:()=>pause(p=>!p),
    onCommit:i=>{
     if(last.current===i)return
     last.current=i;select(i);pause(lite)
    }
   })
   slider.onSettle=bindDots(dots.current,slider,{state:'aria-current',signal:slider.controller.signal})
   deck.current=slider
   return ()=>{slider.destroy();deck.current=null}
 },[])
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
 return <div className="short-gallery">
  <div id="shorts-deck" ref={rail} className="short-loop" data-direct-drag="" role="region"
   aria-roledescription={tr('Carosello','Carousel')} aria-label="Memento Reel">
   <div className="short-rail">{reels.map((r,i)=>
    <div key={r.key} className="short-frame mm-tab" data-slide={i} role="group" aria-label={r.title}>
     <div className="short-front mm-slide-face">
      <img alt="" draggable="false" decoding="async" data-src={r.cover}/>
      <button type="button" className="short-toggle" data-slide-primary="" aria-label={r.title+' · '+(paused?tr('Riproduci','Play'):tr('Pausa','Pause'))}
       />
      {i===index&&<>
       <video ref={clip} poster={item.cover} src={item.video} playsInline loop muted={!audible} preload={active?'metadata':'none'} aria-label={item.title}/>
       {paused&&<span className="short-play" aria-hidden="true"><svg viewBox="0 0 32 32"><path fill="currentColor" d="M8 3 28 16 8 29Z"/></svg></span>}
       {item.hasAudio&&<button type="button" data-no-swipe="" className="short-audio" aria-pressed={sound}
        aria-label={sound?tr('Disattiva audio','Mute'):tr('Attiva audio','Unmute')} onClick={()=>{
         const v=clip.current;v.muted=sound;audio(!sound)
         if(!sound){pause(false);v.play().catch(()=>audio(false))}
       }}><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3 9h4l5-4v14l-5-4H3Z"/><path d={sound?'M15 8q4 4 0 8M18 5q7 7 0 14':'m16 9 6 6m0-6-6 6'}/></svg></button>}
      </>}
     </div>
    </div>
   )}</div>
   {[-1,1].map(n=><button key={n} type="button" className="rail-arrow" data-step={n} data-no-swipe="" aria-controls="shorts-deck"
     aria-label={n<0?tr('Reel precedente','Previous reel'):tr('Reel successivo','Next reel')}
     onClick={()=>deck.current?.step(n)}>
     <span className="mm-chevron mm-ink-mark rail-chevron" data-chevron={n<0?'left':'right'} aria-hidden="true"/>
    </button>)}
  </div>
  <nav ref={dots} className="carousel-controls" aria-label={tr('Scegli un reel','Choose a reel')}>
   {reels.map((r,i)=><button key={r.key} type="button" data-dot={i} aria-label={r.title} aria-current={i===index} aria-controls="shorts-deck"><span/></button>)}
  </nav>
  <span className="sr-only" aria-live="polite" aria-atomic="true">{item.title} · {index+1} / {reels.length}</span>
 </div>
}
