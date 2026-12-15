import {handheld,scrolling,horizontal,grip} from './mobile'
import {useState,useEffect,useRef} from 'react'
import {tr,mod,clamp,Button,Icon,Logo,still,lite,Scrub} from './ui'
import {reels} from './media'
import {viewAt} from './product'

let youtube
function loadYT(){
 if(window.YT?.Player)return Promise.resolve(window.YT)
 if(!youtube)youtube=new Promise((resolve,reject)=>{
  const prior=window.onYouTubeIframeAPIReady
  window.onYouTubeIframeAPIReady=()=>{prior?.();resolve(window.YT)}
  const s=document.createElement('script')
  s.src='https://www.youtube.com/iframe_api'
  s.onerror=()=>{youtube=null;reject(Error('YouTube'))}
  document.head.append(s)
 })
 return youtube
}

function Stream({clip,advance,progress}){
 const host=useRef(),[error,fail]=useState(false)
 useEffect(()=>{
  let player,dead=false,played=false,offline=false,clock,watch,duration=0,ended=false,mutedRetry=false
  const finish=()=>{if(dead||ended)return;ended=true;clearInterval(clock);clearTimeout(watch);advance()}
  const fallback=()=>{
   if(dead||offline)return
   offline=true;clearTimeout(watch);clearInterval(clock);fail(true)
   player?.pauseVideo?.()
   if(lite)return
   const start=performance.now()
   clock=setInterval(()=>{
    const f=clamp((performance.now()-start)/5800);progress(f)
    if(f===1)finish()
   },80)
  }
  if(location.protocol==='file:'||navigator.connection?.saveData)fallback()
  else{
   watch=setTimeout(fallback,9000)
   loadYT().then(YT=>{
    if(dead||offline||!host.current)return
    const node=document.createElement('div')
    host.current.replaceChildren(node)
    player=new YT.Player(node,{
     host:'https://www.youtube-nocookie.com',videoId:clip.key,
     width:'100%',height:'100%',
     playerVars:{autoplay:1,mute:1,playsinline:1,controls:0,fs:0,disablekb:1,rel:0,origin:location.origin},
     events:{
      onReady:e=>{if(!dead&&!offline){e.target.mute();e.target.playVideo()}},
      onError:fallback,
      onAutoplayBlocked:e=>{
       if(dead||offline||played)return
       if(mutedRetry){fallback();return}
       mutedRetry=true
       e.target.mute()
       e.target.playVideo()
      },
      onStateChange:e=>{
       if(dead||offline||ended)return
       if(e.data===YT.PlayerState.ENDED&&played){finish();return}
       if(e.data!==YT.PlayerState.PLAYING)return
       played=true;clearTimeout(watch);clearInterval(clock);fail(false)
       duration=e.target.getDuration()
       host.current.classList.add('on')
       clock=setInterval(()=>{
        const at=player?.getCurrentTime?.()||0
        duration=player?.getDuration?.()||duration
        if(duration>0)progress(at/duration)
       },120)
      }
     }
    })
   }).catch(fallback)
  }
  return ()=>{dead=true;clearTimeout(watch);clearInterval(clock);player?.destroy?.();progress(0)}
 },[clip.key])
 return <><div ref={host} className={'lu-stream'+(error?' failed':'')}/>
  {error&&<a className="lu-youtube" href={'https://www.youtube.com/shorts/'+clip.key} target="_blank" rel="noopener noreferrer">YouTube ↗</a>}</>
}
const count=reels.length,half=Math.floor(count/2)
export function Shorts({active}){
 const [index,show]=useState(0),wheel=useRef(),canvas=useRef(),scene=useRef(),paint=useRef(),pos=useRef(0),progress=useRef(),[ready,mark]=useState(false)
 const at=mod(index,count)
 const hand=useRef(null),animation=useRef(0),snap=useRef(()=>{}),ignore=useRef(false)
 const step=d=>{cancelAnimationFrame(hand.current?.raf);hand.current=null;show(i=>i+d)}
 const advance=()=>{
   // A video can end under a moving finger. Let the swipe choose the next item.
   if(hand.current?.drag)hand.current.finished=true
   else step(1)
 }
 const release=()=>{
   const a=hand.current
   hand.current=null
   if(!a?.drag)return
   cancelAnimationFrame(a.raf)
   if(a.finished)step(1)
   else snap.current()
 }
 const swipe={
  onPointerDown(e){
   if(!e.isPrimary||e.button||e.target.closest('a'))return
   hand.current={start:pos.current,x:e.clientX,y:e.clientY,last:e.clientX,t:e.timeStamp,id:e.pointerId,v:0,stride:Math.min(e.currentTarget.clientWidth*.51,e.currentTarget.clientHeight*.51)}
   ignore.current=false
  },
  onPointerMove(e){
   const a=hand.current
   if(!horizontal(a,e))return
   const dx=e.clientX-a.x
   if(!a.drag){
    a.drag=true;ignore.current=true
    cancelAnimationFrame(animation.current);grip(e)
   }
   const stride=a.stride
   a.v=(a.last-e.clientX)/stride*1000/Math.max(14,e.timeStamp-a.t);a.last=e.clientX;a.t=e.timeStamp
   // Keep one swipe on the adjacent phone even on a narrow portrait screen.
   const travel=dx/stride
   const past=Math.max(0,Math.abs(travel)-1)
   pos.current=a.start-clamp(travel,-1,1)-Math.sign(travel)*.12*(1-Math.exp(-past));if(!a.raf)a.raf=requestAnimationFrame(()=>{a.raf=0;paint.current()})
  },
  onPointerUp(e){
   const a=hand.current
   if(!a||a.id!==e.pointerId)return
   cancelAnimationFrame(a.raf)
   hand.current=null
   if(a.drag){
    const speed=e.timeStamp-a.t>110?0:a.v
    const dx=a.x-e.clientX
    const intent=Math.abs(dx)>Math.min(50,a.stride*.26)||(Math.abs(dx)>16&&Math.abs(speed)>.75)
    const to=e.pointerType==='touch'?index+(intent?Math.sign(dx):a.finished?1:0):clamp(Math.round(pos.current+clamp(speed*.085,-.52,.52)),index-1,index+1)
    if(index===to&&!a.finished)snap.current()
    else if(index===to)step(1)
    else show(to)
   }
  },
  onPointerCancel:release,
  onLostPointerCapture(e){if(e.target===e.currentTarget&&hand.current?.drag)release()},
  onPointerLeave(e){if(e.pointerType==='mouse'&&!hand.current?.drag)hand.current=null},
  onClickCapture(e){if(e.detail&&ignore.current){ignore.current=false;e.preventDefault();e.stopPropagation()}}
 }
 useEffect(()=>{
  let dead=false,width=0,height=0
  const el=wheel.current
  paint.current=()=>{
   if(!height||!width)return
   const radius=clamp(width/height*.49,.643,.83)
   const arc=2*Math.PI/count
   const values=reels.map((r,i)=>{
    const d=mod(i-pos.current+count/2,count)-count/2
    const a=Math.abs(d)
    const yaw=arc*d,depth=1/(1+.69*(1-Math.cos(yaw)))
    const s=.97*depth
    const x=radius*Math.sin(yaw)*depth,angle=-yaw*.79
    const cell=el.children[i+1]
    if(a>=1.61){cell.style.visibility='hidden';return {x:20,s,angle,fade:0}}
    cell.style.transform='translate3d('+((x+.036*s*Math.sin(angle))*height)+'px,-50%,0) translateX(-50%) scale('+s*Math.cos(angle)+','+s+')'
    cell.style.zIndex=String(20-Math.round(a*5))
    const fade=1-clamp((a-1)/.61)
    cell.style.opacity=String(fade)
    cell.style.visibility=fade?'visible':'hidden'
    if(handheld.matches)cell.style.setProperty('--muted',(.49*clamp(a)).toFixed(2))
    else cell.style.filter='brightness('+(1-.52*clamp(a))+') saturate('+(1-.46*clamp(a))+')'
    return {x:fade?x:20,angle,s,fade}
   })
   scene.current?.paint(values)
  }
  function size(){width=el.clientWidth;height=el.clientHeight;scene.current?.size(width,height);paint.current()}
  const ro=new ResizeObserver(size);ro.observe(el);size()
  if(!navigator.connection?.saveData)(handheld.matches?import('./mobile-phones'):import('./carousel')).then(m=>m.makePhones(canvas.current,count)).then(v=>{
   if(dead)return v.dispose();scene.current=v;size();mark(true)
  }).catch(()=>{})
  return ()=>{dead=true;cancelAnimationFrame(hand.current?.raf);ro.disconnect();scene.current?.dispose()}
 },[])
 useEffect(()=>{
  snap.current=()=>{
   cancelAnimationFrame(animation.current)
   const start=performance.now(),from=pos.current
   const duration=handheld.matches?clamp(Math.abs(index-from)*390,165,420):clamp(Math.abs(index-from)*610,260,760)
   const tick=t=>{
    const f=still.matches||index===from?1:clamp((t-start)/duration)
    pos.current=from+(index-from)*(f*f*(3-2*f))
    paint.current()
    if(f<1)animation.current=requestAnimationFrame(tick)
   }
   tick(start)
  }
  snap.current()
  return()=>cancelAnimationFrame(animation.current)
 },[index])
 return <div ref={wheel} className={'lu-wheel'+(ready?' real':'')} {...swipe} role="region" aria-label="Memento Reel" tabIndex={0} onKeyDown={e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();step(e.key==='ArrowRight'?1:-1)}}}>
  <canvas ref={canvas} aria-hidden="true"/>
  {reels.map((clip,i)=>{
    const d=mod(i-at+half,count)-half
    return <div className={'lu-cell'+(i===at?' current':'')} key={clip.key} aria-hidden={i!==at}>
     <div className="lu-display">
      <img className="lu-cover" src={clip.cover} alt={clip.title}/>
      {at===i&&active&&<Stream key={clip.key} clip={clip} advance={advance} progress={f=>{if(progress.current)progress.current.style.transform='scaleX('+clamp(f)+')'}}/>}
      <span className="lu-island"/><span className="lu-progress"><i ref={at===i?progress:null}/></span>
      <a className="lu-owner" href="https://www.instagram.com/mementostudio.it/" tabIndex={at===i?0:-1} target="_blank" rel="noopener noreferrer">
       <Logo/>mementostudio.it<svg aria-hidden="true" viewBox="0 0 24 24"><path fill="#359cff" d="M12 0l3 2 4-.1 1.3 3.5L24 8l-1 4 1 4-3.7 2.6L19 22l-4-.1-3 2-3-2-4 .1-1.3-3.5L0 16l1-4-1-4 3.7-2.6L5 2l4 .1z"/><path fill="none" stroke="#fff" strokeWidth="2.6" d="m6.5 12 4 4 7-8"/></svg>
      </a>
      {d!==0&&<button type="button" className="lu-jump" aria-label={clip.title} tabIndex={-1} onClick={()=>step(d)}/>}
     </div>
    </div>
  })}
 </div>
}

