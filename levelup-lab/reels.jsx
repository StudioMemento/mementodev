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
 const [at,select]=useState(0),[paused,pause]=useState(lite),[back,flip]=useState(false)
 const n=reels.length
 function paint(pos){
  position.current=pos
  for(const [i,el] of [...wrap.current.children].entries()){
   const d=mod(i-pos+n/2,n)-n/2,a=Math.abs(d),x=Math.sin(d*Math.PI*2/n),p=(1-Math.cos(d*Math.PI*2/n))*.5
   const scale=1-.31*p,angle=a<=1?d*29:Math.sign(d)*(29+(a-1)*302)
   el.style.transform='translate(-50%,-50%) translate3d('+(x*128)+'%,'+((a>1?-24*(a-1):0)+3*p)+'%,0) scale('+scale+') rotateZ('+(x*9)+'deg) rotateY('+angle+'deg)'
   el.style.zIndex=String(100-Math.round(p*85))
   el.style.setProperty('--muted',String(.26*p))
  }
 }
 function snap(k){
  cancelAnimationFrame(motion.current)
  to.current=k;select(mod(k,n));flip(false)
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
   if(i===at&&active&&!paused&&!back){
    if(v.ended)v.currentTime=0
    v.play().catch(e=>{if(!dead&&e.name!=='AbortError')pause(true)})
   }else v.pause()
  })
  return()=>{dead=true}
 },[active,at,paused,back])
 return <div className="r-deck" role="region" aria-label="Memento Reel" tabIndex={0}
 onKeyDown={e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();snap(to.current+(e.key==='ArrowRight'?1:-1))}}}
 onPointerDown={e=>{if(e.button||!e.isPrimary)return;block.current=false;hand.current={id:e.pointerId,x:e.clientX,y:e.clientY,from:position.current,w:wrap.current.firstChild.offsetWidth}}}
 onPointerMove={e=>{const a=hand.current;if(!horizontal(a,e))return
   if(!block.current){block.current=true;cancelAnimationFrame(motion.current);grip(e);flip(false)}
   paint(a.from+clamp((a.x-e.clientX)/a.w,-1.2,1.2))}}
 onPointerUp={e=>{const a=hand.current;hand.current=null;if(!a||!block.current)return
   const dx=a.x-e.clientX;snap(Math.round(a.from)+(Math.abs(dx)>Math.min(a.w*.18,36)?Math.sign(dx):0))}}
 onPointerCancel={()=>{hand.current=null;snap(to.current)}}
 onClickCapture={e=>{if(block.current&&e.detail){e.preventDefault();e.stopPropagation();block.current=false}}}>
 <div className="r-track" ref={wrap}>{reels.map((clip,i)=>{
  const current=i===at,reverse=current&&back
  return <div className={'r-unit'+(current?' selected':'')} key={clip.key}>
   <div className={'r-shell'+(reverse?' reverse':'')}>
    <div className="r-rear"><div className="r-lenses"><i/><i/><i/><b/></div><Logo/></div>
    {Array.from({length:6},(_,k)=><div className="r-rim" key={k} style={{transform:'translateZ('+(-k*.87)+'cqw)'}}/>)}
    <div className="r-front"><div className="r-video">
     <video playsInline muted disablePictureInPicture disableRemotePlayback poster={clip.cover} ref={v=>videos.current[i]=v} preload="none" src={clip.video} onEnded={()=>{if(current&&!hand.current)snap(to.current+1)}}/>
     <Bar/>
     {current&&paused&&<span className="r-play"><Icon id="play"/></span>}
     <a className="r-owner" tabIndex={current&&!reverse?0:-1} href="https://www.instagram.com/mementostudio.it/" target="_blank" rel="noopener noreferrer"><Logo/>mementostudio.it</a>
    </div></div>
   </div>
   <button type="button" className="r-select" aria-label={current?(reverse?tr('Mostra schermo','Show screen'):paused?tr('Riproduci','Play'):tr('Pausa','Pause'))+' · '+clip.title:clip.title}
   onClick={()=>current?reverse?flip(false):pause(!paused):snap(to.current+mod(i-at+1,n)-1)}/>
   {current&&<button type="button" className="r-turn" title={tr('Gira iPhone','Flip iPhone')} aria-label={tr('Gira iPhone','Flip iPhone')} aria-pressed={back} onClick={()=>flip(!back)}><Icon id="turn"/></button>}
  </div>
 })}</div></div>
}
