import {PrintButton} from './edition'
import {useEffect,useRef,useState} from 'react'
import {Button,Icon,Phone,Logo,mod,clamp,lite,still,useSwipe,tr,goTo} from './ui'
import {models,finishes} from './media'

export const viewAt=(model,d)=>model.views[mod(Math.round((d-model.angle)/360*model.views.length),model.views.length)]
export function Turntable({active,model,scent,variant,pickModel,angle:initial,setShot}){
 const cn=useRef(),card=useRef(),fallback=useRef(),stage=useRef(),hand=useRef(),draw=useRef(()=>{}),angle=useRef(initial),frame=useRef()
 const [ready,readyToSee]=useState(false),[supported,support]=useState(!navigator.connection?.saveData),[flash,blink]=useState(false)
 const current=useRef(model)
 current.current=model
 const force=useRef()
 const orbit=useRef(),readout=useRef()
 function paint(v){
   const {cy,ry,rx}=v.render(angle.current,model.tilt,model.zoom)
   Object.assign(orbit.current.style,{top:cy+'%',height:2*ry+'%',width:2*rx+'%'})
 }
 useEffect(()=>{
  let dead=false,observer
  const el=cn.current
  const lost=e=>{e.preventDefault();readyToSee(false);support(false)}
  el.addEventListener('webglcontextlost',lost)
  if(supported)import('./turntable').then(({makeView})=>makeView(el,model)).then(v=>{
   if(dead)return v.destroy()
   stage.current=v;v.tint(current.current.scent)
   const resize=()=>{
    const w=clamp(Math.round(orbit.current.parentElement.clientWidth*Math.min(devicePixelRatio,2)),460,1600)
    v.resize(w,Math.round(w*.5))
    paint(v)
    readyToSee(true)
   }
   observer=new ResizeObserver(resize);observer.observe(card.current);resize()
  }).catch(()=>{if(!dead)support(false)})
  return ()=>{dead=true;el.removeEventListener('webglcontextlost',lost);observer?.disconnect();stage.current?.destroy();stage.current=null;clearTimeout(force.current)}
 },[supported])
 useEffect(()=>{
  const step=()=>{
   frame.current=null
   if(ready&&stage.current)paint(stage.current)
   else {const src=viewAt(model,angle.current);if(fallback.current.getAttribute('src')!==src)fallback.current.src=src}
   readout.current.textContent=String(Math.floor(mod(angle.current,360))).padStart(3,'0')+'°'
   card.current.setAttribute('aria-valuenow',Math.floor(mod(angle.current,360)))
  }
  draw.current=()=>{if(!frame.current&&active)frame.current=requestAnimationFrame(step)}
  draw.current()
  return ()=>{cancelAnimationFrame(frame.current);frame.current=null}
 },[active,ready,model])
 useEffect(()=>{
   const v=stage.current
   if(!v||!ready||model.profile!=='auren')return
   v.tint(scent);paint(v)
   if(Math.abs(angle.current-model.angle)>.01)capture()
 },[scent,ready])
 const capture=(jump=false)=>{
  let src=viewAt(model,angle.current)
  if(ready&&stage.current) {
   try{paint(stage.current);src=cn.current.toDataURL('image/webp',.94)}catch{}
  }
  setShot(src,angle.current)
  if(!jump)return
  const title=[model.name,model.label&&tr(model.label.name,model.label.en),Math.floor(mod(angle.current,360))+'°'].filter(Boolean).join(' · ')
  document.dispatchEvent(new CustomEvent('levelup:shot',{detail:{src,title}}))
  blink(true);clearTimeout(force.current)
  force.current=setTimeout(()=>{blink(false);goTo('campagna')},still.matches?0:280)
 }
 const release=()=>{const p=hand.current;hand.current=null;if(p?.moved)capture()}
 const cancel=()=>{
   if(hand.current){angle.current=hand.current.origin;hand.current=null;draw.current()}
 }
 const rotate=delta=>{angle.current+=delta;draw.current();capture()}
 return <div className={'lu-viewer'+(flash?' flashing':'')} data-product={model.profile} style={{'--lu-hue':model.light,'--lu-shade':model.dark}}>
  <div className="lu-turn" role="slider" tabIndex="0" ref={card} aria-valuemin={0} aria-valuemax={359} aria-valuenow={Math.floor(mod(initial,360))}
    aria-label={tr('Ruota ','Rotate ')+model.name}
    onPointerDown={e=>{if(e.button||!e.isPrimary)return;card.current.setPointerCapture(e.pointerId);hand.current={x:e.clientX,origin:angle.current,moved:false}}}
    onPointerMove={e=>{const p=hand.current;if(!p||!e.isPrimary)return;const delta=(e.clientX-p.x)/card.current.clientWidth*305
     if(!p.moved&&Math.abs(e.clientX-p.x)<3)return
     p.moved=true;angle.current=p.origin+delta;draw.current()}}
    onPointerUp={release} onPointerCancel={cancel} onLostPointerCapture={release}
    onKeyDown={e=>{if(['ArrowRight','ArrowLeft','Home','End','Enter'].includes(e.key)){e.preventDefault();if(e.key==='Enter')capture(true);else rotate(({Home:-angle.current,End:359-angle.current,ArrowRight:15,ArrowLeft:-15})[e.key])}}}>
    <b className="lu-big" style={{fontSize:(model.profile==='lvx'?40:26)+'cqw'}} aria-hidden="true">{model.name}</b>
    <div className="lu-stand"><div className="lu-orbit" ref={orbit}><i/><em ref={readout}>{String(Math.floor(mod(initial,360))).padStart(3,'0')}°</em></div>
    <img alt="" src={viewAt(model,initial)} ref={fallback} style={{opacity:ready?0:1}}/>
    <canvas ref={cn} style={{opacity:ready?1:0}}/>
    </div><div className="lu-frame"><i/><i/><i/><i/></div>
  </div>
  {model.label&&<div className="lu-scents" role="group" aria-label={tr('Fragranza','Fragrance')}>
    {finishes.map((m,i)=><button type="button" className="lu-scent" style={{'--chip':m.light,'--base':m.dark}} key={i} title={tr(m.label.name,m.label.en)} aria-label={tr(m.label.name,m.label.en)} aria-pressed={i===scent} onClick={()=>variant(i)}><i/></button>)}
   </div>}
  <div className="lu-tools">
    {models.map((m,i)=><button type="button" className="lu-model-select" key={m.profile} aria-pressed={model.profile===m.profile} onClick={()=>pickModel(i)}>{m.name}</button>)}
    <Button id="camera" className="lu-round lu-shutter" label={tr('Scatta e applica ai tre formati','Capture and apply to all three formats')} on={()=>capture(true)}/>
  </div>
 </div>
}

