import {useEffect,useRef,useState} from 'react'
import {reels,model} from './media'
import {Button,Icon,Phone,Logo,Dots,mod,clamp,lite,still,useSwipe,tr,en} from './ui'
const time=t=>Math.floor(t/60)+':'+String(Math.ceil(t%60)).padStart(2,'0')
export function Shorts({active}){
 const [at,select]=useState(1),[playing,show]=useState(false),[mute,silence]=useState(false)
 const films=useRef([]),bar=useRef(null)
 function release(v){
  if(!v?.hasAttribute('src'))return
  v.pause();v.removeAttribute('src');v.load()
 }
 const choose=i=>{release(films.current[at]);show(false);select(mod(i,reels.length))}
 const swipe=useSwipe(d=>choose(at+d))
 useEffect(()=>{
  if(active)return
  films.current.forEach(v=>v?.pause())
  const timeout=setTimeout(()=>films.current.forEach(release),10000)
  return ()=>clearTimeout(timeout)
 },[active])
 function toggle(i){
  if(i!==at){choose(i);return}
  const el=films.current[i]
  if(!el.paused)return el.pause()
  if(!el.hasAttribute('src'))el.src=reels[i].src
  el.muted=mute
  el.play().catch(()=>show(false))
 }
 return <div className="lu-reels" onKeyDown={e=>{
  if(e.target.type==='range')return
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();choose(at+(e.key==='ArrowRight'?1:-1))}
 }}>
 <div className="lu-deck" {...swipe}>
 {reels.map(({it,en:title,tag,tagEn,cover,length},i)=>{
  const pos=mod(i-at+1,3)-1,here=i===at,live=here&&playing
  return <Phone key={i} className={'lu-reel '+['left','center','right'][pos+1]+(live?' live':'')}>
   <button type="button" className={"lu-reel-media cover-"+reels[i].key} onClick={()=>toggle(i)}
    aria-label={(here?(live?tr('Pausa','Pause'):tr('Riproduci','Play')):tr('Seleziona','Select'))+' '+tr(it,title)}>
    <img alt="" src={cover}/>
    <video ref={el=>films.current[i]=el} preload="none" playsInline disablePictureInPicture poster={cover}
     onPlay={()=>{if(here)show(true)}} onPause={()=>{if(here)show(false)}} onEnded={e=>{e.currentTarget.currentTime=0;e.currentTarget.removeAttribute('src');e.currentTarget.load()}}
     onTimeUpdate={e=>{const el=e.currentTarget;if(here&&bar.current&&el.duration)bar.current.style.transform='scaleX('+el.currentTime/el.duration+')'}}/>
    <span className="lu-reel-id"><Icon id="film"/>{time(length)}</span>
    <span className="lu-reel-name"><b>{tr(it,title)}</b><small>{tr(tag,tagEn)}</small></span>
    {here&&<span className="lu-play"><Icon id={live?'pause':'play'}/></span>}
   </button>
   {live&&<><Button id={mute?'muted':'led'} className="lu-sound" label={mute?tr('Attiva audio','Unmute'):tr('Disattiva audio','Mute')} on={()=>{films.current[i].muted=!mute;silence(!mute)}}/><span className="lu-reel-time"><i ref={bar}/></span></>}
  </Phone>
 })}
 </div>
 <div className="lu-tools lu-short-tools">
 <Button id="l" label={tr('Short precedente','Previous short')} on={()=>choose(at-1)}/>
 <Dots items={reels.map(r=>tr(r.it,r.en))} at={at} choose={choose}/>
 <Button id="r" label={tr('Short successivo','Next short')} on={()=>choose(at+1)}/>
 </div></div>
}

