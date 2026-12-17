import {useState,useMemo,useRef} from 'react'
import {Brand} from './brand'
import {Layout} from './layout'
import {themes,Kit,tx,I,Mark} from './common'
import {ArtDefs,bakeMotif,makeGrain} from './art'
import {tr,Button} from './ui'

const motifOptions=Array.from({length:8},(_,id)=>({t:id}))
const maskCache=new Map()
function maskFor(id,thumb=false){
 const key=thumb?'small'+id:id
 if(!maskCache.has(key))maskCache.set(key,bakeMotif(0,motifOptions[id],thumb?128:576))
 return maskCache.get(key)
}
const choices=[
 {field:'theme',name:tr('Colore','Colour'),options:themes.map(t=>tx(t.name))},
 {field:'motif',name:tr('Grafica','Graphic'),options:[tr('Orbita','Orbit'),tr('Matrice','Matrix'),tr('Glifo','Glyph'),tr('Raggi','Rays'),tr('Sigillo','Seal'),tr('Sprint','Sprint'),tr('Flusso','Flow'),tr('Manifesto','Poster')]},
 {field:'vfx',name:tr('Finitura','Finish'),options:[tr('Opaca','Matte'),tr('Lamina','Foil'),tr('Rilievo','Emboss'),tr('Olografica','Holographic'),tr('Retino','Halftone'),tr('Vernice UV','Spot UV'),tr('Floccato','Flock'),tr('Due tinte','Two inks')]}
]
function Decor({options,change}){
 const [bank,setBank]=useState(0)
 const input=useRef(),generation=useRef(0),[error,setError]=useState('')
 function reset(){generation.current++;setError('');change(o=>({...o,logo:''}))}
 async function upload(e){
  const file=e.target.files[0];e.target.value=''
  if(!file)return
  const serial=++generation.current
  let src
  try{
   if(!/^image\/(png|jpeg|webp|svg\+xml)$/.test(file.type)||file.size>5242880)throw Error()
   src=URL.createObjectURL(file)
   const image=new Image();image.src=src;await image.decode()
   if(!image.naturalWidth||!image.naturalHeight||image.naturalWidth*image.naturalHeight>32000000)throw Error()
   if(serial!==generation.current)return
   // Rasterize once. The original, its metadata and any SVG markup stay out of the page.
   const size=Math.min(1,1024/Math.max(image.naturalWidth,image.naturalHeight))
   const c=document.createElement('canvas');c.width=Math.max(1,Math.round(image.naturalWidth*size));c.height=Math.max(1,Math.round(image.naturalHeight*size))
   c.getContext('2d').drawImage(image,0,0,c.width,c.height)
   const logo=c.toDataURL('image/png')
   const pixels=c.getContext('2d').getImageData(0,0,c.width,c.height).data
   let transparent=false
   for(let p=3;p<pixels.length;p+=4)if(pixels[p]<80){transparent=true;break}
   setError('');change(o=>({...o,logo,transparent}))
  }catch{setError(tr('Scegli un PNG, JPG, WebP o SVG valido, fino a 5 MB.','Select a PNG, JPG, WebP or SVG up to 5 MB.'))}
  finally{if(src)URL.revokeObjectURL(src)}
 }
 const uploadPanel=<div className="lu-upload">
   <input ref={input} hidden type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" onChange={upload}/>
   <button className="upload-logo" type="button" onClick={()=>input.current.click()}>{options.logo?tr('Cambia logo','Change logo'):tr('Carica il tuo logo','Upload your logo')}</button>
   {options.logo&&<Button id="x" label={tr('Rimuovi logo','Remove logo')} on={reset}/>}
   {error&&<span role="alert">{error}</span>}
  </div>
 return <Brand resetKit={()=>{generation.current++;setError('');change({theme:4,motif:0,vfx:0,logo:''})}}>
  {uploadPanel}
  <div className="merch-tabs" role="group" aria-label={tr('Configurazione','Customisation')}>
   {choices.map(({field,name,options:labels},i)=><button type="button" key={field}
     aria-pressed={i===bank} aria-controls={'merch-'+field} onClick={()=>setBank(i)}>
      {name}<span>{labels[options[field]]}</span>
    </button>)}
  </div>
  <div className="sample-banks">
  {choices.map((current,tab)=><div key={current.field} id={'merch-'+current.field} data-open={bank===tab?'':undefined} className={'samples bank'+tab} role="group" aria-label={current.name}>
   <small>{current.name}<span>{current.options[options[current.field]]}</span></small>
   <div>{current.options.map((title,i)=><button type="button" className={'sample sample'+i} key={title} aria-label={title} aria-pressed={i===options[current.field]} title={title}
    onClick={()=>change(prev=>({...prev,[current.field]:i}))}>
    {tab===0?<i style={{'--sample':themes[i].ink}}/>:tab===1?<i style={{'--example':maskFor(i,true)}}/>:<i><Mark/></i>}
   </button>)}</div>
  </div>)}
  </div>
 </Brand>
}
let grain
export default function Collection({name,options,change,active}){
 const {theme,motif,vfx}=options,colors=themes[theme],brand=name==='merch'
 if(!grain)grain=makeGrain()
 const texture=useMemo(()=>maskFor(motif),[motif])
 return <Kit.Provider value={{theme,motif,colors,active,transparent:options.transparent,logo:options.logo,prefix:brand?"lu":"lu-layout"}}>
  <div className={'lu-kit fx'+vfx+(options.logo?' custom-mark':'')} style={{'--ink':colors.ink,'--paper':colors.paper,'--hi':colors.hi,'--mid':colors.mid,'--pattern':texture,'--client-ink':options.logo?'url('+options.logo+')':undefined,'--grain':grain}}>
    <ArtDefs/>
    {brand?<Decor options={options} change={change}/>:<Layout/>}
  </div>
 </Kit.Provider>
}
