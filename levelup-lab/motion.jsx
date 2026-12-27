import {handheld,scrolling,whenRested,horizontal,grip} from './mobile'
import {useState,useEffect,useRef,useLayoutEffect} from 'react'
import {useRendererLifetime,useStageResize,tr,mod,clamp,Button,lite,Scrub,Icon} from './ui'
import {viewAt} from './product'
import {sets,cuts,lens,light,compose} from './scene'

// Keep thin hardware readable in the film strip without changing the edit.
function previewAngle(model,deg){
 const a=deg*Math.PI/180
 if(['aorus','gpu','phone'].includes(model.profile)&&Math.abs(Math.cos(a))<.56){
  return Math.round(deg/180)*180+(Math.sin(a)<0?-32:32)
 }
 return deg
}
const defaults=()=>[0,5,6,7,4].map((id,uid)=>({id,uid,seconds:2}))
const totalOf=list=>list.reduce((s,c)=>s+c.seconds,0)
const begin=(l,i)=>totalOf(l.slice(0,i))
const limits={seconds:[.75,4.5,.25]}
const value=c=>c.seconds+'s'
export function Edit({active,warm,model,angle}){
 const watch=useStageResize(warm)
 const [list,set]=useState(defaults),[playing,run]=useState(!lite),[clip,select]=useState(0),[over,target]=useState(-1),[loaded,mark]=useState(false)
 const [bound,bind]=useState(warm?model.profile:null)
 const [flat,useFlat]=useState(!!navigator.connection?.saveData)
 const [edition,applied]=useState(null)
 const rendered=edition===model&&loaded&&bound===model.profile
 const [armed,arm]=useState(false),film=useRef()
 useEffect(()=>arm(false),[model])
 const previews=useRef(new Map())
 // Selection and the playhead are independent. Leaving the selection
 // keeps the exact current frame and all edits, including trimmed lengths.
 useEffect(()=>{
  if(!armed)return
  if(!active){arm(false);return}
  const host=film.current.closest('.cut-editor')
  function outside(e){
   if(host.contains(e.target)&&e.target.closest?.('.cut-main, .clip-island'))return
   arm(false)
  }
  function escape(e){
   if(e.key!=='Escape')return
   if(host.querySelector('.clip-island')?.contains(document.activeElement))
    host.querySelector('.cut-main[aria-pressed=true]')?.focus({preventScroll:true})
   arm(false)
  }
  const events=['pointerdown','click','focusin']
  for(const name of events)document.addEventListener(name,outside,true)
  document.addEventListener('keydown',escape,true)
  return ()=>{
   for(const name of events)document.removeEventListener(name,outside,true)
   document.removeEventListener('keydown',escape,true)
  }
 },[armed,active])
 const serial=useRef(5)
 function variations(i){
  const pool=cuts.map((_,n)=>n).filter(n=>!list.some(c=>c.id===n))
  // Once all camera moves are in use, vary the angle and keep the neighbours distinct.
  const candidates=pool.length?pool:cuts.map((_,n)=>n).filter(n=>![list[i]?.id,list[i-1]?.id,list[i+1]?.id].includes(n))
  return {id:candidates[Math.floor(Math.random()*candidates.length)],azimuth:Math.random()*40-20,zoom:.95+Math.random()*.11,arc:.72+Math.random()*.65}
 }
 function focusCut(next,i,editing=true){
  arm(editing)
  clock.current=begin(next,i)+.32*next[i].seconds
  run(false);set(next);report(null)
  requestAnimationFrame(()=>reveal(i))
 }
 function remix(i){focusCut(list.map((c,k)=>k===i?{...c,...variations(i)}:c),i)}
 function append(){
  const cut={...variations(list.length),uid:serial.current++,seconds:2}
  focusCut([...list,cut],list.length,false)
 }
 function remove(i){
  if(list.length<2)return
  const next=list.filter((_,k)=>k!==i)
  focusCut(next,Math.min(i,next.length-1))
 }
 const mode='seconds',[output,report]=useState(null)
 const surface=useRef(),vertical=useRef(),track=useRef(),clock=useRef(0),drag=useRef(),scene=useRef(),draw=useRef(()=>{}),job=useRef(),current=useRef(),first=useRef(),seekbar=useRef()
 const total=totalOf(list),producing=output!==null&&output>=0
 const latest=useRef(model);latest.current=model
 const viewport=useRef(),wideMonitor=useRef(false)
 function shuffle(){
  arm(false)
  const prev=new Set(list.map(c=>c.id)),ids=cuts.map((_,i)=>i),mix=a=>{
   for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
   return a
  }
  const pool=mix(ids.filter(i=>!prev.has(i))).concat(mix(ids.filter(i=>prev.has(i))))
  while(pool.length<list.length){
   const more=mix([...ids])
   if(more[0]===pool.at(-1))more.push(more.shift())
   pool.push(...more)
  }
  const order=pool.slice(0,list.length)
  const close=order.findIndex(i=>[0,2,4,11].includes(i))
  if(close>=0)order.push(order.splice(close,1)[0])
  clock.current=0;set(list.map((c,i)=>({id:order[i],uid:c.uid,seconds:c.seconds,azimuth:Math.random()*24-12})))
  report(null);viewport.current.scrollLeft=0
 }
 function reveal(i){
  const area=viewport.current,tile=track.current?.querySelector('[data-cut="'+i+'"]')
  if(!area||!tile||area.scrollWidth<=area.clientWidth)return
  const x=tile.offsetLeft,y=x+tile.offsetWidth
  if(x<area.scrollLeft||y>area.scrollLeft+area.clientWidth)area.scrollTo({left:x-(area.clientWidth-tile.offsetWidth)/2,behavior:lite?'instant':'smooth'})
 }

 const index=list.findIndex(item=>item.uid===clip),selected=list[index]||list[0],enabled=armed&&!playing&&!producing&&index>=0
 useLayoutEffect(()=>{
   const el=viewport.current,host=film.current
   let frame=0
   function align(){
    frame=0
    const left=el.scrollLeft,w=el.clientWidth
    host.toggleAttribute('data-back',left>1)
    host.toggleAttribute('data-next',el.scrollWidth-w-left>1)

   }
   function schedule(){if(!frame)frame=requestAnimationFrame(align)}
   align()
   const ro=new ResizeObserver(schedule)
   ro.observe(el);ro.observe(track.current)
   el.addEventListener('scroll',schedule,{passive:true})
   return()=>{el.removeEventListener('scroll',schedule);ro.disconnect();cancelAnimationFrame(frame)}
 },[index,list,playing,producing])
 const changeKey=(c,key,x)=>{const [min,max,d]=limits[key];return {...c,[key]:clamp(+(Math.round(x/d)*d).toFixed(2),min,max)}}
 const seek=n=>{clock.current=clamp(n,0,total-.001);draw.current()}
 // Keep the current material program between viewport entries. A product
 // change off screen is resolved once, when the visitor reaches the editor.
 useEffect(()=>{if(warm)bind(model.profile)},[warm,model.profile])
 useRendererLifetime(warm,()=>bind(null))
 useEffect(()=>{
  mark(false);applied(null)
  if(!bound)return
  let dead=false,ro,canvas=document.createElement('canvas'),v
  const el=surface.current
  const monitors=el.parentElement
  const resize=()=>{
   const wide=wideMonitor.current=el.clientWidth>0
   const density=Math.min(devicePixelRatio,wide?1.24:1.38)
   const h=Math.round(clamp(vertical.current.clientHeight*density,wide?210:390,wide?510:672))
   const w=Math.round(h*16/9),portraitWidth=Math.round(h*9/16)
   const renderWidth=wide?w:portraitWidth
   if(el.height!==h||v&&(v.renderer.domElement.width!==renderWidth||v.renderer.domElement.height!==h)){
    delete monitors.dataset.painted
    el.width=w;el.height=h;vertical.current.width=portraitWidth;vertical.current.height=h
    v?.resize(renderWidth,h);draw.current()
   }
  }
  ro=watch(resize);ro.observe(monitors);resize()
  function lost(e){e.preventDefault();useFlat(true);mark(false);v?.destroy();v=null;scene.current=null;draw.current()}
  canvas.addEventListener('webglcontextlost',lost)
  const startFrame=flat?null:requestAnimationFrame(()=>{
   import('./turntable').then(m=>dead?null:m.makeView(canvas,model,true)).then(async next=>{
   if(!next)return
   if(dead){next.destroy();next.renderer.forceContextLoss();return}
   v=next;if(latest.current.profile===bound)await v.tint(latest.current.id)
   if(dead)return
   scene.current=v;resize();mark(true);draw.current()
   }).catch(()=>{if(!dead)useFlat(true)})
  })
  return ()=>{dead=true;if(startFrame!==null)cancelAnimationFrame(startFrame);ro.disconnect();canvas.removeEventListener('webglcontextlost',lost);v?.destroy();v?.renderer.forceContextLoss();scene.current=null}
 },[bound,flat])
 useEffect(()=>{
  let dead=false
  const v=scene.current
  if(v&&warm&&bound===model.profile)v.tint(model.id).then(ok=>{
   if(ok&&!dead&&v===scene.current&&v.tone===model.id&&latest.current===model){applied(model);draw.current()}
  }).catch(()=>{if(!dead){mark(false);useFlat(true)}})
  return ()=>{dead=true}
 },[model,loaded,warm,bound])
 useEffect(()=>{
  previews.current.clear()
  delete vertical.current.parentNode.dataset.painted
  for(const canvas of [surface.current,vertical.current])canvas.getContext('2d').clearRect(0,0,canvas.width,canvas.height)
  report(null)
  return ()=>{job.current?.abort();job.current=null}
 },[model,angle])
 useEffect(()=>{
  if(!warm||!rendered)return
  let cancelNext
  const queue=list.slice()
  const next=()=>{
   if(!queue.length)return
   if(scene.current?.pending()){cancelNext=whenRested(next);return}
   const c=queue.shift(),v=scene.current
   if(!v||v.tone!==model.id||v.profile!==model.profile)return
   const dest=track.current.querySelector('[data-uid="'+c.uid+'"] canvas')
   if(dest){
    const ratio=dest.clientWidth/Math.max(1,dest.clientHeight)||16/9
    const stamp=[ratio,angle,c.id,c.azimuth,c.zoom,c.arc,model.profile,model.id].join('/')
    let bitmap=previews.current.get(stamp)
    if(!bitmap){
     const pose=lens(model,angle,c,.32)
     pose.defocus=0
     const w=Math.min(v.renderer.domElement.width,360,Math.floor(v.renderer.domElement.height*ratio)),h=Math.max(1,Math.round(w/ratio))
     Object.assign(pose,{thumbnail:{w,h},monitor:true,full:true,fill:.84,minimum:.1,offset:[0,0],roll:pose.roll*.25})
     pose.deg=previewAngle(model,pose.deg)
     bitmap=document.createElement('canvas');bitmap.width=w;bitmap.height=h
     light(v,pose);compose(bitmap,v.renderer.domElement,pose)
     if(previews.current.size>14)previews.current.delete(previews.current.keys().next().value)
     previews.current.set(stamp,bitmap)
    }
    dest.width=bitmap.width;dest.height=bitmap.height
    dest.getContext('2d').drawImage(bitmap,0,0);dest.style.visibility='visible'
   }
   if(queue.length)cancelNext=whenRested(next)
  }
  cancelNext=whenRested(next)
  return ()=>cancelNext?.()
 },[list,angle,model,warm,rendered])
 useEffect(()=>{
  let id,last,dead=false
  draw.current=()=>{
   if(dead||!warm||bound!==model.profile)return
   const t=clock.current=mod(clock.current,total)
   let i=0,local=t
   while(i<list.length-1&&local>=list[i].seconds){local-=list[i].seconds;i++}
   const item=list[i],s=lens(model,angle,item,local/item.seconds)
   if(current.current!==item.uid){select(item.uid);current.current=item.uid;reveal(i)}
   
   const tile=track.current.querySelector('[data-cut="'+i+'"]')
   if(tile)tile.style.setProperty('--local',local/item.seconds*100+'%')
   seekbar.current.value=t
   seekbar.current.style.setProperty('--pos',t/total*100+'%')
   const v=scene.current
   let src
   if(handheld.matches)s.defocus*=.68
   if(v&&rendered&&v.profile===model.profile&&v.tone===model.id){
    src=v.renderer.domElement
    if(src.width>src.height){light(v,s);compose(surface.current,src,s)}
    s.monitor=true;light(v,s,true)
    compose(vertical.current,src,s,true)
    if(!vertical.current.parentNode.hasAttribute('data-painted'))vertical.current.parentNode.dataset.painted='' 
    return
   }
   else{
    src=first.current
    // Draw the first shot into both monitors while shaders compile. Playback
    // and capture still use the real renderer once it has been prepared.
    const path=flat?viewAt(model,s.deg):model.views[0]
    if(src.getAttribute('src')!==path){
     if(!src.complete)return
     src.src=path
    }
    if(!src.complete||!src.naturalWidth)return
    s.fallback=true
   }
   if(wideMonitor.current)compose(surface.current,src,s)
   compose(vertical.current,src,s,true)
    if(!vertical.current.parentNode.hasAttribute('data-painted'))vertical.current.parentNode.dataset.painted='' 
  }
  draw.current()
  // Keep the edit running through vertical scroll. Reduce draw frequency
  // on touch devices without dropping time from the two preview monitors.
  const tick=now=>{
   if(!last)last=now
   const frameMs=!loaded?78:handheld.matches?(scrolling()?50:40):32
   if(now-last>=frameMs&&!scene.current?.pending()){
    clock.current+=Math.min(.18,(now-last)/1000);last=now;draw.current()
   }
   id=requestAnimationFrame(tick)
  }
  if(active&&playing&&(rendered||flat))id=requestAnimationFrame(tick)
  return()=>{dead=true;cancelAnimationFrame(id)}
 },[list,playing,active,warm,angle,model,loaded,rendered,bound,flat])
 function edit(i,key,x){
  run(false)
  const next=list.map((item,k)=>k===i?changeKey(item,key,x):item)
  clock.current=begin(next,i)+.26*next[i].seconds
  set(next)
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
  else if(!a.drag&&!a.axis){arm(true);run(false);seek(begin(list,a.i)+list[a.i].seconds*Math.min(.999,a.pct))}
  drag.current=null;target(-1)
 }
 async function exportFilm(){
  if(job.current){job.current.abort();return}
  arm(false)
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
 function handle(side){
  return <div className="trim-handle" data-side={side} role="slider" tabIndex={0}
   aria-label={side<0?tr('Regola durata da sinistra','Adjust duration from left'):tr('Regola durata da destra','Adjust duration from right')}
   aria-valuemin={limits.seconds[0]} aria-valuemax={limits.seconds[1]}
   aria-valuenow={selected.seconds} aria-valuetext={value(selected)}
   onPointerDown={e=>{
    if(e.button||!e.isPrimary)return
    grip(e)
    drag.current={id:e.pointerId,x:e.clientX,y:e.clientY,origin:selected.seconds,step:clamp(total/track.current.clientWidth,.016,.036)}
   }}
   onPointerMove={e=>{
    const a=drag.current
    if(!a?.step||!horizontal(a,e))return
    const seconds=changeKey(selected,mode,a.origin+side*(e.clientX-a.x)*a.step).seconds
    if(seconds!==selected.seconds)edit(index,mode,seconds)
   }}
   onLostPointerCapture={()=>drag.current=null}
   onKeyDown={e=>{
    const delta=({ArrowUp:1,ArrowDown:-1,ArrowRight:side,ArrowLeft:-side})[e.key]
    if(delta){e.preventDefault();edit(index,mode,selected.seconds+delta*limits.seconds[2])}
   }}><i/></div>
 }
 const buttons=[
  [playing?'pause':'play',playing?tr('Pausa','Pause'):tr('Riproduci','Play'),()=>{arm(false);run(!playing)}],
  ['plus',tr('Aggiungi clip','Add clip'),append],
  ['shuffle',tr('Mescola','Shuffle'),shuffle],
  ['again',tr('Ripristina clip','Reset clips'),()=>{arm(false);clock.current=0;set(defaults());viewport.current.scrollLeft=0;run(false);report(null)}],
  [producing?'x':'download',producing?tr('Annulla','Cancel'):tr('Esporta reel','Export reel'),exportFilm]
 ]
 return <div className="cut-editor">
  <img ref={first} src={model.views[0]} alt="" onLoad={()=>draw.current()}/>
  <div className="cut-monitors" data-preview={model.profile} style={model.profile==='off'&&model.id===0?undefined:{'--model-preview':'url('+model.views[0]+')'}} aria-busy={!flat&&!rendered}>
   <canvas ref={surface} aria-label="16:9"/><canvas ref={vertical} aria-label="9:16"/>
  </div>

  <div className="film-strip" inert={producing} ref={film}>
  <div ref={viewport} className="film-window"><div className="cut-film" style={{'--runtime':total,'--clips':list.length}} ref={track}>
   {list.map((c,i)=><div className={'cut-item'+(over===i?' over':'')} key={c.uid} data-id={c.id} data-uid={c.uid} data-selected={enabled&&clip===c.uid?"":undefined} data-cut={i} style={{flex:c.seconds,'--sky':sets[c.id][1],'--foot':sets[c.id][2],'--key':sets[c.id][3]}}>
    <button className="cut-main" type="button" aria-pressed={enabled&&clip===c.uid} aria-label={'Clip '+(i+1)+' · '+sets[c.id][0]}
     onPointerDown={e=>{if(e.button||!e.isPrimary)return
      const box=e.currentTarget.getBoundingClientRect()
      drag.current={i,x:e.clientX,y:e.clientY,id:e.pointerId,pct:clamp((e.clientX-box.left)/box.width,0,.98)}}}
     onPointerMove={e=>{const a=drag.current;if(!horizontal(a,e))return
      if(e.pointerType==="touch"&&viewport.current.scrollWidth>viewport.current.clientWidth){
       // A scrub through the strip should never compete with the auto-follow.
       if(playing)run(false)
       return
      }
      if(!a.drag){a.drag=true;arm(true);run(false);seek(begin(list,i));grip(e)}
      const n=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-cut]')
      a.to=n?+n.dataset.cut:null;target(a.to??-1)}}
     onPointerUp={drop} onPointerCancel={()=>{drag.current=null;target(-1)}}
     onClick={e=>{if(!e.detail){arm(true);run(false);seek(begin(list,i))}}}
     onKeyDown={e=>{if(e.key==='Delete'){e.preventDefault();remove(i)}else if(['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();reorder(i,i+(e.key==='ArrowRight'?1:-1))}}}>
      {flat?<img alt="" className="mm-true-colour" src={viewAt(model,previewAngle(model,lens(model,angle,c,.32).deg))}/>:
       <canvas key={[model.profile,model.id,angle,c.azimuth].join('/')} width="320" height="180" aria-hidden="true"/>}

    </button>
    {clip===c.uid&&<i className="cut-head"/>}
   </div>)}
   </div></div></div>
   <div className="cut-cue" inert={producing}><Scrub inputRef={seekbar} defaultValue={0} min={0} max={total} step=".001" aria-label={tr('Posizione nel reel','Reel position')} onValue={t=>{arm(false);run(false);seek(t)}}/>
  </div>
   <div className="clip-island" inert={!enabled} aria-disabled={!enabled} role="group" aria-label={!enabled?tr("Seleziona una clip","Select a clip"):'Clip '+(index+1)+' · '+value(selected)}>
    {handle(-1)}
    <Button id="l" label={tr('Sposta a sinistra','Move left')} disabled={!enabled||index===0} on={()=>reorder(index,index-1)}/>
    <Button id="star" className="cut-spark" disabled={!enabled} label={tr('Cambia ripresa','Change shot')} on={()=>remix(index)}/>
    <Button id="trash" label={tr('Elimina clip','Delete clip')} disabled={!enabled||list.length===1} on={()=>remove(index)}/>
    <Button id="r" label={tr('Sposta a destra','Move right')} disabled={!enabled||index===list.length-1} on={()=>reorder(index,index+1)}/>
    {handle(1)}
    <output className="clip-time">{value(selected)}</output>
   </div>
  <div className="cut-tools">{buttons.map(([id,label,fn,pressed],i)=><Button key={i} className="glass-key" id={id} active={pressed} label={label} on={fn} disabled={producing&&id!=='x'}/>)}</div>
  {output!==null&&<div className="cut-hint" role="status">{producing?output+' %':tr('Esportazione non supportata in questo browser.','This browser cannot export the video.')}</div>}
 </div>
}