// Angle, arc, tilt, magnification and side light for five editable camera moves.
const cuts=[
 [0,54,10,1,'#ffb676'],[75,-50,20,1.52,'#ff602b'],[155,105,6,1.04,'#8bcaff'],[260,-58,51,1.26,'#d7c6ff'],[-83,83,9,.93,'#fff4d8']
]
const startList=()=>cuts.map((_,id)=>({id,seconds:2,zoom:1}))
export function Edit({active,model,angle}){
 const [list,set]=useState(startList),[playing,run]=useState(!lite),[clip,select]=useState(0),[over,target]=useState(-1),[loaded,mark]=useState(false)
 const surface=useRef(),vertical=useRef(),track=useRef(),slider=useRef(),clock=useRef(0),drag=useRef(),scene=useRef(),draw=useRef(()=>{}),label=useRef(),poster=useRef([]),live=useRef(0)
 const latest=useRef(model);latest.current=model
 const total=list.reduce((s,c)=>s+c.seconds,0)
 const offset=i=>list.slice(0,i).reduce((s,c)=>s+c.seconds,0)
 const [output,report]=useState(null),job=useRef(null)
 const producing=output!==null&&output>=0
 const frame=(item,f)=>{
  const [start,arc,tilt,zoom,color]=cuts[item.id]
  return {deg:angle+start+arc*f,mag:item.zoom*zoom*(1.025-.075*Math.cos(f*Math.PI)),tilt:tilt+3*Math.sin(f*Math.PI),color}
 }
 const exportFilm=async()=>{
  if(job.current){job.current.abort();job.current=null;report(null);return}
  run(false)
  const token=job.current=new AbortController()
  report(0)
  try{
   const {renderFilm}=await import('./record')
   await renderFilm({model,list,frame,signal:token.signal,progress:n=>{if(job.current===token)report(n)}})
   if(job.current===token)report(null)
  }catch(error){if(!token.signal.aborted)report(-1)}
  finally{if(job.current===token)job.current=null}
 }
 useEffect(()=>{
  report(null)
  return ()=>{job.current?.abort();job.current=null}
 },[model,angle])
 const current=list.find(c=>c.id===clip)
 function seek(n){clock.current=clamp(n,0,total-.001);draw.current()}
 useEffect(()=>{
  let dead=false,ro
  mark(false)
  const el=surface.current
  if(navigator.connection?.saveData)return
  const lost=e=>{
    e.preventDefault();mark(false);ro?.disconnect()
    scene.current?.destroy();scene.current=null;draw.current()
  }
  el.addEventListener('webglcontextlost',lost)
  import('./turntable').then(m=>m.makeView(el,model)).then(v=>{
   if(dead)return v.destroy()
   scene.current=v;v.tint(latest.current.scent)
   let size=0
   const resize=()=>{
     const w=handheld.matches?clamp(Math.round(el.clientWidth*Math.min(devicePixelRatio,1.55)),390,720):clamp(Math.round(el.clientWidth*devicePixelRatio),536,1240)
     if(w===size)return
     size=w
     v.resize(w,Math.round(w*9/16))
     vertical.current.width=Math.round(w*.3164)
     vertical.current.height=Math.round(w*9/16)
     draw.current()
   }
   ro=new ResizeObserver(resize);ro.observe(el);resize();mark(true)
  }).catch(()=>{})
  return ()=>{dead=true;el.removeEventListener('webglcontextlost',lost);ro?.disconnect();scene.current?.destroy();scene.current=null}
 },[model.profile])
 useEffect(()=>{scene.current?.tint(model.scent);draw.current()},[model])
 useEffect(()=>{
  let id,last=0
  draw.current=()=>{
   const t=clock.current=mod(clock.current,total)
   let i=0,local=t
   while(i<list.length-1&&local>=list[i].seconds){local-=list[i].seconds;i++}
   const item=list[i],f=local/item.seconds
   const {deg,mag,tilt,color}=frame(item,f)
   if(live.current!==item.id){select(item.id);live.current=item.id}
   slider.current.value=String(t)
   slider.current.style.setProperty('--pos',(t/total)*100+'%')
   const readout=t.toFixed(1)+' / '+total.toFixed(1)+' s'
   if(label.current.textContent!==readout)label.current.textContent=readout
   if(track.current.style.getPropertyValue('--tone')!==color)track.current.style.setProperty('--tone',color)
   const v=scene.current
   if(v){
    v.rim.color.set(color);v.rim.intensity=4.8
    v.render(deg,tilt,mag)
    const out=vertical.current
    // Second crop in the same frame and from the same clock, without a second decoder.
    if(out&&out.width){
     const ctx=out.getContext('2d')
     ctx.clearRect(0,0,out.width,out.height)
     const src=surface.current,wide=model.profile==='lvx'&&item.id!==1
     const w=wide?out.width*1.95:out.width,h=w*src.height/out.height
     ctx.drawImage(src,(src.width-w)/2,0,w,src.height,0,(out.height-out.height*out.width/w)/2,out.width,out.height*out.width/w)
    }
   }else{
    const src=viewAt(model,deg)
    for(const [i,el] of poster.current.entries())if(el){
     if(el.getAttribute('src')!==src)el.src=src
     const wide=i===1&&model.profile==='lvx'&&item.id!==1
     el.style.transform='scale('+(wide?mag/1.95:mag)+')'
    }
   }
  }
  draw.current()
  function tick(now){
   if(scrolling()){last=0;id=requestAnimationFrame(tick);return}
   if(last===0)last=now
   if(now-last>=1000/(loaded?(handheld.matches?24:30):14)-1){
    clock.current+=Math.min(.22,(now-last)/1000);last=now;draw.current()
   }
   id=requestAnimationFrame(tick)
  }
  if(active&&playing)id=requestAnimationFrame(tick)
  return ()=>cancelAnimationFrame(id)
 },[list,playing,active,angle,model,loaded])
 const edit=(key,value)=>{
  run(false);clock.current=offset(list.indexOf(current))
  set(list.map(c=>c.id===clip?{...c,[key]:value}:c))
 }
 const reorder=(from,to)=>{
  if(to<0||to>=list.length)return
  const next=list.slice();next.splice(to,0,...next.splice(from,1))
  set(next);clock.current=next.slice(0,to).reduce((s,c)=>s+c.seconds,0)
 }
 return <div className="lu-edit" ref={track}>
  <div className="lu-monitors">{[surface,vertical].map((c,i)=><div className={'lu-screen s'+i} key={i} >
    <img ref={n=>poster.current[i]=n} hidden={loaded} alt="" src={model.views[0]}/>
    <canvas ref={c} aria-label={i?'9:16':'16:9'}/>
   </div>)}</div>
  <div className="lu-edit-tools" data-video={loaded&&typeof VideoEncoder!=='undefined'&&typeof VideoFrame!=='undefined'?'yes':'no'}>
   <div className="lu-timeline" inert={producing}>
    <Button className="lu-round" id={playing?'pause':'play'} label={playing?tr('Pausa','Pause'):tr('Riproduci','Play')} on={()=>run(!playing)}/>
    <div className="lu-track">
     {list.map((c,i)=><button type="button" key={c.id} className={'lu-cut'+(over===i?' over':'')} style={{flex:c.seconds,backgroundImage:'url('+viewAt(model,angle+cuts[c.id][0])+')'}} aria-label={'Clip '+(c.id+1)+', '+c.seconds+' s, '+Math.round(c.zoom*100)+'%'} aria-pressed={clip===c.id} data-cut={i}
       onPointerDown={e=>{if(e.button||!e.isPrimary)return;drag.current={i,x:e.clientX,y:e.clientY,id:e.pointerId}}}
       onPointerMove={e=>{const a=drag.current;if(!horizontal(a,e))return
        if(!a.drag){a.drag=true;run(false);seek(offset(i));grip(e)}
        const n=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-cut]')
        a.to=n?+n.dataset.cut:null;target(a.to??-1)}}
       onPointerUp={()=>{const a=drag.current;if(a?.drag&&a.to!=null)reorder(i,a.to);else if(a&&!a.axis){run(false);seek(offset(i))}drag.current=null;target(-1)}}
       onPointerCancel={()=>{drag.current=null;target(-1)}}
       onClick={e=>{if(!e.detail){run(false);seek(offset(i))}}}
       onKeyDown={e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();run(false);reorder(i,i+(e.key==='ArrowRight'?1:-1))}}}><i/></button>)}
     <Scrub inputRef={slider} min="0" max={total} step=".001" aria-label={tr('Posizione nel reel','Reel position')} onValue={n=>{run(false);seek(n)}}/>
    </div>
    <Button id="shuffle" className="lu-round" label={tr('Mescola','Shuffle')} on={()=>{const a=list.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*i);[a[i],a[j]]=[a[j],a[i]]}clock.current=0;set(a)}}/>
   </div>
   <div className="lu-trim" inert={producing}>
    <output ref={label} aria-live="off"/>
    {[['seconds',tr('Durata','Length'),.5,5,.25],['zoom','Zoom',.6,2,.05]].map(([key,title,min,max,delta])=>
     <div key={key}><span>{title}</span>{[-1,1].map(d=><button type="button" key={d} disabled={d===-1?current[key]<=min:current[key]>=max} aria-label={title+(d===-1?' −':' +')} onClick={()=>edit(key,clamp(+(current[key]+delta*d).toFixed(2),min,max))}>{d===1?'+':'−'}</button>)}<b>{key==='seconds'?current.seconds+'s':Math.round(current.zoom*100)+'%'}</b>
      <Scrub className="lu-fine" min={min} max={max} step={delta} value={current[key]} aria-label={title} aria-valuetext={key==='seconds'?current.seconds+'s':Math.round(current.zoom*100)+'%'} style={{'--amount':100*(current[key]-min)/(max-min)+'%'}} onValue={n=>edit(key,n)}/></div>)}
    <Button id="again" label={tr('Ripristina clip','Reset clips')} on={()=>{clock.current=0;set(startList())}}/>
   </div>
   {loaded&&typeof VideoEncoder!=='undefined'&&typeof VideoFrame!=='undefined'&&<div className="lu-film-save">
    <button type="button" className="lu-action" onClick={exportFilm}>
     <Icon id={producing?'x':'download'}/>{producing?output+'% · '+tr('Annulla','Cancel'):output===-1?tr('Riprova','Try again'):tr('Esporta reel','Export reel')}
    </button>
    {output===-1&&<span role="alert">{tr('Esportazione non riuscita su questo dispositivo.','Export failed on this device.')}</span>}
   </div>}
  </div>
 </div>
}
