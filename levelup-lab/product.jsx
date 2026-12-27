import {handheld,horizontal,grip} from './mobile'
import {useEffect,useRef,useState,useLayoutEffect} from 'react'
import {useRendererLifetime,useStageResize,Button,Icon,Phone,Logo,mod,clamp,still,useSwipe,tr,goTo} from './ui'
import {models,lines} from './media'
import {inscribe} from './backdrop'
import {frame as framing} from './framing'
import measurements from './measurements.json'

function Backdrop({name}){
 const ref=useRef()
 useLayoutEffect(()=>{
  let current=true
  const paint=()=>{if(current)inscribe(ref.current,name)}
  if(document.fonts&&!document.fonts.check('720 52px Inter'))document.fonts.load('720 52px Inter').then(paint,paint)
  else paint()
  return ()=>{current=false}
 },[name])
 return <><canvas ref={ref} className="lu-inscription" width="1920" aria-hidden="true"/>
</>
}

export const viewAt=(model,d)=>model.views[mod(Math.round((d-model.angle)/360*model.views.length),model.views.length)]
const modelNames=['OFF · Low Top','17PRO','Porsche 918 Spyder','ASUS ROG Strix RTX 3090','Gigabyte TRX40 Aorus Xtreme']
const displayOrder=[0,2,1,3,4]

