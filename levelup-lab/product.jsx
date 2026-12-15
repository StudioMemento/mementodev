import {useEffect,useRef,useState} from 'react'
import {Button,Icon,Phone,Logo,mod,clamp,lite,still,useSwipe,tr,goTo} from './ui'
import {model} from './media'

const viewAt=d=>model.views[mod(Math.round((d-model.angle)/360*model.views.length),model.views.length)]
export function Turntable({active,shot,setShot}){
 const cn=useRef(),card=useRef(),fallback=useRef(),stage=useRef(),hand=useRef(),draw=useRef(()=>{}),angle=useRef(model.angle),auto=useRef(false),vel=useRef(0),frame=useRef()
 const [spinning,spin]=useState(false),[ready,readyToSee]=useState(false),[supported,support]=useState(!navigator.connection?.saveData),[flash,blink]=useState(false)
 const force=useRef()
 function setAuto(enabled){auto.current=enabled;spin(enabled);vel.current=0;draw.current()}
 useEffect(()=>{
  let dead=false,observer
  const el=cn.current
  const lost=e=>{e.preventDefault();readyToSee(false);support(false)}
  el.addEventListener('webglcontextlost',lost)
  if(supported)import('./turntable').then(({makeView})=>makeView(el,model)).then(v=>{
   if(dead)return v.destroy()
   stage.current=v
   const resize=()=>{
    const w=clamp(Math.round(card.current.clientWidth*Math.min(devicePixelRatio,1.8)),460,1600)
    v.resize(w,Math.round(w*.5))
    v.render(angle.current,model.tilt,model.zoom)
    readyToSee(true)
   }
   observer=new ResizeObserver(resize);observer.observe(card.current);resize()
  }).catch(()=>{if(!dead)support(false)})
  return ()=>{dead=true;el.removeEventListener('webglcontextlost',lost);observer?.disconnect();stage.current?.destroy();stage.current=null;clearTimeout(force.current)}
 },[supported])
 useEffect(()=>{
  let last=0
  const step=(t)=>{
   frame.current=null
   if(!active)return
   if(last&&t-last<1000/(ready?45:14)-1&&!hand.current){frame.current=requestAnimationFrame(step);return}
   const dt=last?Math.min((t-last)/1000,.065):.017;last=t
   if(!hand.current){
    if(auto.current)angle.current+=dt*26
    else if(Math.abs(vel.current)>.6){angle.current+=vel.current*dt;vel.current*=Math.exp(-dt*5.2)}
    else vel.current=0
   }
   if(ready&&stage.current)stage.current.render(angle.current,model.tilt,model.zoom)
   else {const src=viewAt(angle.current);if(fallback.current.getAttribute('src')!==src)fallback.current.src=src}
   card.current.setAttribute('aria-valuenow',Math.floor(mod(angle.current,360)))
   if(auto.current||vel.current)frame.current=requestAnimationFrame(step)
  }
  draw.current=()=>{if(!frame.current&&active)frame.current=requestAnimationFrame(step)}
  draw.current()
  return ()=>{cancelAnimationFrame(frame.current);frame.current=null}
 },[active,ready])
 const snap=()=>{
  setAuto(false)
  const v=stage.current
  let src=viewAt(angle.current)
  if(ready&&v){
   try {v.render(angle.current,model.tilt,model.zoom);src=cn.current.toDataURL('image/webp',.94)}catch{}
  }
  setShot(src);blink(true);clearTimeout(force.current)
  force.current=setTimeout(()=>{blink(false);goTo('campagna')},still.matches?0:280)
 }
 const release=e=>{if(!hand.current)return;if(performance.now()-hand.current.t>90||still.matches||e.type==='pointercancel')vel.current=0;hand.current=null;draw.current()}
 const rotate=delta=>{setAuto(false);angle.current+=delta;draw.current()}
 return <div className={'lu-viewer'+(flash?' flashing':'')}>
  <div className="lu-turn" role="slider" tabIndex="0" ref={card} aria-valuemin={0} aria-valuemax={359} aria-valuenow={mod(model.angle,360)}
    aria-label={tr('Ruota la R8, usa le frecce o trascina','Rotate the R8 with arrow keys or by dragging')}
    onPointerDown={e=>{if(e.button||!e.isPrimary)return;card.current.setPointerCapture(e.pointerId);hand.current={x:e.clientX,t:performance.now()};setAuto(false)}}
    onPointerMove={e=>{const p=hand.current;if(!p||!e.isPrimary)return;const now=performance.now(),delta=(e.clientX-p.x)/card.current.clientWidth*305
     angle.current+=delta;vel.current=clamp(delta*1000/Math.max(14,now-p.t),-250,250);hand.current={x:e.clientX,t:now};draw.current()}}
    onPointerUp={release} onPointerCancel={release}
    onKeyDown={e=>{if(['ArrowRight','ArrowLeft','Home','End','Enter'].includes(e.key)){e.preventDefault();if(e.key==='Enter')snap();else rotate(({Home:-angle.current,End:359-angle.current,ArrowRight:15,ArrowLeft:-15})[e.key])}}}>
    <b className="lu-big" aria-hidden="true">{model.name}</b>
    <div className="lu-orbit"><i/><em>360°</em></div>
    <img alt="" src={model.views[0]} ref={fallback} style={{opacity:ready?0:1}}/>
    <canvas ref={cn} style={{opacity:ready?1:0}}/>
    <div className="lu-frame"><i/><i/><i/><i/></div>
  </div>
  <div className="lu-tools">
    <Button id="loop" className="lu-round" label={tr('Rotazione automatica','Auto rotate')} on={()=>setAuto(!spinning)} active={spinning}/>
    <Button id="camera" className="lu-round lu-shutter" label={tr('Scatta e applica ai tre formati','Capture and apply to all three formats')} on={snap}/>
    <Button className="lu-proof" label={tr('Vedi lo scatto nella campagna','See photo in campaign')} on={()=>goTo('campagna')}><img alt="" src={shot}/></Button>
  </div>
  <a className="lu-credit" href="/levelup/lab/credits.txt" target="_blank" rel="noopener" aria-label={tr('Crediti del modello 3D','3D model credits')}>CC BY 4.0</a>
 </div>
}

