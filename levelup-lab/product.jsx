import {handheld,horizontal,grip} from './mobile'
import {useEffect,useRef,useState} from 'react'
import {useStageResize,Button,Icon,Phone,Logo,mod,clamp,still,useSwipe,tr,goTo} from './ui'
import {models,lines} from './media'

export const viewAt=(model,d)=>model.views[mod(Math.round((d-model.angle)/360*model.views.length),model.views.length)]
// Each view has a projection-matched poster. Cache the GPU context
// after first use, keeping the previous frame available during crossfades.
export function Turntable(props){
 return <div className="product-stack">{models.map((m,i)=>{
  const shown=props.model.profile===m.profile,tone=props.selected[i]
  return <Item key={m.profile} {...props} shown={shown} active={props.active&&shown}
    model={lines[i][tone]} tone={tone} editions={lines[i]} angle={props.captures[i].angle}/>
 })}</div>
}
function Item({active,shown,model,tone,editions,variant,pickModel,angle:initial,setShot}){
 const watch=useStageResize(active)
 const cn=useRef(),card=useRef(),fallback=useRef(),stage=useRef(),hand=useRef(),draw=useRef(()=>{}),angle=useRef(initial),frame=useRef()
 const [ready,readyToSee]=useState(false),[supported,support]=useState(!navigator.connection?.saveData),[flash,blink]=useState(false)
 const current=useRef(model)
 current.current=model
 const rendered=useRef(null),force=useRef(),generation=useRef(0)
 const [visibleTint,showTint]=useState(-1)
 const lowView=useRef(false)
 const [warm,load]=useState(false)
 useEffect(()=>{
   if(!active||warm||!supported)return
   const cb=()=>load(true)
   if(window.requestIdleCallback){
     const key=requestIdleCallback(cb,{timeout:650})
     return ()=>cancelIdleCallback(key)
   }
   const key=setTimeout(cb,85)
   return ()=>clearTimeout(key)
 },[active,supported,warm])
 useEffect(()=>{
   if(active||!warm)return
   const timeout=setTimeout(()=>{readyToSee(false);showTint(-1);load(false)},shown?(handheld.matches?1800:6000):420)
   return ()=>clearTimeout(timeout)
 },[active,warm,shown])
 function paint(v){
   const m=current.current
   v.render(angle.current,lowView.current?6:m.tilt,m.zoom,0,0)
   rendered.current=angle.current
 }
 useEffect(()=>{
  let dead=false,observer
  const el=cn.current
  const lost=e=>{e.preventDefault();readyToSee(false);support(false)}
  el.addEventListener('webglcontextlost',lost)
  if(supported&&warm)import('./turntable').then(({makeView})=>makeView(el,model)).then(v=>{
   if(dead){v.destroy();v.renderer.forceContextLoss();return}
   stage.current=v
   let size=0
   const resize=()=>{
    // A lower eye line on shallow screens keeps the box against the
    // side guides. Neither the turntable nor its controls move on selection.
    const host=card.current
    const low=model.profile==='off' && host.clientHeight<host.clientWidth*.845
    const changed=lowView.current!==low
    lowView.current=low
    host.toggleAttribute('data-low-view',low)
    const w=clamp(Math.round(card.current.querySelector(".lu-stand").clientWidth*Math.min(devicePixelRatio,handheld.matches?1.35:2)),400,handheld.matches?1152:2400)
    if(w===size&&!changed)return
    size=w
    v.resize(w,Math.round(w*.5))
    paint(v)
    showTint(v.tone);readyToSee(true)
   }
   observer=watch(resize);observer.observe(card.current);resize()
  }).catch(()=>{if(!dead)support(false)})
  return ()=>{dead=true;lowView.current=false;el.closest(".lu-turn")?.removeAttribute("data-low-view");el.removeEventListener('webglcontextlost',lost);observer?.disconnect();stage.current?.destroy();stage.current?.renderer.forceContextLoss();stage.current=null;clearTimeout(force.current)}
 },[supported,warm])
 useEffect(()=>{
  const step=()=>{
   frame.current=null
   if(ready&&stage.current){
    if(stage.current.pending()){draw.current();return}
    paint(stage.current)
   }
   else {const src=viewAt(model,angle.current);if(fallback.current.getAttribute('src')!==src)fallback.current.src=src}

   card.current.setAttribute('aria-valuenow',Math.floor(mod(angle.current,360)))
  }
  draw.current=()=>{if(!frame.current&&active)frame.current=requestAnimationFrame(step)}
  if(!ready||rendered.current!==angle.current)draw.current()
  return ()=>{cancelAnimationFrame(frame.current);frame.current=null}
 },[active,ready,model])
 useEffect(()=>{
   const v=stage.current
   if(!v||!ready)return
   if(v.tone===tone){v.tint(tone);showTint(tone);return}
   let stale=false
   showTint(-1)
   v.tint(tone).then(ok=>{
    if(stale||!ok||v!==stage.current)return
    paint(v);showTint(tone)
   }).catch(()=>{if(!stale){readyToSee(false);support(false)}})
   return()=>{stale=true}
 },[tone,ready])
 // A release updates all formats from the nearest existing view. Only the
 // camera makes a pixel-exact isolated shot. Keep stale exports out of a
 // newer angle, edition or model if the user goes back during encoding.
 useEffect(()=>()=>{generation.current++},[model,shown])
 const capture=(jump=false)=>{
  const theta=angle.current,ticket=++generation.current
  const poster=()=>setShot(viewAt(model,theta),theta)
  if(!jump){poster();return}
  const v=stage.current
  if(ready&&visibleTint===tone&&v?.tone===tone){
   try{
    rendered.current=null
    v.render(theta,lowView.current?6:model.tilt,model.zoom,0,0,true)
    cn.current.toBlob(blob=>{
      if(ticket!==generation.current)return
      if(!blob){poster();return}
      const reader=new FileReader()
      reader.onload=()=>{if(ticket===generation.current)setShot(reader.result,theta)}
      reader.onerror=()=>{if(ticket===generation.current)poster()}
      reader.readAsDataURL(blob)
    },'image/webp',.94)
   }catch{poster()}finally{draw.current()}
  }else poster()
  blink(true);clearTimeout(force.current)
  goTo('campagna')
  force.current=setTimeout(()=>blink(false),still.matches?0:210)
 }
 const release=e=>{
   const p=hand.current
   if(!p||e.pointerId!==p.id)return
   hand.current=null
   if(!p.moved)return
   if(e.type==='pointerup')angle.current=p.origin+(e.clientX-p.x)/p.w*305
   draw.current();capture()
 }
 const cancel=()=>{
   if(hand.current?.moved){angle.current=hand.current.origin;draw.current()}hand.current=null
 }
 const rotate=delta=>{angle.current+=delta;draw.current();capture()}
 return <div className={'lu-viewer'+(flash?' flashing':'')} aria-hidden={!shown} inert={!shown} data-product={model.profile} data-edition={model.id} style={{'--lu-hue':'#ff7950','--lu-shade':'#202020'}}>
  <div className="lu-turn" role="slider" tabIndex="0" ref={card} aria-valuemin={0} aria-valuemax={359} aria-valuenow={Math.floor(mod(initial,360))}
    aria-label={tr('Ruota ','Rotate ')+model.name}
    onPointerDown={e=>{if(e.button||!e.isPrimary)return;hand.current={x:e.clientX,y:e.clientY,id:e.pointerId,origin:angle.current,w:card.current.clientWidth,moved:false}}}
    onPointerMove={e=>{const p=hand.current;if(!horizontal(p,e))return;const delta=(e.clientX-p.x)/p.w*305
     if(!p.moved){generation.current++;grip(e)}
     p.moved=true;angle.current=p.origin+delta;draw.current()}}
    onPointerUp={release} onPointerCancel={cancel} onLostPointerCapture={e=>{if(e.target===e.currentTarget)release(e)}}
    onKeyDown={e=>{if(['ArrowRight','ArrowLeft','Home','End','Enter'].includes(e.key)){e.preventDefault();if(e.key==='Enter')capture(true);else rotate(({Home:-angle.current,End:359-angle.current,ArrowRight:15,ArrowLeft:-15})[e.key])}}}>
    <div className="lu-stand">
     <b className="lu-big" aria-hidden="true" data-text={model.name}>{model.name}</b>

    <img key={model.id} alt="" src={shown?viewAt(model,initial):undefined} ref={fallback} style={{opacity:ready&&visibleTint===tone?0:1}}/>
    <canvas key={String(warm&&supported)} ref={cn} data-finish={visibleTint} style={{opacity:ready&&visibleTint===tone?1:0}}/>
    </div>
  </div>
  {editions.length>1&&<div className="lu-scents" role="group" aria-label={tr('Colore','Colour')}>
    {editions.map((m,i)=><button type="button" className="lu-scent" style={{'--chip':m.light,'--base':m.dark}} key={i} title={tr(m.label.name,m.label.en)} aria-label={tr(m.label.name,m.label.en)} aria-pressed={i===tone} onClick={()=>variant(i)}><i/></button>)}
   </div>}
  <div className="lu-tools">
    {models.map((m,i)=><button type="button" className="lu-model-select" key={m.profile} aria-pressed={model.profile===m.profile} onClick={()=>pickModel(i)}>{m.name}</button>)}
    <Button id="camera" className="lu-shutter glass-key" label={tr('Scatta e applica ai tre formati','Capture and apply to all three formats')} on={()=>capture(true)}/>
  </div>
 </div>
}

