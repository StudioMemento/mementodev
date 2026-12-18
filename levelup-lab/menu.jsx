import {useState,useRef,useLayoutEffect} from 'react'
import {menu,kraft,signature,foodQR,foodBase} from './media'
import {Phone,Icon,tr,en} from './ui'
const euros=new Intl.NumberFormat(en?'en-IE':'it-IT',{style:'currency',currency:'EUR'})
const price=n=>euros.format(n)
const title=d=>tr(d.it,d.en)
const source=foodBase+'?lang='+(en?'en':'it')+'#item/velvet'
const url='https://mementofood.vercel.app/'
const compact=matchMedia('(max-width:767px),(max-width:1023px) and (pointer:coarse)')
const sections=[[tr('Hamburger','Burgers'),menu.slice(0,3)],[tr('Dolci','Desserts'),menu.slice(3)]]
export default function Food({active}){
 const [dish,pick]=useState(menu[0]),frame=useRef(),pending=useRef(null)
 const [digital,setDigital]=useState(false),[ready,show]=useState(false),digitalKey=useRef()
 const send=()=>{
  if(pending.current)frame.current?.contentWindow?.postMessage({type:'levelup:show',id:pending.current},location.origin==='null'?'*':location.origin)
 }
 function choose(d,event){
  pending.current=d.key;pick(d);send()
  if(compact.matches){
   setDigital(true)
   if(event.detail===0)digitalKey.current?.focus({preventScroll:true})
  }
 }
 useLayoutEffect(()=>{
  const el=frame.current
  // The browsing context stays at 390 × 792 even when the browser chrome
  // expands. Only its outer glass scales. Do not animate the device itself.
  const scale=w=>{if(w>0)el.style.transform='scale('+(w/390)+')'}
  scale(parseFloat(getComputedStyle(el.parentNode).width))
  const ro=new ResizeObserver(([e])=>scale(e.contentRect.width))
  ro.observe(el.parentNode)
  let paint=0,stopped=false
  const reveal=async()=>{
   try{await el.contentDocument.fonts.ready}catch{}
   if(stopped)return
   cancelAnimationFrame(paint)
   paint=requestAnimationFrame(()=>{paint=requestAnimationFrame(()=>show(true))})
  }
  function receive(e){
   if(e.source!==el.contentWindow||e.origin!==location.origin)return
   if(e.data?.type==='food:ready'){send();reveal();return}
   if(e.data?.type!=='food:dish')return
   if(pending.current&&pending.current!==e.data.id)return
   pending.current=null
   const index=menu.findIndex(d=>d.key===e.data.id)
   if(index!==-1)pick(menu[index])
   else if(/^[a-z0-9-]+$/.test(e.data.id)&&Number.isFinite(e.data.price)){
    pick({key:e.data.id,it:e.data.title,en:e.data.title,price:e.data.price/100,ingredients:e.data.ingredients||[],english:e.data.ingredients||[],photo:foodBase+'assets/menu/'+e.data.id+'-a.webp'})
   }
  }
  const load=()=>{send();reveal()}
  window.addEventListener('message',receive)
  el.addEventListener('load',load)
  const timer=setTimeout(reveal,4500)
  return()=>{stopped=true;clearTimeout(timer);cancelAnimationFrame(paint);ro.disconnect();el.removeEventListener('load',load);window.removeEventListener('message',receive)}
 },[])
 return <div className="tasting" data-digital={digital} style={{'--grain':'url('+kraft+')'}}>
  <div className="tasting-switch" role="group" aria-label={tr('Formato del menù','Menu format')}>
   <button type="button" className="lu-btn glass-key" aria-pressed={!digital} onClick={()=>setDigital(false)}><Icon id="print"/>{tr('Cartaceo','Print')}</button>
   <button type="button" className="lu-btn glass-key" ref={digitalKey} aria-pressed={digital} onClick={()=>setDigital(true)}><Icon id="mobile"/>{tr('Digitale','Digital')}</button>
  </div>
  <div className="tasting-book">
   <div className="tasting-list">
    <img alt="Memento Food" className="tasting-sign" src={signature}/>
    {sections.map(([label,choices])=><div key={label} className="tasting-course">
     <h3>{label}</h3>
     {choices.map(d=><button type="button" className="tasting-dish" key={d.key} aria-pressed={dish.key===d.key} onClick={e=>choose(d,e)}>
      <b>{title(d)}</b><span></span><em>{price(d.price)}</em>
      <small>{tr(d.ingredients,d.english).slice(0,3).join(' · ')}</small>
     </button>)}
    </div>)}
   </div>
   <div className="tasting-feature" aria-live="polite">
    <div className="tasting-heading"><b>{title(dish)}</b><span>{price(dish.price)}</span></div>
    <p>{tr(dish.ingredients,dish.english).join(' · ')}</p>
    <img className="tasting-plate" key={dish.key} alt="" src={dish.photo} draggable="false"/>
   </div>
  </div>
  <div className="tasting-pocket" data-ready={ready}>
   <Phone className="menu-device">
    <img className="tasting-mark" src={signature} alt=""/>
    <iframe ref={frame} title="Memento Food" width="390" height="792" loading="eager" src={source} tabIndex={active&&ready?0:-1}/>
    <i className="r-home"/>
   </Phone>
  </div>
  <a className="tasting-link" href={url} target="_blank" rel="noopener noreferrer">
    <img draggable="false" alt="" src={foodQR}/><span>{tr('Prova il menù digitale!','Try the digital menu!')} <Icon id="r"/></span>
  </a>
 </div>
}
