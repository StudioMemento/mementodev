import {useState,useMemo} from 'react'
import {Brand} from './brand'
import {Layout} from './layout'
import {themes,Kit,tx,I,Mark} from './common'
import {ArtDefs,bakeMotif,makeGrain,seeds} from './art'
import {tr,Button} from './ui'

const motifOptions=[...seeds,{t:1,x:.97,y:.94},{t:2,x:.93,y:.06}]
const maskCache=new Map()
function maskFor(id,thumb=false){
 const key=thumb?'small'+id:id
 if(!maskCache.has(key))maskCache.set(key,bakeMotif(0,motifOptions[id],thumb?108:672))
 return maskCache.get(key)
}
const choices=[
 {field:'theme',name:tr('Colore','Colour'),options:themes.map(t=>tx(t.name))},
 {field:'motif',name:tr('Grafica','Graphic'),options:[tr('Onda','Wave'),tr('Rosetta','Rosette'),tr('Orbita','Orbit'),tr('Corona','Crown'),tr('Vortice','Vortex')]},
 {field:'vfx',name:'VFX',options:[tr('Opaco','Matte'),tr('Lamina','Foil'),'Neon',tr('Prisma','Prism')]}
]
function Decor({options,change}){
 const [tab,edit]=useState(0)
 const current=choices[tab]
 return <div className="lu-decor">
  <div className="lu-tabs">{choices.map(({name},i)=><button type="button" key={name} aria-pressed={i===tab} onClick={()=>edit(i)}>{name}</button>)}</div>
  <div className={'lu-samples type'+tab} role="group" aria-label={current.name}>
   {current.options.map((title,i)=><button type="button" key={title} aria-label={title} aria-pressed={i===options[current.field]} title={title}
    onClick={()=>change(prev=>({...prev,[current.field]:i}))}>
    {tab===0?<i style={{'--sample':themes[i].ink}}/>:tab===1?<i style={{'--example':maskFor(i,true)}}/>:<span>{title}</span>}
   </button>)}
  </div>
 </div>
}
let grain
export default function Collection({name,options,change,active}){
 const {theme,motif,vfx}=options,colors=themes[theme],brand=name==='merch'
 if(!grain)grain=makeGrain()
 const texture=useMemo(()=>maskFor(motif),[motif])
 return <Kit.Provider value={{theme,colors,active,prefix:brand?"lu":"lu-layout"}}>
  <div className={'lu-kit fx'+vfx} style={{'--ink':colors.ink,'--paper':colors.paper,'--hi':colors.hi,'--mid':colors.mid,'--pattern':texture,'--grain':grain}}>
    <ArtDefs/>
    {brand?<><Brand/><Decor options={options} change={change}/></>:<Layout/>}
  </div>
 </Kit.Provider>
}
