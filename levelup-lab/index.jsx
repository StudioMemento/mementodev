import {Component,useState,useLayoutEffect,useEffect,lazy,Suspense} from 'react'
import {createRoot} from 'react-dom/client'
import {createPortal} from 'react-dom'
import {useVisibility,tr} from './ui'
import icons from './icons.svg'
import {models,lines} from './media'
import {Shorts} from './reels'
import {Edit} from './motion'
import {Turntable,Campaign,viewAt} from './product'
const Pack=lazy(()=>import('./pack'))
const Food=lazy(()=>import('./menu'))
const Collection=lazy(()=>import('./collection'))
const parts={shorts:Shorts,modello:Turntable,montaggio:Edit,campagna:Campaign,packaging:Pack,'menu-food':Food,merch:Collection,layout:Collection}
class SafeSection extends Component{
 state={failed:false}
 static getDerivedStateFromError(){return {failed:true}}
 componentDidCatch(error){console.warn(this.props.node.dataset.lab,error);this.props.retry(this.props.node)}
 render(){return this.state.failed?null:this.props.children}
}
// Keep the baked frame in front until the relevant render surface is ready.
// The deadline also lets users reach retry/play if autoplay or WebGL fails.
function Mounted({node,active,children}){
 useLayoutEffect(()=>{
  node.setAttribute('data-live','')
  return ()=>{node.removeAttribute('data-live');node.removeAttribute('data-revealed')}
 },[node])
 useEffect(()=>{
  if(!active||node.hasAttribute('data-revealed'))return
  const mark={shorts:'.short-player[data-decoded]',modello:'.lu-scene[data-webgl=true]',
    packaging:'.shoe-pack[data-drawn]','menu-food':'.tasting-pocket[data-ready=true]',montaggio:'.cut-monitors[data-painted]'}[node.dataset.lab]
  let dead=false,frame=0,observer
  function ready(){
   if(dead||frame)return
   observer?.disconnect()
   frame=requestAnimationFrame(()=>{frame=requestAnimationFrame(()=>node.setAttribute('data-revealed',''))})
  }
  const timer=setTimeout(ready,2400)
  if(mark){
   const check=()=>{if(node.querySelector(mark))ready()}
   observer=new MutationObserver(check)
   observer.observe(node,{subtree:true,attributes:true,childList:true,attributeFilter:['data-drawn','data-webgl','data-decoded','data-painted','data-ready']})
   check()
  }else Promise.allSettled(Array.from(node.querySelectorAll(':scope>div:not(.lu-preview) img'),img=>img.decode?.())).then(ready)
  return ()=>{dead=true;clearTimeout(timer);observer?.disconnect();cancelAnimationFrame(frame)}
 },[active,node])
 return children
}
function Island({node,...props}){
 const {active,near}=useVisibility(node)
 const name=node.dataset.lab,Part=parts[name]
 // Render the pack controls independently of the deferred WebGL scene.
 return (near||name==='packaging')?<Suspense fallback={null}><Mounted node={node} active={active}><Part key={name==='campagna'?props.model.profile:name} {...props} name={name} active={active}/></Mounted></Suspense>:null
}
function Lab({nodes,retry}){
 const [product,pick]=useState(0)
 const [selected,choose]=useState(()=>models.map(()=>0))
 const tone=selected[product]
 const model=lines[product][tone]
 const [captures,save]=useState(()=>models.map(m=>({edition:0,url:m.views[0],angle:m.angle})))
 const setShot=(url,angle)=>save(all=>all.map((v,i)=>i===product?{edition:model.id,url,angle,captured:true}:v))
 const saved=captures[product],shot=saved.edition===tone?saved:{edition:tone,url:viewAt(model,saved.angle),angle:saved.angle}
 // Share only the local image with the print view. Keep it out of message URLs.
 useEffect(()=>{
  const title=[model.name,model.label&&tr(model.label.name,model.label.en)].filter(Boolean).join(' · ')
  const detail=shot.captured?{src:shot.url,title}:null
  document.dispatchEvent(new CustomEvent('levelup:shot',{detail}))
 },[model,shot])
 function variant(i){
  if(i===tone)return
  choose(a=>a.map((v,k)=>k===product?i:v))
  save(all=>all.map((v,k)=>k===product?{edition:i,angle:v.angle,url:viewAt(lines[product][i],v.angle)}:v))
 }
 const [options,change]=useState({theme:4,motif:0,vfx:0})
 return <><svg width="0" height="0" aria-hidden="true" style={{position:'absolute'}}><defs dangerouslySetInnerHTML={{__html:icons}}/></svg>
 {nodes.map(node=>createPortal(<SafeSection node={node} retry={retry}><Island node={node} captures={captures} selected={selected} model={model} tone={tone} editions={lines[product]} variant={variant} pickModel={pick} angle={shot.angle} shot={shot.url} setShot={setShot} options={options} change={change}/></SafeSection>,node,node.dataset.lab))}</>
}
export function mount(retry){
 const nodes=[...document.querySelectorAll('[data-lab]')]
 createRoot(document.getElementById('lu-mount')).render(<Lab nodes={nodes} retry={retry}/>)
}