const names=[tr('Poster','Poster'),tr('Shop online','Online store'),tr('Storia social','Social story')]
export function Campaign({shot}){
 const [focus,show]=useState(-1),[choice,pick]=useState(0),[prev,remember]=useState(shot)
 if(prev!==shot){remember(shot);pick(0);show(-1)}
 const choices=[shot,viewAt(-90),viewAt(-157)]
 const toggle=i=>show(focus===i?-1:i)
 const step=d=>show(focus===-1?1:mod(focus+d,3))
 const swipe=useSwipe(step)
 return <div className={'lu-examples focus'+focus} onKeyDown={e=>{if(e.key==='Escape')show(-1);else if(['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();step(e.key==='ArrowRight'?1:-1)}}}>
  <div className="lu-mockups" {...swipe} onClick={e=>{if(!e.target.closest('button'))show(-1)}}>
   <button type="button" className="lu-piece lu-print" aria-label={names[0]} aria-pressed={focus===0} onClick={()=>toggle(0)}>
    <Logo/><b>{model.name}</b><img alt="" src={shot}/><em>{model.edition}</em><i/>
   </button>
   <div className="lu-piece lu-laptop">
    <div className="lu-shop">
      <button className="lu-shop-main" type="button" aria-label={names[1]} aria-pressed={focus===1} onClick={()=>toggle(1)}>
       <span className="lu-shop-head"><Logo/><i/><Icon id="bag"/></span>
       <span className="lu-shop-car"><b>{model.name}</b><img alt="" src={choices[choice]}/></span>
       <span className="lu-shop-side"><b>{model.name}</b><small>{model.edition}</small><i/><span className="lu-order"><Icon id="bag"/></span></span>
      </button>
      <div className="lu-shop-views">{choices.map((url,i)=><button type="button" key={i} aria-pressed={i===choice} aria-label={[tr('Il tuo scatto','Your shot'),tr('Profilo','Profile'),tr('Retro','Rear')][i]} onClick={()=>{pick(i);show(1)}}><img src={url} alt=""/></button>)}</div>
    </div>
   </div>
   <button type="button" className="lu-piece lu-social" aria-label={names[2]} aria-pressed={focus===2} onClick={()=>toggle(2)}>
    <Phone><div className="lu-story"/><Logo/><b>{model.name}</b><img src={shot} alt=""/><em>{model.edition}</em><span className="lu-share"><Icon id="heart"/><Icon id="share"/></span></Phone>
   </button>
  </div>
  <div className="lu-tools">
    {['print','web','mobile'].map((ico,i)=><Button key={i} id={ico} active={focus===i} label={names[i]} on={()=>toggle(i)}/>)}
    <Button className="lu-round" id={focus===-1?'camera':'again'} label={focus===-1?tr('Torna al modello 3D','Back to the 3D model'):tr('Tutti i formati','All formats')} on={()=>focus===-1?goTo('modello'):show(-1)}/>
  </div>
 </div>
}
