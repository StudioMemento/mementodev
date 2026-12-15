import {useState,useEffect,useRef} from 'react'
import {tr,mod,clamp,Button,Icon,Logo,still,lite} from './ui'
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
 const step=d=>{hand.current=null;show(i=>i+d)}
 const swipe={
  onPointerDown(e){
   if(!e.isPrimary||e.button||e.target.closest('a'))return
   hand.current={start:pos.current,x:e.clientX,y:e.clientY,last:e.clientX,t:e.timeStamp,id:e.pointerId,v:0}
   ignore.current=false
  },
  onPointerMove(e){
   const a=hand.current
   if(!a||a.id!==e.pointerId)return
   const dx=e.clientX-a.x
   if(!a.drag){
    if(Math.hypot(dx,e.clientY-a.y)<7)return
    if(Math.abs(dx)<Math.abs(e.clientY-a.y)){hand.current=null;return}
    a.drag=true;ignore.current=true
    cancelAnimationFrame(animation.current);e.currentTarget.setPointerCapture(a.id)
   }
   const stride=Math.min(e.currentTarget.clientWidth*.51,e.currentTarget.clientHeight*.51)
   a.v=(a.last-e.clientX)/stride*1000/Math.max(14,e.timeStamp-a.t);a.last=e.clientX;a.t=e.timeStamp
   // Keep one swipe on the adjacent phone even on a narrow portrait screen.
   const travel=dx/stride
   const past=Math.max(0,Math.abs(travel)-1)
   pos.current=a.start-clamp(travel,-1,1)-Math.sign(travel)*.12*(1-Math.exp(-past));paint.current()
  },
  onPointerUp(e){
   const a=hand.current
   if(!a||a.id!==e.pointerId)return
   hand.current=null
   if(a.drag){
    const speed=e.timeStamp-a.t>110?0:a.v
    const to=clamp(Math.round(pos.current+clamp(speed*.085,-.52,.52)),index-1,index+1)
    if(index===to)snap.current()
    else show(to)
   }
  },
  onPointerCancel(){hand.current=null;snap.current()},
  onLostPointerCapture(){if(hand.current){hand.current=null;snap.current()}},
  onPointerLeave(){if(!hand.current?.drag)hand.current=null},
  onClickCapture(e){if(e.detail&&ignore.current){ignore.current=false;e.preventDefault();e.stopPropagation()}}
 }
 useEffect(()=>{
  let dead=false
  const el=wheel.current
  paint.current=()=>{
   const height=el.clientHeight,width=el.clientWidth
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
    cell.style.transform='translate3d('+((x+.036*s*Math.sin(angle))*height)+'px,-50%,0) translateX(-50%) scale('+s*Math.cos(angle)+','+s+')'
    cell.style.zIndex=String(20-Math.round(a*5))
    const fade=1-clamp((a-1)/.61)
    cell.style.opacity=String(fade)
    cell.style.visibility=fade?'visible':'hidden'
    cell.style.filter='brightness('+(1-.52*clamp(a))+') saturate('+(1-.46*clamp(a))+')'
    return {x:fade?x:20,angle,s,fade}
   })
   scene.current?.paint(values)
  }
  function size(){scene.current?.size(el.clientWidth,el.clientHeight);paint.current()}
  const ro=new ResizeObserver(size);ro.observe(el);size()
  if(!navigator.connection?.saveData)import('./carousel').then(m=>m.makePhones(canvas.current,count)).then(v=>{
   if(dead)return v.dispose();scene.current=v;size();mark(true)
  }).catch(()=>{})
  return ()=>{dead=true;ro.disconnect();scene.current?.dispose()}
 },[])
 useEffect(()=>{
  snap.current=()=>{
   cancelAnimationFrame(animation.current)
   const start=performance.now(),from=pos.current
   const duration=clamp(Math.abs(index-from)*610,260,760)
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
      {at===i&&active&&<Stream key={clip.key} clip={clip} advance={()=>step(1)} progress={f=>{if(progress.current)progress.current.style.transform='scaleX('+clamp(f)+')'}}/>}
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
   const resize=()=>{const w=clamp(Math.round(el.clientWidth*devicePixelRatio),536,1240);v.resize(w,Math.round(w*9/16));vertical.current.width=Math.round(w*.3164);vertical.current.height=Math.round(w*9/16);draw.current()}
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
   label.current.textContent=t.toFixed(1)+' / '+total.toFixed(1)+' s'
   track.current.style.setProperty('--tone',color)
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
   if(last===0)last=now
   if(now-last>=1000/(loaded?30:14)-1){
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
       onPointerDown={e=>{if(e.button)return;run(false);seek(offset(i));drag.current={i,x:e.clientX};e.currentTarget.setPointerCapture(e.pointerId)}}
       onPointerMove={e=>{if(!drag.current)return
        if(Math.abs(e.clientX-drag.current.x)<6){drag.current.to=null;target(-1);return}
        const n=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-cut]')
        drag.current.to=n?+n.dataset.cut:null;target(drag.current.to??-1)}}
       onPointerUp={()=>{if(drag.current?.to!=null)reorder(i,drag.current.to);drag.current=null;target(-1)}} onPointerCancel={()=>{drag.current=null;target(-1)}}
       onClick={e=>{if(e.detail===0){run(false);seek(offset(i))}}}
       onKeyDown={e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();run(false);reorder(i,i+(e.key==='ArrowRight'?1:-1))}}}><i/></button>)}
     <input ref={slider} type="range" className="lu-range" min="0" max={total} step=".001" aria-label={tr('Posizione nel reel','Reel position')} onChange={e=>{run(false);seek(+e.target.value)}}/>
    </div>
    <Button id="shuffle" className="lu-round" label={tr('Mescola','Shuffle')} on={()=>{const a=list.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*i);[a[i],a[j]]=[a[j],a[i]]}clock.current=0;set(a)}}/>
   </div>
   <div className="lu-trim" inert={producing}>
    <output ref={label} aria-live="off"/>
    {[['seconds',tr('Durata','Length'),.5,5,.25],['zoom','Zoom',.6,2,.05]].map(([key,title,min,max,delta])=>
     <div key={key}><span>{title}</span>{[-1,1].map(d=><button type="button" key={d} disabled={d===-1?current[key]<=min:current[key]>=max} aria-label={title+(d===-1?' −':' +')} onClick={()=>edit(key,clamp(+(current[key]+delta*d).toFixed(2),min,max))}>{d===1?'+':'−'}</button>)}<b>{key==='seconds'?current.seconds+'s':Math.round(current.zoom*100)+'%'}</b>
      <input className="lu-fine" type="range" min={min} max={max} step={delta} value={current[key]} aria-label={title} aria-valuetext={key==='seconds'?current.seconds+'s':Math.round(current.zoom*100)+'%'} style={{'--amount':100*(current[key]-min)/(max-min)+'%'}} onChange={e=>edit(key,e.target.valueAsNumber)}/></div>)}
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
