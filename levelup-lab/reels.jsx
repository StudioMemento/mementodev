import {useEffect,useLayoutEffect,useRef,useState} from 'react'
import {horizontal,grip} from './mobile'
import {useStageResize,tr,mod,clamp,Icon,Logo,still,lite} from './ui'
import {reels,instagram} from './media'

const n=9,slots=Array.from({length:n},(_,i)=>i)
const now=()=>new Date().toLocaleTimeString('it-IT',{hour:'2-digit',minute:'2-digit',hourCycle:'h23'})
function Bar({time}){
 return <><span className="r-status"><b>{time}</b>
 <svg viewBox="0 0 64 16" aria-hidden="true"><path fill="currentColor" d="M1 13V9h3v4zm4 0V7h3v6zm4 0V5h3v8zm4 0V3h3v10z"/>
 <text x="19" y="12.5" fontSize="11" fill="white" fontWeight="650">5G</text>
 <rect x="38" y="3" width="22" height="10" rx="3" fill="none" stroke="#fff9"/><rect x="39.7" y="4.6" width="17" height="6.8" rx="1.5" fill="#fff"/><path d="M62 6v4" stroke="white"/></svg></span>
 <span className="lu-island"/><i className="r-home"/></>
}
function played(v){
 const t=Number.isFinite(v.duration)&&v.duration?clamp(v.currentTime/v.duration):0
 v.parentElement?.style.setProperty('--played',(100*t).toFixed(3)+'%')
}
export function Shorts({active}){
 const watch=useStageResize(active)
 const wrap=useRef(),hand=useRef(),motion=useRef(),position=useRef(0),to=useRef(0),block=useRef(false),video=useRef()
 const gl=useRef(),device=useRef(),size=useRef([0,0]),[time,st]=useState(now)
 const [at,select]=useState(0),[paused,pause]=useState(lite)
 function paint(pos){
  position.current=pos
  const [width,height]=size.current
  if(!width||!height)return
  const poses=slots.map(i=>{
   const d=mod(i-pos+n/2,n)-n/2,phase=d*2*Math.PI/n
   // Leave exactly three screens facing the viewer at a detent.
   const angle=phase+Math.sign(d)*.72*Math.max(0,1-Math.abs(Math.abs(d)-2)),c=Math.cos(angle)
   const x=Math.sin(phase)*Math.min(.425*width,.89*height),h=Math.min(.966*height,.704*width)*(1-.16*(1-c))
   const el=wrap.current.children[i]
   el.style.width=h*.4468+'px';el.style.height=h*.9663+'px'
   el.style.transform='translate3d(calc(-50% + '+x+'px),-50%,0) scaleX('+Math.max(.0001,c)+')'
   el.style.zIndex=String(3+Math.round(c*80))
   el.style.setProperty('--muted',String(.26*(1-c)))
   el.style.visibility=c>.01?'visible':'hidden'
   el.style.pointerEvents=Math.abs(d)>1.49?'none':'auto'
   return {x,h,angle,phase}
  })
  device.current?.paint(poses,width,height)
 }
 function snap(k){
  cancelAnimationFrame(motion.current)
  to.current=k;select(mod(k,n))
  const from=position.current,t=performance.now()
  const step=tm=>{
   const f=still.matches?1:clamp((tm-t)/470)
   paint(from+(k-from)*(1-(1-f)**3))
   if(f<1)motion.current=requestAnimationFrame(step)
  }
  motion.current=requestAnimationFrame(step)
 }
 useLayoutEffect(()=>{
  let dead=false
  const c=gl.current
  const ro=watch(([e])=>{size.current=[e.contentRect.width,e.contentRect.height];paint(position.current)})
  ro.observe(wrap.current)
  const lost=()=>{device.current=null;c.parentElement.dataset.engine='video'}
  c.addEventListener('webglcontextlost',lost)
  import('./reel-ring').then(m=>m.makeRing(c,n)).then(v=>{
   if(dead){v.destroy();return}
   device.current=v;paint(position.current);c.parentElement.dataset.engine='glb'
  }).catch(()=>{if(!dead)lost()})
  return()=>{dead=true;cancelAnimationFrame(motion.current);ro.disconnect();device.current?.destroy();c.removeEventListener('webglcontextlost',lost)}
 },[])
 useEffect(()=>{
  if(!active)return
  let timer
  function tick(){st(now());timer=setTimeout(tick,60020-Date.now()%60000)}
  tick();return()=>clearTimeout(timer)
 },[active])
 useEffect(()=>{
  let dead=false,frame=0
  const v=video.current
  if(!v)return
  const progress=()=>{
   if(dead)return
   played(v)
   if(v.requestVideoFrameCallback)frame=v.requestVideoFrameCallback(progress)
  }
  if(active&&!paused){
   if(v.ended)v.currentTime=0
   v.play().catch(e=>{if(!dead&&e.name!=='AbortError')pause(true)})
   progress()
  }else v.pause()
  return()=>{dead=true;v.cancelVideoFrameCallback?.(frame);v.pause()}
 },[active,at,paused])
 return <div className="reel-gallery">
  <div className="r-deck" role="region" aria-label="Memento Reel" tabIndex={0}
   onKeyDown={e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();snap(to.current+(e.key==='ArrowRight'?1:-1))}}}
   onPointerDown={e=>{if(e.button||!e.isPrimary||e.target.closest('a'))return;block.current=false;hand.current={id:e.pointerId,x:e.clientX,y:e.clientY,from:position.current,w:wrap.current.children[at].offsetWidth}}}
   onPointerMove={e=>{const a=hand.current;if(!horizontal(a,e))return
    if(!block.current){block.current=true;cancelAnimationFrame(motion.current);grip(e)}
    a.aim=a.from+clamp((a.x-e.clientX)/a.w,-1.2,1.2)
    if(!a.scheduled){a.scheduled=true;motion.current=requestAnimationFrame(()=>{a.scheduled=false;paint(a.aim)})}}}
   onPointerUp={e=>{const a=hand.current;hand.current=null;if(!a||!block.current)return
    const dx=a.x-e.clientX;snap(Math.round(a.from)+(Math.abs(dx)>Math.min(a.w*.18,36)?Math.sign(dx):0))}}
   onPointerCancel={()=>{hand.current=null;snap(to.current)}}
   onClickCapture={e=>{if(block.current&&e.detail){e.preventDefault();e.stopPropagation();block.current=false}}}>
   <canvas ref={gl} className="r-chassis" aria-hidden="true"/>
   <div className="r-track" ref={wrap}>{slots.map(i=>{
    const clip=reels[i%reels.length],current=i===at,offset=mod(i-at+4,n)-4
    return <div className={'r-unit'+(current?' selected':'')} key={i}>
     <div className="r-video" key={String(current)}>
      <img className="r-cover" src={clip.cover} alt="" draggable="false"/>
      {current&&<video playsInline muted disablePictureInPicture disableRemotePlayback poster={clip.cover} ref={video} preload="metadata" src={clip.video}
        onTimeUpdate={e=>played(e.currentTarget)} onLoadedMetadata={e=>played(e.currentTarget)}
        onEnded={()=>{if(!hand.current)snap(to.current+1)}}/>}
      <span className="story-bars" aria-hidden="true">{reels.map((r,k)=><i key={k} className={k===i%reels.length&&current?'running':k<i%reels.length?'seen':''}/>)}</span>
      <Bar time={time}/>
      {current&&paused&&<span className="r-play"><Icon id="play"/></span>}
      <a className="r-owner" tabIndex={current?0:-1} href="https://www.instagram.com/mementostudio.it/" target="_blank" rel="noopener noreferrer"><span className="r-avatar"><Logo/></span>mementostudio.it <span aria-hidden="true">↗</span></a>
     </div>
     <button type="button" tabIndex={Math.abs(offset)<=1?0:-1} className="r-select" aria-label={current?(paused?tr('Riproduci','Play'):tr('Pausa','Pause'))+' · '+clip.title:clip.title}
      onClick={()=>current?pause(!paused):snap(to.current+offset)}/>
    </div>
   })}</div>
  </div>
  <nav className="ig-links" aria-label={tr('Altri reel su Instagram','More reels on Instagram')}>
   <a className="ig-label" href="https://www.instagram.com/mementostudio.it/" target="_blank" rel="noopener noreferrer"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4.2"/><circle cx="17.3" cy="6.8" r=".6"/></svg><span>Instagram</span></a>
   {instagram.map((url,i)=><a key={url} className="mm-tab" aria-label={'Instagram · Reel '+(i+1)} href={url} target="_blank" rel="noopener noreferrer">0{i+1}<i aria-hidden="true"/></a>)}
  </nav>
 </div>
}
