import {useEffect,useRef,useState,useLayoutEffect} from 'react'
import {createPortal} from 'react-dom'
import {tr} from './ui'
import {reels} from './media'
import {Slider} from '../public/js/slider.mjs'

export function Shorts({active}){
 const [index,select]=useState(0),[screen,project]=useState(null)
 const rail=useRef(),deck=useRef()
 const item=reels[index]
 const label=step=>step<0?tr('Reel precedente','Previous reel'):tr('Reel successivo','Next reel')
 const nav=step=><button type="button" className="short-skip lu-btn glass-key" data-no-swipe="" aria-controls="shorts-deck"
  aria-label={label(step)} onClick={()=>deck.current?.step(step)}>
   <svg viewBox="0 0 24 24" aria-hidden="true"><path d={step<0?'M15.5 3.5 7 12l8.5 8.5':'M8.5 3.5 17 12l-8.5 8.5'}/></svg>
 </button>
 useLayoutEffect(()=>{
   // The infinite slider can have two DOM copies of a card. Always mount
   // inside the visible one, including across the seam of the loop.
   const slider=new Slider(rail.current,{
    cards:':scope > .short-rail > .short-frame',
    onOpen:i=>{
     const face=rail.current.querySelector('.short-frame[data-active=true] .short-front')
     if(face){select(i);project(face)}
    },
    onSelect:()=>project(null),
    onCommit:i=>{select(i);project(null)}
   })
   deck.current=slider
   return ()=>{slider.destroy();deck.current=null}
 },[])
 useEffect(()=>{if(!active)project(null)},[active])
 return <div className="short-gallery">
  <div id="shorts-deck" ref={rail} className="short-loop" role="region"
   aria-roledescription={tr('Carosello','Carousel')} aria-label="Memento Reel">
   <div className="short-rail">{reels.map((r,i)=>
    <div key={r.key} className="short-frame mm-tab" data-slide={i} role="group" aria-label={r.title}>
     <div className="short-front mm-slide-face">
      <img className="short-diffuse" alt="" draggable="false" decoding="async" data-src={r.cover}/>
      <img className="short-sharp" alt="" draggable="false" decoding="async" data-src={r.cover}/>
      <button type="button" className="short-toggle" data-slide-primary="" aria-label={tr('Riproduci con YouTube','Play with YouTube')+' · '+r.title}/>
      <span className="short-play" aria-hidden="true"><svg viewBox="0 0 32 32"><path fill="currentColor" d="M10 6 26 16 10 26Z"/></svg></span>
     </div><span className="lu-halo" aria-hidden="true"/>
    </div>
   )}</div>
   {[-1,1].map(n=><button key={n} type="button" className="rail-arrow" data-step={n} data-no-swipe="" aria-controls="shorts-deck"
     aria-label={label(n)} onClick={()=>deck.current?.step(n)}>
     <span className="mm-chevron mm-ink-mark rail-chevron" data-chevron={n<0?'left':'right'} aria-hidden="true"/>
    </button>)}
  </div>
  {screen&&active&&createPortal(
   <iframe className="short-player" title={'YouTube · '+item.title} key={item.id} src={item.player}
    data-no-swipe="" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen
    referrerPolicy="strict-origin-when-cross-origin"/>,screen)}
  <div className="short-controls">{nav(-1)}
   <a className="short-source" href={item.link} target="_blank" rel="noopener noreferrer"
    aria-label={tr('Apri su YouTube','Open on YouTube')+' · '+item.title}>
    YouTube<svg aria-hidden="true" viewBox="0 0 20 20"><path d="M4 16 16 4M5 4h11v11"/></svg>
   </a>
  {nav(1)}</div>
  <span className="sr-only" aria-live="polite" aria-atomic="true">{item.title} · {index+1} / {reels.length}</span>
 </div>
}