const names=[tr('Poster','Poster'),tr('Shop online','Online store'),tr('Reel','Reel')]
export function Campaign({shot,model,angle,options}){
 const [focus,show]=useState(-1),[choice,pick]=useState(0),[prev,remember]=useState(shot)
 if(prev!==shot){remember(shot);pick(0);show(-1)}
 const edition=model.label?tr(model.label.name,model.label.en).toUpperCase():model.edition
 const price=model.profile==='phone'?'1.299 €':model.profile==='gr86'?'GT Edition':'149 €'
 const angles=[angle,...[75,180].map(d=>model.angle+15*Math.round((angle+d-model.angle)/15))]
 const choices=[shot,viewAt(model,angles[1]),viewAt(model,angles[2])]
 const shown=choices[choice]??shot
 const toggle=i=>show(focus===i?-1:i)
 const step=d=>show(focus===-1?1:mod(focus+d,3))
 const swipe=useSwipe(step)
 return <div data-product={model.profile} data-edition={model.id} style={{'--paper':model.light,'--ink':model.dark}} className={'lu-examples focus'+focus} onKeyDown={e=>{if(e.key==='Escape')show(-1);else if(['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();step(e.key==='ArrowRight'?1:-1)}}}>
  <div className="lu-mockups" {...swipe} onClick={e=>{if(!e.target.closest('button'))show(-1)}}>
   <button type="button" className="lu-piece lu-print" aria-label={names[0]} aria-pressed={focus===0} onClick={()=>toggle(0)}>
    {options.logo?<img className="lu-client-logo" src={options.logo} alt=""/>:<Logo/>}<small className="print-id">MEMENTO / {model.edition}<span>0{model.id+1} — 05</span></small><b>{model.name}</b><img key={shown} alt="" src={shown}/><em>{edition}</em><i/>
   </button>
   <div className="lu-piece lu-laptop">
    <div className="lu-shop">
      <button className="lu-shop-main" type="button" aria-label={names[1]} aria-pressed={focus===1} onClick={()=>toggle(1)}>
       <span className="lu-shop-head">{options.logo?<img className="lu-client-logo" src={options.logo} alt=""/>:<Logo/>}<strong>MEMENTO &nbsp; / &nbsp; STORE</strong><small>COLLECTION &nbsp; &nbsp; LOOKBOOK</small><Icon id="bag"/></span>
       <span className="lu-shop-car"><b>{model.name}</b><img key={shown} alt="" src={shown}/></span>
       <span className="lu-shop-side"><b>{model.name}</b><small>{model.edition} · {edition}</small><strong>{price}</strong><i/><span className="lu-order">{model.profile==='gr86'?tr('Scopri','Explore'):tr('Acquista','Shop now')} <Icon id="bag"/></span></span>
      </button>
      <div className="lu-shop-views">{choices.map((url,i)=><button type="button"  key={url} aria-pressed={i===choice} aria-label={[tr('Il tuo scatto','Your shot'),tr('Profilo','Profile'),tr('Retro','Rear')][i]} onClick={()=>{pick(i);show(1)}}><img src={url} alt=""/></button>)}</div>
    </div>
   </div>
   <button type="button" className="lu-piece lu-social" aria-label={names[2]} aria-pressed={focus===2} onClick={()=>toggle(2)}>
    <Phone><div className="lu-story"/><small className="social-id">mementostudio.it</small>{options.logo?<img className="lu-client-logo" src={options.logo} alt=""/>:<Logo/>}<b>{model.name}</b><img key={shown} src={shown} alt=""/><em>{edition}</em><small className="story-series">{model.edition} / 0{model.id+1}</small><small className="social-cta">{tr("Scopri la collezione","Explore the collection")} ↗</small><span className="lu-share"><Icon id="heart"/><Icon id="share"/></span></Phone>
   </button>
  </div>
  <div className="lu-tools">
    <Button className="glass-key" id="again" label={tr('Ripristina tutti i formati','Reset all formats')} on={()=>{show(-1);pick(0)}}/>
    {['print','web','mobile'].map((ico,i)=><Button className="glass-key" key={i} id={ico} active={focus===i} label={names[i]} on={()=>toggle(i)}/>)}
  </div>
 </div>
}
