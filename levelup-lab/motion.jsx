import {handheld,scrolling,horizontal,grip} from './mobile'
import {useState,useEffect,useRef} from 'react'
import {tr,mod,clamp,Button,Icon,lite} from './ui'
import {viewAt} from './product'
import {sets,cuts,lens,light,compose} from './scene'

const defaults=()=>cuts.map((a,id)=>({id,seconds:2,zoom:1}))
const totalOf=list=>list.reduce((s,c)=>s+c.seconds,0)
const begin=(l,i)=>totalOf(l.slice(0,i))
const limits={zoom:[.65,1.8,.05],seconds:[.75,4.5,.25]}
const value=(c,mode)=>mode==='seconds'?c.seconds+'s':Math.round(c.zoom*100)+'%'
export function Edit({active,model,angle}){
 const [list,set]=useState(defaults),[playing,run]=useState(!lite),[clip,select]=useState(0),[over,target]=useState(-1),[loaded,mark]=useState(false)
 const [mode,tool]=useState('seconds'),[output,report]=useState(null)
 const surface=useRef(),vertical=useRef(),track=useRef(),playhead=useRef(),clock=useRef(0),drag=useRef(),scene=useRef(),draw=useRef(()=>{}),label=useRef(),job=useRef(),current=useRef(),first=useRef(),seekbar=useRef()
 const total=totalOf(list),producing=output!==null&&output>=0
 const latest=useRef(model);latest.current=model
 const activeClip=list.find(c=>c.id===clip)
 const changeKey=(c,key,x)=>{const [min,max,d]=limits[key];return {...c,[key]:clamp(+(Math.round(x/d)*d).toFixed(2),min,max)}}
 const seek=n=>{clock.current=clamp(n,0,total-.001);draw.current()}
 useEffect(()=>{
  mark(false)
  let dead=false,ro,canvas=document.createElement('canvas'),v
  const el=surface.current
  const resize=()=>{
   const w=Math.round(clamp(el.clientWidth*Math.min(devicePixelRatio,1.35),380,handheld.matches?690:1080)),h=Math.round(w*9/16)
   if(w!==el.width||v&&v.renderer.domElement.width!==w){
    el.width=w;el.height=h;vertical.current.width=Math.round(h*9/16);vertical.current.height=h
    v?.resize(w,Math.round(h*1.52));draw.current()
   }
  }
  ro=new ResizeObserver(resize);ro.observe(el);resize()
  function lost(e){e.preventDefault();mark(false);v?.destroy();v=null;scene.current=null;draw.current()}
  canvas.addEventListener('webglcontextlost',lost)
  if(!navigator.connection?.saveData)import('./turntable').then(m=>m.makeView(canvas,model)).then(async next=>{
   if(dead)return next.destroy()
   v=next;await v.tint(latest.current.id)
   if(dead)return
   scene.current=v;resize();mark(true);draw.current()
  }).catch(()=>{})
  return ()=>{dead=true;ro.disconnect();canvas.removeEventListener('webglcontextlost',lost);v?.destroy();scene.current=null}
 },[model.profile])
 useEffect(()=>{
  let dead=false
  const v=scene.current
  if(v)v.tint(model.id).then(()=>{if(!dead)draw.current()}).catch(()=>{if(!dead)mark(false)})
  return ()=>{dead=true}
 },[model,loaded])
 useEffect(()=>{
  report(null)
  return ()=>{job.current?.abort();job.current=null}
 },[model,angle])
 useEffect(()=>{
  let id,last,dead=false
  draw.current=()=>{
   if(dead)return
   const t=clock.current=mod(clock.current,total)
   let i=0,local=t
   while(i<list.length-1&&local>=list[i].seconds){local-=list[i].seconds;i++}
   const item=list[i],s=lens(model,angle,item,local/item.seconds)
   if(current.current!==item.id){select(item.id);current.current=item.id}
   playhead.current.style.left=t/total*100+'%'
   seekbar.current.value=t
   const read=t.toFixed(1)+' / '+total.toFixed(1)+' s'
   if(label.current.textContent!==read)label.current.textContent=read
   const v=scene.current
   let src
   if(v&&loaded){light(v,s);src=v.renderer.domElement}
   else{
    src=first.current
    const path=viewAt(model,s.deg)
    if(src.getAttribute('src')!==path)src.src=path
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
 },[list,playing,active,angle,model,loaded])
 function edit(i,key,x){
  run(false)
  const next=list.map((item,k)=>k===i?changeKey(item,key,x):item)
  clock.current=begin(next,i)+.26*next[i].seconds
  set(prev=>prev.map((c,k)=>k===i?changeKey(c,key,x):c))
 }
 function reorder(from,to){
  if(to<0||to>=list.length)return
  const next=list.slice();next.splice(to,0,...next.splice(from,1))
  set(next);clock.current=begin(next,to);run(false)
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
  ['shuffle',tr('Mescola','Shuffle'),()=>{const a=list.slice();for(let i=4;i>0;i--){let j=Math.floor(Math.random()*i);[a[i],a[j]]=[a[j],a[i]]}if(a.every((v,i)=>v===list[i]))a.push(a.shift());clock.current=0;set(a)}],
  ['clock',tr('Durata','Duration'),()=>{run(false);tool('seconds')},mode==='seconds'],
  ['zoom','Zoom',()=>{run(false);tool('zoom')},mode==='zoom'],
  ['again',tr('Ripristina clip','Reset clips'),()=>{clock.current=0;tool('seconds');set(defaults());run(false);report(null)}],
  [producing?'x':'download',producing?tr('Annulla','Cancel'):tr('Esporta reel','Export reel'),exportFilm]
 ]
 return <div className="cut-editor">
  <img ref={first} src={model.views[0]} alt="" onLoad={()=>{if(!loaded)draw.current()}}/>
  <div className="cut-monitors">
   <canvas ref={surface} aria-label="16:9"/><canvas ref={vertical} aria-label="9:16"/>
  </div>
  <div className="cut-info"><span>{sets[clip][0]} &nbsp; / &nbsp; {value(activeClip,mode)}</span><output ref={label}/></div>
  <div className="cut-film" ref={track} inert={producing}>
   {list.map((c,i)=><div className={'cut-item'+(over===i?' over':'')} key={c.id} data-cut={i} style={{flex:c.seconds,'--sky':sets[c.id][1],'--foot':sets[c.id][2],'--key':sets[c.id][3]}}>
    <button className="cut-main" type="button" aria-pressed={clip===c.id} aria-label={'Clip '+(c.id+1)+' · '+sets[c.id][0]}
     onPointerDown={e=>{if(e.button||!e.isPrimary)return
      const box=e.currentTarget.getBoundingClientRect()
      drag.current={i,x:e.clientX,y:e.clientY,id:e.pointerId,pct:clamp((e.clientX-box.left)/box.width,0,.98)}}}
     onPointerMove={e=>{const a=drag.current;if(!horizontal(a,e))return
      if(!a.drag){a.drag=true;run(false);seek(begin(list,i));grip(e)}
      const n=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-cut]')
      a.to=n?+n.dataset.cut:null;target(a.to??-1)}}
     onPointerUp={drop} onPointerCancel={()=>{drag.current=null;target(-1)}}
     onClick={e=>{if(!e.detail){run(false);seek(begin(list,i))}}}
     onKeyDown={e=>{if(['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();reorder(i,i+(e.key==='ArrowRight'?1:-1))}}}>
      <img alt="" src={viewAt(model,angle+cuts[c.id][0])}/><span>{value(c,mode)}</span>
    </button>
    <div className="cut-edge" role="slider" tabIndex={0} aria-label={(mode==='seconds'?tr('Durata','Duration'):'Zoom')+' clip '+(c.id+1)} aria-valuemin={limits[mode][0]} aria-valuemax={limits[mode][1]} aria-valuenow={c[mode]} aria-valuetext={value(c,mode)}
     onPointerDown={e=>{if(e.button||!e.isPrimary)return;run(false);grip(e);drag.current={id:e.pointerId,i,x:e.clientX,y:e.clientY,origin:c[mode],step:(mode==='seconds'?total:3)/track.current.clientWidth};seek(begin(list,i)+.2*c.seconds)}}
     onPointerMove={e=>{const a=drag.current;if(!a?.step||e.pointerId!==a.id)return;edit(i,mode,a.origin+(e.clientX-a.x)*a.step)}}
     onLostPointerCapture={()=>drag.current=null}
     onKeyDown={e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();edit(i,mode,c[mode]+(e.key==='ArrowRight'?1:-1)*limits[mode][2])}}}/>
   </div>)}
   <i className="cut-head" ref={playhead}/>
   <input ref={seekbar} type="range" min={0} max={total} step=".001" aria-label={tr('Posizione nel reel','Reel position')} onChange={e=>{run(false);seek(e.target.valueAsNumber)}}/>
  </div>
  <div className="cut-tools">{buttons.map(([id,label,fn,pressed],i)=><Button key={i} className="glass-key" id={id} active={pressed} label={label} on={fn} disabled={producing&&i!==5}/>)}</div>
  <div className="cut-hint" role="status">{producing?output+' %':output===-1?tr('Esportazione non supportata in questo browser.','This browser cannot export the video.'):mode==='seconds'?tr('Trascina una clip per spostarla o il bordo per cambiarne la durata.','Drag a clip to move it or its edge to change its duration.'):tr('Trascina il bordo di una clip per regolare lo zoom.','Drag a clip edge to change the zoom.')}</div>
 </div>
}