const names=[tr('Poster','Poster'),tr('Shop online','Online store'),tr('Storia social','Social story')]
export function Campaign({shot,model,angle,options,active}){
 const ref=useRef()
 useEffect(()=>{
   if(!active||still.matches||!ref.current||!ref.current.animate)return
   const animations=[...ref.current.querySelectorAll('.lu-piece')].map((n,i)=>{
    const tx=50*(1-n.offsetParent.offsetWidth/n.offsetWidth)+100*n.offsetLeft/n.offsetWidth
    const ty=50*(1-n.offsetParent.offsetHeight/n.offsetHeight)+100*n.offsetTop/n.offsetHeight
    return n.animate([
      {translate:(-tx)+'% '+(-ty)+'%',opacity:0,scale:.42,rotate:(i-1)*15+'deg'},
      {translate:'-50% -50%',opacity:1,scale:1,rotate:'0deg'}
    ],{duration:760,delay:[0,115,55][i],easing:'cubic-bezier(.16,.88,.25,1)',fill:'backwards'})
   })
   return ()=>animations.forEach(a=>a.cancel())
 },[active])
 const [focus,show]=useState(-1),[choice,pick]=useState(0),[prev,remember]=useState(shot)
 if(prev!==shot){remember(shot);pick(0);show(-1)}
 const edition=model.label?tr(model.label.name,model.label.en).toUpperCase():model.edition
 const angles=[angle,...[75,180].map(d=>model.angle+15*Math.round((angle+d-model.angle)/15))]
 const choices=[shot,viewAt(model,angles[1]),viewAt(model,angles[2])]
 const toggle=i=>show(focus===i?-1:i)
 const step=d=>show(focus===-1?1:mod(focus+d,3))
 const swipe=useSwipe(step)
 return <div ref={ref} data-product={model.profile} style={{'--paper':model.light,'--ink':model.dark}} className={'lu-examples focus'+focus} onKeyDown={e=>{if(e.key==='Escape')show(-1);else if(['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();step(e.key==='ArrowRight'?1:-1)}}}>
  <div className="lu-mockups" {...swipe} onClick={e=>{if(!e.target.closest('button'))show(-1)}}>
   <button type="button" className="lu-piece lu-print" aria-label={names[0]} aria-pressed={focus===0} onClick={()=>toggle(0)}>
    {options.logo?<img className="lu-client-logo" src={options.logo} alt=""/>:<Logo/>}<b>{model.name}</b><img alt="" src={shot}/><em>{edition}</em><i/>
   </button>
   <div className="lu-piece lu-laptop">
    <div className="lu-shop">
      <button className="lu-shop-main" type="button" aria-label={names[1]} aria-pressed={focus===1} onClick={()=>toggle(1)}>
       <span className="lu-shop-head">{options.logo?<img className="lu-client-logo" src={options.logo} alt=""/>:<Logo/>}<i/><Icon id="bag"/></span>
       <span className="lu-shop-car"><b>{model.name}</b><img alt="" src={choices[choice]}/></span>
       <span className="lu-shop-side"><b>{model.name}</b><small>{edition}</small><i/><span className="lu-order"><Icon id="bag"/></span></span>
      </button>
      <div className="lu-shop-views">{choices.map((url,i)=><button type="button" key={i} aria-pressed={i===choice} aria-label={[tr('Il tuo scatto','Your shot'),tr('Profilo','Profile'),tr('Retro','Rear')][i]} onClick={()=>{pick(i);show(1)}}><img src={url} alt=""/></button>)}</div>
    </div>
   </div>
   <button type="button" className="lu-piece lu-social" aria-label={names[2]} aria-pressed={focus===2} onClick={()=>toggle(2)}>
    <Phone><div className="lu-story"/>{options.logo?<img className="lu-client-logo" src={options.logo} alt=""/>:<Logo/>}<b>{model.name}</b><img src={shot} alt=""/><em>{edition}</em><span className="lu-share"><Icon id="heart"/><Icon id="share"/></span></Phone>
   </button>
  </div>
  <div className="lu-tools">
    {['print','web','mobile'].map((ico,i)=><Button key={i} id={ico} active={focus===i} label={names[i]} on={()=>toggle(i)}/>)}
    <Button className="lu-round" id={focus===-1?'camera':'again'} label={focus===-1?tr('Torna al modello 3D','Back to the 3D model'):tr('Tutti i formati','All formats')} on={()=>focus===-1?goTo('modello'):show(-1)}/>
    <PrintButton model={model} angle={focus===1?angles[choice]:angle} shot={focus===1?choices[choice]:shot} format={Math.max(focus,0)} logo={options.logo}/>
  </div>
 </div>
}
