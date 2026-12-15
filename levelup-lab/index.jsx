import {useState,useEffect,useRef,lazy,Suspense} from 'react'
import {createRoot} from 'react-dom/client'
import {createPortal} from 'react-dom'
import {useVisibility} from './ui'
import icons from './icons.svg'
import {models} from './media'
import {Shorts,Edit} from './motion'
import {Turntable,Campaign} from './product'
const Pack=lazy(()=>import('./pack'))
const Food=lazy(()=>import('./menu'))
const Collection=lazy(()=>import('./collection'))
const parts={shorts:Shorts,modello:Turntable,montaggio:Edit,campagna:Campaign,packaging:Pack,'menu-food':Food,merch:Collection,layout:Collection}
function Island({node,...props}){
 const {active,near}=useVisibility(node)
 const name=node.dataset.lab,Part=parts[name]
 return near?<Suspense fallback={null}><Part key={['modello','campagna'].includes(name)?props.model.profile:name} {...props} name={name} active={active}/></Suspense>:null
}
function Lab({nodes}){
 const [product,pick]=useState(0)
 const [captures,save]=useState(()=>models.map(m=>({url:m.views[0],angle:m.angle})))
 const setShot=(url,angle)=>save(all=>all.map((v,i)=>i===product?{url,angle}:v))
 const shot=captures[product]
 const [options,change]=useState({theme:1,motif:1,vfx:0})
 return <><svg width="0" height="0" aria-hidden="true" style={{position:'absolute'}}><defs dangerouslySetInnerHTML={{__html:icons}}/></svg>
 {nodes.map(node=>createPortal(<Island node={node} model={models[product]} pickModel={pick} angle={shot.angle} shot={shot.url} setShot={setShot} options={options} change={change}/>,node,node.dataset.lab))}</>
}
export function mount(){
 const nodes=[...document.querySelectorAll('[data-lab]')]
 createRoot(document.getElementById('lu-mount')).render(<Lab nodes={nodes}/>)
}
