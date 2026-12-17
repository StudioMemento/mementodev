import {handheld,scrolling,horizontal,grip} from './mobile'
import {useState,useEffect,useRef} from 'react'
import {useStageResize,tr,mod,clamp,Button,lite,Scrub,Icon} from './ui'
import {viewAt} from './product'
import {sets,cuts,lens,light,compose} from './scene'

const defaults=()=>[0,5,6,7,4].map(id=>({id,seconds:2}))
const totalOf=list=>list.reduce((s,c)=>s+c.seconds,0)
const begin=(l,i)=>totalOf(l.slice(0,i))
const limits={seconds:[.75,4.5,.25]}
const value=c=>c.seconds+'s'
export function Edit({active,model,angle}){
 const watch=useStageResize(active)
 const [list,set]=useState(defaults),[playing,run]=useState(!lite),[clip,select]=useState(0),[over,target]=useState(-1),[loaded,mark]=useState(false)
 const [bound,bind]=useState(model.profile)
 const [edition,applied]=useState(null)
 const rendered=edition===model&&loaded&&bound===model.profile
 const previews=useRef(new Map())
 function remix(i){
  const pool=cuts.map((_,n)=>n).filter(n=>!list.some(c=>c.id===n))
  const id=pool[Math.floor(Math.random()*pool.length)]
  const next={id,seconds:list[i].seconds,azimuth:Math.random()*40-20,zoom:.95+Math.random()*.11,arc:.72+Math.random()*.65}
  clock.current=begin(list,i)+.32*next.seconds
  run(false);set(list.map((c,k)=>k===i?next:c));report(null)
 }
 const mode='seconds',[output,report]=useState(null)
 const surface=useRef(),vertical=useRef(),track=useRef(),clock=useRef(0),drag=useRef(),scene=useRef(),draw=useRef(()=>{}),job=useRef(),current=useRef(),first=useRef(),seekbar=useRef()
 const total=totalOf(list),producing=output!==null&&output>=0
 const latest=useRef(model);latest.current=model
 const viewport=useRef(),durations=useRef(new Map())
 function shuffle(){
  const prev=new Set(list.map(c=>c.id)),pool=cuts.map((_,i)=>i).filter(i=>!prev.has(i))
  for(let i=pool.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]]}
  const a=pool.slice(0,list.length)
  // End on an establishing shot when one is available.
  const close=a.findIndex(i=>[0,2,4,11].includes(i))
  if(close>=0)a.push(a.splice(close,1)[0])
  clock.current=0;set(a.map(id=>({id,seconds:durations.current.get(id)??2})))
  viewport.current.scrollLeft=0
 }
 function reveal(i){
  const area=viewport.current,tile=track.current?.querySelector('[data-cut="'+i+'"]')
  if(!area||!tile||area.scrollWidth<=area.clientWidth)return
  const x=tile.offsetLeft,y=x+tile.offsetWidth
  if(x<area.scrollLeft||y>area.scrollLeft+area.clientWidth)area.scrollTo({left:x-(area.clientWidth-tile.offsetWidth)/2,behavior:lite?'instant':'smooth'})
 }

 const changeKey=(c,key,x)=>{const [min,max,d]=limits[key];return {...c,[key]:clamp(+(Math.round(x/d)*d).toFixed(2),min,max)}}
 const seek=n=>{clock.current=clamp(n,0,total-.001);draw.current()}
 // Keep the current material program between viewport entries. A product
 // change off screen is resolved once, when the visitor reaches the editor.
 useEffect(()=>{
  if(active){bind(model.profile);return}
  if(!handheld.matches)return
  const release=setTimeout(()=>bind(null),16000)
  return ()=>clearTimeout(release)
 },[active,model.profile])
 useEffect(()=>{
  mark(false);applied(null)
  if(!bound)return
  let dead=false,ro,canvas=document.createElement('canvas'),v
  const el=surface.current
  const resize=()=>{
   const w=Math.round(clamp(el.clientWidth*Math.min(devicePixelRatio,1.35),380,handheld.matches?690:1080)),h=Math.round(w*9/16)
   if(w!==el.width||v&&v.renderer.domElement.width!==w){
    el.width=w;el.height=h;vertical.current.width=Math.round(h*9/16);vertical.current.height=h
    v?.resize(w,Math.round(h*1.52));draw.current()
   }
  }
  ro=watch(resize);ro.observe(el);resize()
  function lost(e){e.preventDefault();mark(false);v?.destroy();v=null;scene.current=null;draw.current()}
  canvas.addEventListener('webglcontextlost',lost)
  if(!navigator.connection?.saveData)import('./turntable').then(m=>m.makeView(canvas,model,true)).then(async next=>{
   if(dead){next.destroy();next.renderer.forceContextLoss();return}
   v=next;if(latest.current.profile===bound)await v.tint(latest.current.id)
   if(dead)return
   scene.current=v;resize();mark(true);draw.current()
  }).catch(()=>{})
  return ()=>{dead=true;ro.disconnect();canvas.removeEventListener('webglcontextlost',lost);v?.destroy();v?.renderer.forceContextLoss();scene.current=null}
 },[bound])
 useEffect(()=>{
  let dead=false
  const v=scene.current
  if(v&&active&&bound===model.profile)v.tint(model.id).then(ok=>{
   if(ok&&!dead&&v===scene.current&&v.tone===model.id&&latest.current===model){applied(model);draw.current()}
  }).catch(()=>{if(!dead)mark(false)})
  return ()=>{dead=true}
 },[model,loaded,active,bound])
 useEffect(()=>{
  previews.current.clear()
  for(const canvas of [surface.current,vertical.current])canvas.getContext('2d').clearRect(0,0,canvas.width,canvas.height)
  report(null)
  return ()=>{job.current?.abort();job.current=null}
 },[model,angle])
 useEffect(()=>{
  if(!active||!rendered)return
  let frame
  const queue=list.slice()
  const next=()=>{
   if(!queue.length)return
   if(scrolling()){frame=requestAnimationFrame(next);return}
   const c=queue.shift(),v=scene.current
   if(!v||v.tone!==model.id||v.profile!==model.profile)return
   const dest=track.current.querySelector('[data-id="'+c.id+'"] canvas')
   if(dest){
    const stamp=[angle,c.id,c.azimuth,model.profile,model.id].join('/')
    let bitmap=previews.current.get(stamp)
    if(!bitmap){
     const pose=lens(model,angle,c,.32)
     pose.defocus=0
     bitmap=document.createElement('canvas');bitmap.width=320;bitmap.height=180
     light(v,pose);compose(bitmap,v.renderer.domElement,pose)
     if(previews.current.size>14)previews.current.delete(previews.current.keys().next().value)
     previews.current.set(stamp,bitmap)
    }
    dest.getContext('2d').drawImage(bitmap,0,0);dest.style.visibility='visible'
   }
   if(queue.length)frame=requestAnimationFrame(next)
  }
  frame=requestAnimationFrame(next)
  return ()=>cancelAnimationFrame(frame)
 },[list,angle,model,active,rendered])
 useEffect(()=>{
  let id,last,dead=false
  draw.current=()=>{
   if(dead||!active||bound!==model.profile)return
   const t=clock.current=mod(clock.current,total)
   let i=0,local=t
   while(i<list.length-1&&local>=list[i].seconds){local-=list[i].seconds;i++}
   const item=list[i],s=lens(model,angle,item,local/item.seconds)
   if(current.current!==item.id){select(item.id);current.current=item.id;reveal(i)}
   
   const tile=track.current.querySelector('[data-cut="'+i+'"]')
   if(tile)tile.style.setProperty('--local',local/item.seconds*100+'%')
   seekbar.current.value=t
   seekbar.current.style.setProperty('--pos',t/total*100+'%')
   const v=scene.current
   let src
   if(handheld.matches)s.defocus=0
   if(v&&rendered&&v.profile===model.profile&&v.tone===model.id){light(v,s);src=v.renderer.domElement}
   else{
    src=first.current
    const path=viewAt(model,s.deg)
    if(src.getAttribute('src')!==path){
     if(!src.complete)return
     src.src=path
    }
    if(!src.complete||!src.naturalWidth)return
    s.fallback=true
   }
   compose(surface.current,src,s)
   compose(vertical.current,src,s,true)
  }
  draw.current()
  const tick=now=>{
   if(!last||scrolling())last=now
   if(now-last>=(loaded?(handheld.matches?40:32):78)){
    clock.current+=Math.min(.18,(now-last)/1000);last=now;draw.current()
   }
   id=requestAnimationFrame(tick)
  }
  if(active&&playing)id=requestAnimationFrame(tick)
  return()=>{dead=true;cancelAnimationFrame(id)}
 },[list,playing,active,angle,model,loaded,rendered,bound])
 function edit(i,key,x){
  run(false)
  const next=list.map((item,k)=>k===i?changeKey(item,key,x):item)
  clock.current=begin(next,i)+.26*next[i].seconds
  durations.current.set(next[i].id,next[i].seconds);set(next)
 }
 function reorder(from,to){
  if(to<0||to>=list.length)return
  const next=list.slice();next.splice(to,0,...next.splice(from,1))
  set(next);clock.current=begin(next,to)+.001;run(false);requestAnimationFrame(()=>reveal(to))
 }
 function drop(e){
  const a=drag.current
  if(!a)return
  if(a.drag&&a.to!=null&&a.to!==a.i)reorder(a.i,a.to)
  else if(!a.drag&&!a.axis){run(false);seek(begin(list,a.i)+list[a.i].seconds*a.pct)}
  drag.current=null;target(-1)
 }
 async function exportFilm(){
  if(job.current){job.current.abort();return}
  run(false)
  const token=job.current=new AbortController()
  report(0)
  try{
   const {renderFilm}=await import('./record')
   await renderFilm({model,list,frame:(item,f)=>lens(model,angle,item,f),signal:token.signal,progress:n=>{if(job.current===token)report(n)}})
   if(job.current===token)report(null)
  }catch(e){if(job.current===token)report(token.signal.aborted?null:-1)}
  finally{if(job.current===token)job.current=null}
 }
 const buttons=[
  [playing?'pause':'play',playing?tr('Pausa','Pause'):tr('Riproduci','Play'),()=>run(!playing)],
  ['shuffle',tr('Mescola','Shuffle'),shuffle],
  ['again',tr('Ripristina clip','Reset clips'),()=>{clock.current=0;durations.current.clear();set(defaults());viewport.current.scrollLeft=0;run(false);report(null)}],
  [producing?'x':'download',producing?tr('Annulla','Cancel'):tr('Esporta reel','Export reel'),exportFilm]
 ]
 return <div className="cut-editor">
  <img ref={first} src={model.views[0]} alt="" onLoad={()=>draw.current()}/>
  <div className="cut-monitors">
   <canvas ref={surface} aria-label="16:9"/><canvas ref={vertical} aria-label="9:16"/>
  </div>

  <div ref={viewport} className="film-window" inert={producing}><div className="cut-film" style={{'--runtime':total}} ref={track}>
   {list.map((c,i)=><div className={'cut-item'+(over===i?' over':'')} key={c.id} data-id={c.id} data-selected={!playing&&clip===c.id?"":undefined} data-cut={i} style={{flex:c.seconds,'--sky':sets[c.id][1],'--foot':sets[c.id][2],'--key':sets[c.id][3]}}>
    <button className="cut-main" type="button" aria-pressed={clip===c.id} aria-label={'Clip '+(c.id+1)+' · '+sets[c.id][0]}
     onPointerDown={e=>{if(e.button||!e.isPrimary)return
      const box=e.currentTarget.getBoundingClientRect()
      drag.current={i,x:e.clientX,y:e.clientY,id:e.pointerId,pct:clamp((e.clientX-box.left)/box.width,0,.98)}}}
     onPointerMove={e=>{const a=drag.current;if(!horizontal(a,e)||e.pointerType==="touch"&&viewport.current.scrollWidth>viewport.current.clientWidth)return
      if(!a.drag){a.drag=true;run(false);seek(begin(list,i));grip(e)}
      const n=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-cut]')
      a.to=n?+n.dataset.cut:null;target(a.to??-1)}}
     onPointerUp={drop} onPointerCancel={()=>{drag.current=null;target(-1)}}
     onClick={e=>{if(!e.detail){run(false);seek(begin(list,i))}}}
     onKeyDown={e=>{if(['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();reorder(i,i+(e.key==='ArrowRight'?1:-1))}}}>
      <img alt="" className="mm-true-colour" style={{transform:'scale('+Math.min(cuts[c.id][4],2.65)+') translateY('+(c.id===5||c.id===1?18:0)+'%)'}} src={viewAt(model,lens(model,angle,c,.32).deg)}/>
       <canvas key={[model.profile,model.id,angle,c.azimuth].join('/')} width="320" height="180" aria-hidden="true"/>
       <span>{value(c)}</span>
    </button>
    <button className="cut-remix" type="button" aria-label={tr('Nuova variante per la clip ','New variation for clip ')+(i+1)} onClick={()=>remix(i)}><Icon id="star"/></button>
    {clip===c.id&&<i className="cut-head"/>}
    {!playing&&clip===c.id&&<div className="cut-arrows">
     {[-1,1].map(d=><button type="button"  key={d} disabled={i+d<0||i+d>=list.length}
      aria-label={d<0?tr('Sposta a sinistra','Move left'):tr('Sposta a destra','Move right')} onClick={()=>reorder(i,i+d)}>
      <Icon id={d<0?'l':'r'}/></button>)}
    </div>}
    {[-1,1].map(side=><div key={side} className={'cut-edge '+(side<0?'in':'out')} role="slider"  tabIndex={0} aria-label={tr('Durata','Duration')+' clip '+(c.id+1)+(side<0?tr(' · sinistra',' · left'):tr(' · destra',' · right'))} aria-valuemin={limits[mode][0]} aria-valuemax={limits[mode][1]} aria-valuenow={c[mode]} aria-valuetext={value(c,mode)}
     onPointerDown={e=>{if(e.button||!e.isPrimary)return;run(false);grip(e);drag.current={id:e.pointerId,i,x:e.clientX,y:e.clientY,origin:c[mode],step:Math.min(.045,total/track.current.clientWidth)};seek(begin(list,i)+.2*c.seconds)}}
     onPointerMove={e=>{const a=drag.current;if(!a?.step||e.pointerId!==a.id)return
       const next=changeKey(c,mode,a.origin+side*(e.clientX-a.x)*a.step).seconds
       if(next!==c.seconds)edit(i,mode,next)}}
     onLostPointerCapture={()=>drag.current=null}
     onKeyDown={e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();edit(i,mode,c[mode]+(e.key==='ArrowRight'?1:-1)*limits[mode][2])}}}/>)}
   </div>)}
   </div></div>
   <div className="cut-cue" inert={producing}><Scrub inputRef={seekbar} defaultValue={0} min={0} max={total} step=".001" aria-label={tr('Posizione nel reel','Reel position')} onValue={t=>{run(false);seek(t)}}/>
  </div>
  <div className="cut-tools">{buttons.map(([id,label,fn,pressed],i)=><Button key={i} className="glass-key" id={id} active={pressed} label={label} on={fn} disabled={producing&&i!==3}/>)}</div>
  {output!==null&&<div className="cut-hint" role="status">{producing?output+' %':tr('Esportazione non supportata in questo browser.','This browser cannot export the video.')}</div>}
 </div>
}
