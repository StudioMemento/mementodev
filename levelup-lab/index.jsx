import {Component,useState,useEffect,lazy,Suspense} from 'react'
import {createRoot} from 'react-dom/client'
import {createPortal} from 'react-dom'
import {useVisibility,tr} from './ui'
import icons from './icons.svg'
import {preparePage} from './prepare'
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
// Mount real controls as the section approaches. The fixed stage owns its
// dimensions from the HTML paint, independent of JS and network timing.
function Island({node,...props}){
 const {active,near,warm}=useVisibility(node)
 const name=node.dataset.lab,Part=parts[name]
 return near?<Suspense fallback={null}><Part key={name==='campagna'?props.model.profile:name}
    {...props} name={name} warm={warm} active={active}/></Suspense>:null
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
export function mount(retry,prepare){
 const nodes=[...document.querySelectorAll('[data-lab]')]
 createRoot(document.getElementById('lu-mount')).render(<Lab nodes={nodes} retry={retry}/>)
 if(prepare)preparePage(nodes)
 const root=document.querySelector('.lead-visuals')
 if(root&&'IntersectionObserver' in window){
  const effects=()=>import('./brief-fx')
  if(prepare&&!matchMedia('(prefers-reduced-motion:reduce)').matches)effects().catch(()=>{})
  const approach=new IntersectionObserver(([e])=>{
   if(!e.isIntersecting)return
   approach.disconnect()
   effects().then(mod=>mod.mountBriefEffects(root)).catch(()=>{})
  },{rootMargin:'640px 0px'})
  approach.observe(root)
 }
}