const cuts=model.cuts
const duration=i=>cuts[i].end-cuts[i].start
const total=cuts.reduce((n,c)=>n+duration(c.id),0)
const initial=cuts.map(c=>c.id)
export function Edit({active}){
 const ref=useRef(),portrait=useRef(),bar=useRef(),track=useRef(),hand=useRef(),skip=useRef(0),rp=useRef(),seq=useRef(initial),chosen=useRef(0),seeking=useRef(false),intended=useRef(!lite)
 const [playing,setPlaying]=useState(false),[order,sort]=useState(initial),[index,pick]=useState(0),[over,target]=useState(-1)
 function play(){
  if(!active||!intended.current)return
  const master=ref.current,slave=portrait.current
  master.play().catch(()=>{if(master.paused){slave.pause();setPlaying(false)}})
  slave.play().catch(()=>{})
 }
 function toggle(){intended.current=ref.current.paused;if(intended.current)play();else ref.current.pause()}
 function seek(i,fraction=0){
  const pos=mod(i,seq.current.length),shot=cuts[seq.current[pos]]
  chosen.current=pos;pick(pos)
  const video=ref.current
  const position=shot.start+clamp(fraction)*(duration(shot.id)-.043)
  video.currentTime=position
  portrait.current.currentTime=position
 }
 function move(f){
  let t=f*total,i=0
  while(i<seq.current.length-1&&t>=duration(seq.current[i]))t-=duration(seq.current[i++])
  seek(i,t/duration(seq.current[i]))
 }
 function reorder(next,i){
  seq.current=next;sort(next);seek(i);play()
 }
 function place(i,j){
  const next=seq.current.slice()
  next.splice(j,0,next.splice(i,1)[0])
  reorder(next,j)
 }
 function paint(){
  const v=ref.current,el=portrait.current
  if(!v||!el||!v.videoWidth||v.readyState<2||v.seeking)return
  const p=chosen.current,c=cuts[seq.current[p]],t=v.currentTime
  if(!v.paused&&!seeking.current&&(t>=c.end-.007||t<c.start-.07)){
   seek(p+1);return
  }
  const f=clamp((t-c.start)/duration(c.id))
  // One clock and two native video decoders. No frame copies to a canvas.
  if(el.readyState>=1&&!el.seeking){
   const delta=t-el.currentTime
   if(Math.abs(delta)>(v.paused ? .048 : .105))el.currentTime=t
   else if(!v.paused){
    const speed=Math.abs(delta)>.042?1+delta*.45:1
    if(Math.abs(el.playbackRate-speed)>.005)el.playbackRate=speed
   }
  }
  const portion=(seq.current.slice(0,p).reduce((s,k)=>s+duration(k),0)+f*duration(c.id))/total
  const range=bar.current
  if(!seeking.current){range.value=Math.round(portion*1000);range.style.setProperty('--pos',portion*100+'%')}
  rp.current.style.transform='scaleX('+portion+')'
 }
 useEffect(()=>{
  const v=ref.current,slave=portrait.current
  if(!active){v.pause();slave.pause();return}
  if(!v.hasAttribute('src')){v.src=model.film;v.preload='auto';slave.src=model.portrait;slave.preload='auto'}
  let frame
  const cb=()=>{paint();if(!v.paused)frame=v.requestVideoFrameCallback?v.requestVideoFrameCallback(cb):requestAnimationFrame(cb)}
  const stop=()=>{if(v.cancelVideoFrameCallback)v.cancelVideoFrameCallback(frame);else cancelAnimationFrame(frame)}
  const start=()=>{stop();if(slave.paused&&!v.paused)slave.play().catch(()=>{});cb()}
  const halt=()=>slave.pause()
  v.addEventListener('pause',halt)
  v.addEventListener('waiting',halt)
  v.addEventListener('playing',start)
  v.addEventListener('seeked',paint)
  v.addEventListener('loadeddata',paint)
  play()
  return ()=>{stop();v.removeEventListener('pause',halt);v.removeEventListener('waiting',halt);slave.pause();v.removeEventListener('playing',start);v.removeEventListener('seeked',paint);v.removeEventListener('loadeddata',paint);v.pause()}
 },[active])
 const action=playing?tr('Metti in pausa','Pause'):tr('Riproduci il montaggio','Play edit')
 const end=e=>{
  const a=hand.current;hand.current=null;target(-1)
  if(!a)return
  a.el.style.translate='';a.el.style.zIndex=''
  if(a.dragged){skip.current=performance.now()+280;if(e.type==='pointerup'&&a.i!==a.j)place(a.i,a.j)}
 }
 return <div className="lu-edit">
  <div className="lu-monitors">
   <button type="button" className="lu-monitor" onClick={toggle} aria-label={action}>
    <video ref={ref} muted playsInline preload="none" disablePictureInPicture poster={model.poster}
     onPlay={()=>setPlaying(true)} onPause={()=>setPlaying(false)} onEnded={()=>{seek(chosen.current+1);play()}}/>
    {!playing&&<span className="lu-play"><Icon id="play"/></span>}
   </button>
   <Phone className="lu-cut-phone">
    <button type="button" onClick={toggle} aria-label={action+' · 9∶16'}>
     <video ref={portrait} muted playsInline preload="none" disablePictureInPicture poster={model.poster}/>
     <div className="lu-story"><i ref={rp}/></div><Logo/><span className="lu-share"><Icon id="heart"/><Icon id="share"/></span>
    </button>
   </Phone>
  </div>
  <div className="lu-timeline">
   <Button className="lu-round" id={playing?'pause':'play'} label={action} on={toggle}/>
   <div className="lu-track" ref={track}>
    {order.map((k,i)=><button type="button" key={k} className={'lu-cut'+(over===i?' over':'')} style={{backgroundImage:'url('+cuts[k].cover+')',flex:duration(k)}} aria-pressed={i===index}
     aria-label={tr(cuts[k].it,cuts[k].en)+tr('. Sposta con le frecce.','. Move with arrow keys.')}
     onClick={e=>{if(e.detail&&performance.now()<skip.current)return;seek(i,.01);play()}}
     onKeyDown={e=>{if(['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();place(i,clamp(i+(e.key==='ArrowRight'?1:-1),0,order.length-1));requestAnimationFrame(()=>track.current?.children[chosen.current]?.focus({preventScroll:true}))}}}
     onPointerDown={e=>{if(!e.isPrimary||e.button)return;e.currentTarget.setPointerCapture(e.pointerId);hand.current={el:e.currentTarget,i,j:i,x:e.clientX}}}
     onPointerMove={e=>{const a=hand.current;if(!a||a.el!==e.currentTarget)return;const dx=e.clientX-a.x
       if(Math.abs(dx)<6&&!a.dragged)return
       a.dragged=true;a.el.style.translate=dx+'px -6px';a.el.style.zIndex=3
       const box=track.current.getBoundingClientRect();a.j=clamp(Math.floor((e.clientX-box.left)*order.length/box.width),0,order.length-1);target(a.j)
     }} onPointerUp={end} onPointerCancel={end}><i/></button>)}
    <input className="lu-range" type="range" min="0" max="1000" defaultValue="0" ref={bar}
     aria-label={tr('Posizione nel montaggio','Playhead')}
     onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);seeking.current=true;ref.current.pause()}}
     onLostPointerCapture={()=>{seeking.current=false;play()}}
     onInput={e=>{e.target.style.setProperty('--pos',e.target.value/10+'%');move(e.target.value/1000)}}/>
   </div>
   <Button className="lu-round" id="shuffle" label={tr('Mescola le clip','Shuffle clips')} on={()=>reorder([2,4,1,0,3].map(i=>order[i]),0)}/>
  </div>
 </div>
}
