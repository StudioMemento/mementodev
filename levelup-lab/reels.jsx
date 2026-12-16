import {useEffect,useRef,useState} from 'react'
import {horizontal,grip} from './mobile'
import {tr,mod,clamp,Icon,Logo,still,lite} from './ui'
import {reels} from './media'

function Bar(){
 return <><span className="r-status"><b>9:41</b>
 <svg viewBox="0 0 64 16" aria-hidden="true"><path fill="currentColor" d="M1 13V9h3v4zm4 0V7h3v6zm4 0V5h3v8zm4 0V3h3v10z"/>
 <text x="19" y="12.5" fontSize="11" fill="white" fontWeight="650">5G</text>
 <rect x="38" y="3" width="22" height="10" rx="3" fill="none" stroke="#fff9"/><rect x="39.7" y="4.6" width="17" height="6.8" rx="1.5" fill="#fff"/><path d="M62 6v4" stroke="white"/></svg></span>
 <span className="lu-island"/><i className="r-home"/></>
}
export function Shorts({active}){
 const wrap=useRef(),hand=useRef(),motion=useRef(),position=useRef(0),to=useRef(0),block=useRef(false),videos=useRef([])
 const [at,select]=useState(0),[paused,pause]=useState(lite)
 const n=9
 function paint(pos){
  position.current=pos
  for(const [i,el] of [...wrap.current.children].entries()){
   const d=mod(i-pos+n/2,n)-n/2,a=Math.abs(d),x=Math.sin(d*Math.PI*2/n),p=(1-Math.cos(d*Math.PI*2/n))*.5
   const scale=1-.32*p,angle=d*360/n
   el.style.transform='translate3d(calc(-50% + '+(x*45.9)+'cqw),'+(-50-3.1*p)+'%,0) scale('+scale+') rotateY('+angle+'deg)'
   el.style.zIndex=String(100-Math.round(p*85))
   el.style.setProperty('--muted',String(.26*p))
   el.style.pointerEvents=a>1.49?'none':'auto'

  }
 }
 function snap(k){
  cancelAnimationFrame(motion.current)
  to.current=k;select(mod(k,n));
  const prev=wrap.current.querySelector('.selected .r-video');if(prev)prev.style.removeProperty('--played')
  const from=position.current,t=performance.now()
  const step=now=>{
   let f=still.matches?1:clamp((now-t)/520)
   paint(from+(k-from)*(1-(1-f)**3))
   if(f<1)motion.current=requestAnimationFrame(step)
  }
  motion.current=requestAnimationFrame(step)
 }
 useEffect(()=>{paint(0);return()=>cancelAnimationFrame(motion.current)},[])
 useEffect(()=>{
  let dead=false
  videos.current.forEach((v,i)=>{
   if(!v)return
   if(i===at&&active&&!paused){
    if(v.ended)v.currentTime=0
    v.play().catch(e=>{if(!dead&&e.name!=='AbortError')pause(true)})
   }else v.pause()
  })
  return()=>{dead=true}
 },[active,at,paused])
 return <div className="r-deck" role="region" aria-label="Memento Reel" tabIndex={0}
 onKeyDown={e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();snap(to.current+(e.key==='ArrowRight'?1:-1))}}}
 onPointerDown={e=>{if(e.button||!e.isPrimary)return;block.current=false;hand.current={id:e.pointerId,x:e.clientX,y:e.clientY,from:position.current,w:wrap.current.firstChild.offsetWidth}}}
 onPointerMove={e=>{const a=hand.current;if(!horizontal(a,e))return
   if(!block.current){block.current=true;cancelAnimationFrame(motion.current);grip(e);}
   paint(a.from+clamp((a.x-e.clientX)/a.w,-1.2,1.2))}}
 onPointerUp={e=>{const a=hand.current;hand.current=null;if(!a||!block.current)return
   const dx=a.x-e.clientX;snap(Math.round(a.from)+(Math.abs(dx)>Math.min(a.w*.18,36)?Math.sign(dx):0))}}
 onPointerCancel={()=>{hand.current=null;snap(to.current)}}
 onClickCapture={e=>{if(block.current&&e.detail){e.preventDefault();e.stopPropagation();block.current=false}}}>
 <div className="r-track" ref={wrap}>{Array.from({length:n},(_,i)=>{
  const clip=reels[i%reels.length]
  const current=i===at
  return <div className={'r-unit'+(current?' selected':'')} key={i}>
   <div className="r-shell">
    <div className="r-rear"><div className="r-lenses"><i/><i/><i/><b/></div><Logo/></div>
    {Array.from({length:4},(_,k)=><div className="r-rim" key={k} style={{transform:'translateZ('+(-k*1.35)+'cqw)'}}/>)}
    <div className="r-front"><div className="r-video">
     <img className="r-cover" src={clip.cover} alt="" draggable="false"/>
     {current&&<video playsInline muted disablePictureInPicture disableRemotePlayback poster={clip.cover} ref={v=>videos.current[i]=v} preload="none" src={clip.video} onTimeUpdate={e=>{
       const v=e.currentTarget
       v.parentNode.style.setProperty('--played',(v.duration?v.currentTime/v.duration:0)*100+'%')
     }} onEnded={()=>{if(current&&!hand.current)snap(to.current+1)}}/>}
     <span className="story-bars" aria-hidden="true">{reels.map((r,k)=><i key={k} className={k===i%3&&current?'running':k<i%3?'seen':''}/>)}</span>
     <Bar/>
     {current&&paused&&<span className="r-play"><Icon id="play"/></span>}
     <a className="r-owner" tabIndex={current?0:-1} href="https://www.instagram.com/mementostudio.it/" target="_blank" rel="noopener noreferrer"><span className="r-avatar"><Logo/></span>mementostudio.it<svg viewBox="0 0 24 24" className="r-verified" aria-label={tr('Verificato','Verified')}><path fill="#2097ff" d="M12 0l3 2 3.6-.3L20 5l3 1.8-.6 3.6L24 13l-2.2 2.8-.1 3.5-3.6.9-2 2.9L12 22l-3.4 1-2.3-3-3.5-.7-.3-3.6L0 13l1.6-3L1 6.8 4 5l1.4-3.3L9 2z"/><path d="m6.8 12.3 3.35 3.35 7.1-7.25" fill="none" stroke="white" strokeWidth="2.4"/></svg></a>
    </div></div>
   </div>
   <button type="button" tabIndex={Math.abs(mod(i-at+4,n)-4)<=1?0:-1} className="r-select" aria-label={current?(paused?tr('Riproduci','Play'):tr('Pausa','Pause'))+' · '+clip.title:clip.title}
   onClick={()=>current?pause(!paused):snap(to.current+mod(i-at+4,n)-4)}/>

  </div>
 })}</div></div>
}