// Build a scene only for a product the visitor selects. A selection only
// commits once its scene can replace the last frame in the same canvas.
export function Turntable({active,warm:prepareScene,model,tone,editions,variant,pickModel,angle:initial,setShot,selected}){
 const cn=useRef(),card=useRef(),fallback=useRef(),stage=useRef(),hand=useRef(),draw=useRef(()=>{}),angle=useRef(initial),frame=useRef()
 const [ready,readyToSee]=useState(false),[supported,support]=useState(!navigator.connection?.saveData),[flash,blink]=useState(false)
 const current=useRef(model),choices=useRef(selected),pool=useRef(),switchId=useRef(0)
 current.current=model;choices.current=selected
 const rendered=useRef(null),force=useRef(),generation=useRef(0)
 const [visibleTint,showTint]=useState(-1),[waiting,wait]=useState(-1)
 const watch=useStageResize(prepareScene),layout=useRef()
 function measure(){
   const el=card.current,m=current.current
   const f=framing(m,measurements[m.profile],el.clientWidth,el.clientHeight,document.documentElement.clientWidth)
   layout.current=f
   for(const k of ['diameter','gate','dy','span','y','cap','upper','sheet','offset'])
    el.style.setProperty('--'+k,f[k]+'px')
 }
 useLayoutEffect(()=>{
   measure()
   const observer=watch(()=>{
    measure()
    if(stage.current)display(stage.current)
   })
   observer.observe(card.current)
   return ()=>observer.disconnect()
 },[model.profile])
 // The button represents intent. The renderer keeps the previous live frame
 // until the new selection is ready, including textures and GPU submission.
 const index=models.findIndex(x=>x.profile===model.profile)
 const desired=waiting<0?index:waiting
 const [presented,present]=useState(null),[photo,decoded]=useState(null)
 const [failed,fail]=useState(null),[attempt,retry]=useState(0)
 const recover=useRef(false)
 function showPhotos(error){
   // A bad file should not retire WebGL for every other product.
   recover.current=error?.message!=='WebGL2'&&!navigator.connection?.saveData
   support(false);readyToSee(false)
 }
 const offline=!supported&&failed===model
 const changing=waiting>=0
 const busy=changing||(!offline&&(supported?(!ready||presented!==model||visibleTint!==tone):photo!==model))
 const blocked=busy||offline
 const [warm,load]=useState(prepareScene)
 useEffect(()=>{if(prepareScene)load(true)},[prepareScene])
 useRendererLifetime(prepareScene,()=>{readyToSee(false);showTint(-1);load(false);present(null)})
 function paint(v){
   const m=current.current
   v.render(angle.current,m.tilt,m.zoom)
   rendered.current=angle.current
 }
 function display(v){
   if(v.profile!==current.current.profile)return
   stage.current=v
   const f=layout.current,w=f.gate,h=f.upper+f.dy
   const ratio=Math.min(Math.max(devicePixelRatio,1.25),handheld.matches?2.45:2,
     (handheld.matches?1500:2880)/Math.max(w,h))
   const width=Math.max(2,Math.round(w*ratio)),height=Math.max(2,Math.round(h*ratio))
   if(cn.current.width!==width||cn.current.height!==height||v.layout!==f){
    v.resize(width,height,f)
    v.layout=f
   }
   paint(v);showTint(v.tone);readyToSee(true)
 }
 useEffect(()=>{
   if(!warm||!supported)return
   let dead=false,shared,requested
   const el=cn.current,cache=new Map(),jobs=new Map()
   const lost=e=>{e.preventDefault();recover.current=false;decoded(null);fail(null);support(false);readyToSee(false)}
   el.addEventListener('webglcontextlost',lost)
   const setup=import('./turntable').then(async mod=>{
    if(dead)return
    const gpu=await mod.createStudio(el)
    if(dead){gpu.dispose();gpu.renderer.forceContextLoss();return}
    shared=gpu
    return mod
   })
   // Keep one view on phones. Larger devices can retain the previous one.
   // Preserve the currently visible frame until the replacement is ready.
   const limit=handheld.matches||navigator.deviceMemory<=4?1:2
   const trim=()=>{
    for(const [key,v] of cache){
     if(cache.size<=limit)break
     if(key===requested||key===current.current.profile||v===stage.current)continue
     cache.delete(key);v.destroy()
    }
   }
   const prepare=i=>{
    const m=lines[i][choices.current[i]]
    requested=m.profile
    const saved=cache.get(requested)
    if(saved){
     cache.delete(m.profile);cache.set(m.profile,saved)
     return Promise.resolve(saved)
    }
    if(!jobs.has(i)){
     const bytes=import('./loader').then(({preloadModel})=>preloadModel(m.file,'high'))
     const task=Promise.all([setup,bytes]).then(([mod])=>{
       if(dead||requested!==m.profile&&current.current.profile!==m.profile)return
       return mod.makeView(el,m,false,shared)
     }).then(v=>{
       if(!v)return
       if(dead){v.destroy();return}
       cache.set(m.profile,v);trim();return v
     }).finally(()=>jobs.delete(i))
     jobs.set(i,task)
    }
    return jobs.get(i)
   }
   pool.current={prepare,cache,trim}
   const first=models.findIndex(x=>x.profile===current.current.profile)
   prepare(first).then(v=>{
    if(!dead&&v&&cache.has(v.profile)){display(v);trim()}
   }).catch(error=>{if(!dead&&current.current.profile===models[first].profile)showPhotos(error)})
   return ()=>{
    dead=true;switchId.current++;wait(-1)
    el.removeEventListener('webglcontextlost',lost)
    for(const v of cache.values())v.destroy()
    shared?.dispose();shared?.renderer.forceContextLoss();pool.current=stage.current=null
   }
 },[supported,warm])
 useEffect(()=>()=>{clearTimeout(force.current)},[])
 const switchTo=i=>{
  const id=++switchId.current
  generation.current++;hand.current=null
  if(i===index){
   wait(-1)
   if(offline){fail(null);decoded(null);retry(n=>n+1)}
   return
  }
  fail(null)
  if(!supported||!pool.current){
   if(supported||recover.current){recover.current=false;support(true);load(true)}
   decoded(null);wait(-1);pickModel(i);return
  }
  const commit=()=>{if(switchId.current===id){wait(-1);pickModel(i)}}
  if(pool.current.cache.has(models[i].profile)){pool.current.prepare(i);commit();return}
  wait(i)
  // Let the browser paint the busy state before parsing a cached GLB.
  requestAnimationFrame(()=>{
    if(id!==switchId.current||!pool.current)return
    pool.current.prepare(i).then(view=>{
      if(id!==switchId.current)return
      if(!view)throw Error('Missing product')
      commit()
    }).catch(error=>{if(switchId.current===id){showPhotos(error);commit()}})
  })
 }
 useLayoutEffect(()=>{
   angle.current=initial;hand.current=null;rendered.current=null
   const v=pool.current?.cache.get(model.profile)
   if(v){display(v);pool.current.trim()}
   else {stage.current=null;readyToSee(false);showTint(-1)}
 },[model.profile])
 useLayoutEffect(()=>{
   if(!supported||!ready||visibleTint!==tone){present(null);return}
   const view=stage.current
   let tick
   const complete=()=>{
    if(!view||view!==stage.current||view.profile!==model.profile||view.tone!==tone)return
    if(view.pending()){tick=requestAnimationFrame(complete);return}
    present(model)
   }
   complete()
   return ()=>cancelAnimationFrame(tick)
 },[model,tone,ready,supported,visibleTint])
 useEffect(()=>{
  const step=()=>{
   frame.current=null
   if(ready&&stage.current){
    if(stage.current.pending()){draw.current();return}
    paint(stage.current)
   }
   else if(!supported&&fallback.current){const src=viewAt(model,angle.current);if(fallback.current.getAttribute('src')!==src)fallback.current.src=src}

   card.current.setAttribute('aria-valuenow',Math.floor(mod(angle.current,360)))
  }
  draw.current=()=>{if(!frame.current&&active)frame.current=requestAnimationFrame(step)}
  if(!ready||rendered.current!==angle.current)draw.current()
  return ()=>{cancelAnimationFrame(frame.current);frame.current=null}
 },[active,ready,model,supported])
 useEffect(()=>{
   const v=stage.current
   if(!v||!ready)return
   if(v.tone===tone){v.tint(tone);showTint(tone);return}
   let stale=false
   v.tint(tone).then(ok=>{
    if(stale||!ok||v!==stage.current)return
    paint(v);showTint(tone)
   }).catch(error=>{if(!stale)showPhotos(error)})
   return()=>{stale=true}
 },[tone,ready,model.profile])
 // A release updates all formats from the nearest existing view. Only the
 // camera makes a pixel-exact isolated shot. Keep stale exports out of a
 // newer angle, edition or model if the user goes back during encoding.
 useEffect(()=>()=>{generation.current++},[model])
 const capture=(jump=false)=>{
  if(blocked)return
  const theta=angle.current,ticket=++generation.current
  const poster=()=>setShot(viewAt(model,theta),theta)
  if(!jump){poster();return}
  const v=stage.current
  if(ready&&visibleTint===tone&&v?.tone===tone){
   try{
    rendered.current=null
    const width=handheld.matches?1240:1664
    v.renderer.setSize(width,width/2,false)
    v.render(theta,model.tilt,model.zoom,0,0,true)
    cn.current.toBlob(blob=>{
      if(ticket!==generation.current)return
      if(!blob){poster();return}
      const reader=new FileReader()
      reader.onload=()=>{if(ticket===generation.current)setShot(reader.result,theta)}
      reader.onerror=()=>{if(ticket===generation.current)poster()}
      reader.readAsDataURL(blob)
    },'image/webp',.94)
   }catch{poster()}finally{display(v)}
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
 return <div className="product-stack"><div className={'lu-viewer'+(flash?' flashing':'')} aria-hidden={false} aria-busy={busy} data-product={model.profile} data-edition={model.id} style={{'--lu-hue':'#ff7950','--lu-shade':'#202020'}}>
  <div className="lu-turn" role="slider" tabIndex="0" aria-disabled={blocked} ref={card} aria-valuemin={0} aria-valuemax={359} aria-valuenow={Math.floor(mod(initial,360))}
    aria-label={tr('Ruota ','Rotate ')+model.name}
    onPointerDown={e=>{if(blocked||e.button||!e.isPrimary)return;hand.current={x:e.clientX,y:e.clientY,id:e.pointerId,origin:angle.current,w:card.current.clientWidth,moved:false}}}
    onPointerMove={e=>{const p=hand.current;if(!horizontal(p,e))return;const delta=(e.clientX-p.x)/p.w*305
     if(!p.moved){generation.current++;grip(e)}
     p.moved=true;angle.current=p.origin+delta;draw.current()}}
    onPointerUp={release} onPointerCancel={cancel} onLostPointerCapture={e=>{if(e.target===e.currentTarget)release(e)}}
    onKeyDown={e=>{if(blocked)return;if(['ArrowRight','ArrowLeft','Home','End','Enter'].includes(e.key)){e.preventDefault();if(e.key==='Enter')capture(true);else rotate(({Home:-angle.current,End:359-angle.current,ArrowRight:15,ArrowLeft:-15})[e.key])}}}>
    <div className="lu-scene" data-webgl={ready} aria-busy={busy}>
     <Backdrop name={model.name}/>
     <div className="lu-stand">
    {(!ready||!supported)&&<img key={model.profile+'-'+tone+'-'+attempt}
      className={supported?'lu-proof':'lu-flat'} alt="" ref={fallback}
      src={viewAt(model,initial)} decoding="async" draggable={false}
      data-loaded={photo===model?'':undefined}
      onLoad={()=>{if(model===current.current){decoded(model);fail(null)}}}
      onError={()=>{if(model===current.current)fail(model)}}/>}
    <canvas key={String(warm&&supported)} ref={cn} data-finish={visibleTint} style={{opacity:ready&&supported?1:0}}/>
     </div>
    </div>
  </div>
  {offline&&<button type="button" className="lu-retry" onClick={()=>switchTo(index)}>{tr('Riprova','Try again')} ↻</button>}
  <div className="lu-config">
  {editions.length>1&&<div className="lu-scents" data-count={editions.length} role="group" aria-label={['gpu','aorus'].includes(model.profile)?'RGB':tr('Colore','Colour')}>
    {editions.map((m,i)=><button type="button" className="lu-scent" style={{'--chip':m.light,'--base':m.dark}} key={i} title={tr(m.label.name,m.label.en)} aria-label={tr(m.label.name,m.label.en)} aria-pressed={i===tone} disabled={changing} aria-busy={!changing&&busy&&i===tone&&ready&&visibleTint!==tone} onClick={()=>{fail(null);variant(i)}}><i/></button>)}
   </div>}
  <div className="lu-tools">
    {displayOrder.map(i=><button type="button" className="lu-model-select" key={models[i].profile} aria-pressed={desired===i}
      title={modelNames[i]} aria-label={modelNames[i]} aria-busy={busy&&desired===i} onClick={()=>switchTo(i)}>
      <Icon id={"model-"+models[i].profile}/>
      {busy&&desired===i&&<span className="lu-orbit" aria-hidden="true"/>}
    </button>)}
  </div>
  <div className="lu-tools lu-camera-slot">
    <Button id="camera" className="lu-shutter glass-key" disabled={blocked} label={tr('Scatta e applica ai tre formati','Capture and apply to all three formats')} on={()=>capture(true)}/>
  </div>
  </div>
 </div>
 <span role="status" className="sr-only" aria-atomic="true">{offline?tr('Immagine non disponibile. Riprova.','Image unavailable. Try again.'):
   active&&busy?tr('Caricamento ','Loading ')+modelNames[desired]+'…':''}</span></div>
}

const names=[tr('Poster','Poster'),tr('Shop online','Online store'),tr('Reel','Reel')]
export function Campaign({shot,model,angle,options}){
 const [focus,show]=useState(-1),[choice,pick]=useState(0),[prev,remember]=useState(shot)
 if(prev!==shot){remember(shot);pick(0);show(-1)}
 const edition=model.label?tr(model.label.name,model.label.en).toUpperCase():model.edition
 const price=model.profile==='phone'?'1.299 €':model.profile==='off'?'149 €':({porsche:'Spyder',gpu:'ROG Strix',aorus:'Gigabyte'})[model.profile]
 const angles=[angle,...[75,180].map(d=>model.angle+15*Math.round((angle+d-model.angle)/15))]
 const choices=[shot,viewAt(model,angles[1]),viewAt(model,angles[2])]
 const shown=choices[choice]??shot
 const toggle=i=>show(focus===i?-1:i)
 const step=d=>show(focus===-1?1:mod(focus+d,3))
 const swipe=useSwipe(step)
 return <div data-product={model.profile} data-edition={model.id} style={{'--paper':model.light,'--ink':model.dark}} className={'lu-examples focus'+focus} onKeyDown={e=>{if(e.key==='Escape')show(-1);else if(['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();step(e.key==='ArrowRight'?1:-1)}}}>
  <div className="lu-mockups" {...swipe} onClick={e=>{if(!e.target.closest('button'))show(-1)}}>
   <button type="button" className="lu-piece lu-print" aria-label={names[0]} aria-pressed={focus===0} onClick={()=>toggle(0)}>
    {options.logo?<img className="lu-client-logo" src={options.logo} alt=""/>:<Logo/>}<small className="print-id">MEMENTO / {model.edition}<span>0{model.id+1} — 0{lines.find(line=>line[0].profile===model.profile).length}</span></small><b>{model.name}</b><img key={shown} alt="" src={shown}/><em>{edition}</em><i/>
   </button>
   <div className="lu-piece lu-laptop">
    <div className="lu-shop">
      <button className="lu-shop-main" type="button" aria-label={names[1]} aria-pressed={focus===1} onClick={()=>toggle(1)}>
       <span className="lu-shop-head">{options.logo?<img className="lu-client-logo" src={options.logo} alt=""/>:<Logo/>}<strong>MEMENTO &nbsp; / &nbsp; STORE</strong><small>COLLECTION &nbsp; &nbsp; LOOKBOOK</small><Icon id="bag"/></span>
       <span className="lu-shop-car"><b>{model.name}</b><img key={shown} alt="" src={shown}/></span>
       <span className="lu-shop-side"><b>{model.name}</b><small>{model.edition} · {edition}</small><strong>{price}</strong><i/><span className="lu-order">{!['off','phone'].includes(model.profile)?tr('Scopri','Explore'):tr('Acquista','Shop now')} <Icon id="bag"/></span></span>
      </button>
      <div className="lu-shop-views">{choices.map((url,i)=><button type="button"  key={url} aria-pressed={i===choice} aria-label={[tr('Il tuo scatto','Your shot'),tr('Profilo','Profile'),tr('Retro','Rear')][i]} onClick={()=>{pick(i);show(1)}}><img src={url} alt=""/></button>)}</div>
    </div>
   </div>
   <button type="button" className="lu-piece lu-social" aria-label={names[2]} aria-pressed={focus===2} onClick={()=>toggle(2)}>
    <Phone><div className="lu-story"/><small className="social-id">mementostudio.it</small>{options.logo?<img className="lu-client-logo" src={options.logo} alt=""/>:<Logo/>}<b>{model.name}</b><img key={shown} src={shown} alt=""/><em>{edition}</em><small className="story-series">{model.edition} / 0{model.id+1}</small><small className="social-cta">{tr("Scopri la collezione","Explore the collection")} ↗</small><span className="lu-share"><Icon id="heart"/><Icon id="share"/></span></Phone>
   </button>
  </div>
  <div className="lu-tools">
    {['print','web','mobile'].map((ico,i)=><Button className="glass-key" key={i} id={ico} active={focus===i} label={names[i]} on={()=>toggle(i)}/>)}
    <Button className="glass-key" id="again" label={tr('Ripristina tutti i formati','Reset all formats')} on={()=>{show(-1);pick(0)}}/>
  </div>
 </div>
}
