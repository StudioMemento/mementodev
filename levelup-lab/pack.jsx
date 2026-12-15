import {useState,useRef,useEffect} from 'react'
import {scents} from './media'
import {Button,still,clamp,tr} from './ui'
import {paintBox,assembly} from './carton'
import {boardTexture} from './paper'
export default function Pack({active}){
 const view=useRef(),pose=useRef({yaw:0,pitch:0,flip:false}),theme=useRef(0),flat=useRef(),[fallback,useFlat]=useState(false)
 const cn=useRef(),stock=useRef(null),value=useRef(0),frame=useRef(),grab=useRef()
 const [index,choose]=useState(0),[at,set]=useState(0),[run,running]=useState(false)
 const stop=()=>{cancelAnimationFrame(frame.current);running(false)}
 function draw(){
   const {yaw,pitch,flip}=pose.current
   view.current?.render(value.current,yaw,pitch,flip)
   if(!view.current&&flat.current&&stock.current)paintBox(flat.current,stock.current,assembly(value.current).phase)
 }
 function update(n){
   n=clamp(n);value.current=n;set(n)
   draw()
 }
 function foldTo(end){
  stop()
  pose.current={yaw:0,pitch:0,flip:false}
  const origin=value.current
  if(still.matches||origin===end)return update(end)
  const start=performance.now(),duration=8200*Math.abs(end-origin)
  running(true)
  function tick(now){
   const f=clamp((now-start)/duration)
   update(f>=1?end:origin+(end-origin)*f)
   if(f<1)frame.current=requestAnimationFrame(tick)
   else running(false)
  }
  frame.current=requestAnimationFrame(tick)
 }
 useEffect(()=>{
  let dead=false
  const image=new Image()
  image.onload=()=>{if(dead)return;stock.current=boardTexture(image,index);theme.current=index;view.current?.paper(stock.current,index);draw()}
  image.src=scents[index].src
  return ()=>{dead=true}
 },[index])
 useEffect(()=>{
  let dead=false
  const surface=cn.current
  const resize=()=>{
   const r=surface.getBoundingClientRect(),scale=Math.min(2,devicePixelRatio,1520/r.width)
   const w=Math.round(r.width*scale),h=Math.round(r.height*scale)
   if(!w||!h)return
   if(flat.current){flat.current.width=w;flat.current.height=h}
   view.current?.resize(w,h);draw()
  }
  const ro=new ResizeObserver(resize);ro.observe(surface)
  import('./box-view').then(m=>m.makeCarton(surface)).then(v=>{
   if(dead)return v.destroy()
   view.current=v
   if(stock.current)v.paper(stock.current,theme.current)
   resize()
  }).catch(()=>{if(!dead){useFlat(true);resize()}})
  return ()=>{dead=true;ro.disconnect();view.current?.destroy();cancelAnimationFrame(frame.current)}
 },[])
 useEffect(()=>{if(!active)stop()},[active])
 return <div className={'lu-pack v'+index+(at>=1?' packed':'')} style={{'--hue':['#d47722','#926acd','#969334'][index]}}>
   <div className="lu-tabletop" role="group" tabIndex={0} aria-label={tr('Ruota la scatola','Rotate box')}
    onKeyDown={e=>{if(e.key.startsWith('Arrow')){e.preventDefault();pose.current.yaw+=e.key==='ArrowRight'?.2:e.key==='ArrowLeft'?-.2:0;pose.current.pitch+=e.key==='ArrowUp'?.15:e.key==='ArrowDown'?-.15:0;draw()}}}
    onPointerDown={e=>{if(e.isPrimary&&!e.button){e.currentTarget.setPointerCapture(e.pointerId);grab.current={x:e.clientX,y:e.clientY,...pose.current}}}}
    onPointerMove={e=>{const a=grab.current;if(!a||!e.isPrimary)return
     pose.current.yaw=a.yaw-(e.clientX-a.x)*6.28/e.currentTarget.clientWidth
     pose.current.pitch=clamp(a.pitch+(e.clientY-a.y)*.007,-2.8,2.8);draw()}}
    onPointerUp={()=>grab.current=null} onPointerCancel={()=>grab.current=null}>
    <canvas ref={cn} aria-hidden="true"/><canvas ref={flat} style={{opacity:fallback?1:0}} aria-hidden="true"/>
   </div>
   <div className="lu-tools lu-papers">{scents.map((s,i)=><Button key={i} active={i===index} label={tr(s.name,s.en)} on={()=>choose(i)}><img alt="" src={s.src}/></Button>)}<Button id="loop" label={tr('Capovolgi la scatola','Turn box over')} on={()=>{pose.current={yaw:0,pitch:0,flip:!pose.current.flip};draw()}}/></div>
   <div className="lu-tools lu-fold">
    <Button id="flat" label={tr('Apri la fustella','Unfold box')} on={()=>foldTo(0)} active={at===0}/>
    <input className="lu-range" type="range" min="0" max="1000" value={Math.round(at*1000)} style={{'--pos':at*100+'%'}} aria-label={tr('Montaggio della scatola','Box assembly')} onChange={e=>{stop();update(e.target.value/1000)}}/>
    <Button id="cube" label={tr('Chiudi la scatola','Close box')} on={()=>foldTo(1)} active={at===1}/>
    <Button id={run?'pause':at===1?'again':'play'} className="lu-round" label={run?tr('Pausa','Pause'):at===1?tr('Riapri','Reopen'):tr('Avvia montaggio','Start folding')} on={()=>run?stop():foldTo(at===1?0:1)}/>
   </div>
 </div>
}
