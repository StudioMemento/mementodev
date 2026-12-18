import {useState,useMemo,useRef} from 'react'
import {Brand} from './brand'
import {Layout} from './layout'
import {themes,Kit,tx,I,Mark} from './common'
import {printPlates} from './media'
import {ArtDefs,bakeMotif} from './art'
import {decodeLogo} from './logo'
import {tr,Button,Logo} from './ui'

const motifOptions=Array.from({length:8},(_,id)=>({t:id}))
const maskCache=new Map()
function maskFor(id,thumb=false,ratio=1){
 // Pre-render the initial artwork and gallery once. Only a change of
 // design or custom aspect ratio needs a new, locally generated mask.
 if(thumb||id===0&&ratio===1)return 'url("'+printPlates[thumb?id:8]+'")'
 const key=id+'-'+ratio
 if(!maskCache.has(key)){
  if(maskCache.size>=8)maskCache.delete(maskCache.keys().next().value)
  maskCache.set(key,bakeMotif(motifOptions[id],640,ratio))
 }
 return maskCache.get(key)
}
const choices=[
 {field:'theme',name:tr('Colore','Colour'),options:themes.map(t=>tx(t.name))},
 {field:'motif',name:tr('Grafica','Graphic'),options:[tr('Orbita','Orbit'),tr('Matrice','Matrix'),tr('Angoli','Corners'),tr('Raggi','Rays'),tr('Sigillo','Seal'),tr('Sprint','Sprint'),tr('Flusso','Flow'),tr('Prisma','Prism')]},
 {field:'vfx',name:tr('Finitura','Finish'),options:[tr('Opaca','Matte'),tr('Lamina','Foil'),tr('Rilievo','Emboss'),tr('Olografica','Holographic'),tr('Retino','Halftone'),tr('Vernice UV','Spot UV'),tr('Floccato','Flock'),tr('Due tinte','Two inks')]}
]
function Decor({options,change}){
 const [panel,setPanel]=useState(0)
 const input=useRef(),generation=useRef(0),[error,setError]=useState('')
 function reset(){generation.current++;setError('');change(({logo,transparent,ratio,darkLogo,lightLogo,...rest})=>rest)}
 async function upload(e){
  const file=e.target.files[0];e.target.value=''
  if(!file)return
  const serial=++generation.current
  try{
   const result=await decodeLogo(file)
   if(serial!==generation.current)return
   setError('');change(o=>({...o,...result}))
  }catch{
   if(serial===generation.current)setError(tr('Scegli un PNG, JPG, WebP, AVIF o SVG valido, fino a 5 MB.','Select a PNG, JPG, WebP, AVIF or SVG up to 5 MB.'))
  }
 }
 const uploadPanel=<div className="lu-upload">
   <input ref={input} hidden type="file" accept=".png,.jpg,.jpeg,.svg,.webp,.avif,image/png,image/jpeg,image/webp,image/avif,image/svg+xml" onChange={upload}/>
   <button className="upload-logo" type="button" onClick={()=>input.current.click()}>{options.logo?tr('Cambia logo','Change logo'):tr('Carica il tuo logo','Upload your logo')}</button>
   {options.logo?<Button className="upload-logo logo-slot" id="x" label={tr('Rimuovi logo','Remove logo')} on={reset}/>:<span className="logo-slot default-mark" role="img" aria-label="Memento"><Logo/></span>}
   {error&&<span role="alert">{error}</span>}
  </div>
 return <Brand resetKit={()=>{generation.current++;setError('');change({theme:4,motif:0,vfx:0,logo:''})}}>
  {uploadPanel}
  <div className="sample-banks">
   <div className="merch-switch">
    {choices.map(({name,field,options:labels},i)=><button type="button" key={field}
     aria-controls={'merch-'+field} aria-expanded={panel===i} onClick={()=>setPanel(i)}>
     <small>{name}</small><span>{labels[options[field]]}</span>
    </button>)}
   </div>
  {choices.map((current,tab)=><div key={current.field} id={'merch-'+current.field} className={'samples bank'+tab} data-open={panel===tab} role="group" aria-label={current.name}>
   <small>{current.name}<span>{current.options[options[current.field]]}</span></small>
   <div>{current.options.map((title,i)=><button type="button" className={'sample sample'+i} key={title} aria-label={title} aria-pressed={i===options[current.field]} title={title}
    onClick={()=>change(prev=>({...prev,[current.field]:i}))}>
    {tab===0?<i style={{'--sample':themes[i].ink}}/>:tab===1?<i style={{'--example':maskFor(i,true)}}/>:<i/>}
   </button>)}</div>
  </div>)}
  </div>
 </Brand>
}
const grain='url("'+printPlates[9]+'")'
export default function Collection({name,options,change,active}){
 const {theme,motif,vfx}=options,colors=themes[theme],brand=name==='merch'
 const texture=useMemo(()=>maskFor(motif,false,options.ratio),[motif,options.ratio])
 return <Kit.Provider value={{theme,motif,colors,active,transparent:options.transparent,logo:options.logo,prefix:brand?"lu":"lu-layout"}}>
  <div className={'lu-kit fx'+vfx+(options.logo?' custom-mark':'')+(options.darkLogo?' dark-logo':options.lightLogo?' light-logo':'')} style={{'--ink':colors.ink,'--paper':colors.paper,'--hi':colors.hi,'--mid':colors.mid,'--pattern':texture,'--logo-w':Math.min(54,30*Math.sqrt(options.ratio||1))+'%','--logo-h':Math.min(44,32/Math.sqrt(options.ratio||1))+'%','--grain':grain}}>
    <ArtDefs/>
    {brand?<Decor options={options} change={change}/>:<Layout/>}
  </div>
 </Kit.Provider>
}
