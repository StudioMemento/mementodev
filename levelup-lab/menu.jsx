import {useState,useRef,useLayoutEffect} from 'react'
import {menu,kraft,signature,foodQR,foodBase} from './media'
import {Phone,Icon,tr,en,still} from './ui'
const euros=new Intl.NumberFormat(en?'en-IE':'it-IT',{style:'currency',currency:'EUR'})
const price=n=>euros.format(n)
const title=d=>tr(d.it,d.en)
const source=foodBase+'?lang='+(en?'en':'it')
const url='https://mementofood.vercel.app/'
const shortPrice=n=>new Intl.NumberFormat(en?'en-IE':'it-IT',{style:'currency',currency:'EUR',minimumFractionDigits:Number.isInteger(n)?0:2}).format(n)
const sections=[[tr('Hamburger','Burgers'),menu.slice(0,3)],[tr('Dolci','Desserts'),menu.slice(3)]]
export default function Food({active}){
 const [dish,pick]=useState(menu[0]),frame=useRef(),pending=useRef(null)
 const [ready,show]=useState(false)
 const send=()=>{
  if(pending.current)frame.current?.contentWindow?.postMessage({type:'levelup:browse',id:pending.current},location.origin)
 }
 function choose(d){
  pending.current=d.key;pick(d);send()
  // On short phones, a tap on paper can leave the dish behind the site dock.
  // Reveal the device only when necessary and leave manual swipes alone.
  const phone=frame.current?.closest('.tasting-pocket')
  if(phone&&matchMedia('(max-width:767px),(max-width:1023px) and (pointer:coarse)').matches){
   const {top,bottom}=phone.getBoundingClientRect()
   const offset=Math.min(top-46,bottom-innerHeight+86)
   if(offset>2)window.scrollBy({top:Math.ceil(offset),behavior:still.matches?'instant':'smooth'})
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
   if(e.data?.type==='food:browsed'){
    if(pending.current===e.data.id)pending.current=null
    return
   }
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
 return <div className="tasting" style={{'--grain':'url('+kraft+')'}}>
  <div className="tasting-book">
   <div className="tasting-list">
    <img alt="Memento Food" className="tasting-sign" src={signature}/>
    {sections.map(([label,choices])=><div key={label} className="tasting-course">
     <h3>{label}</h3>
     {choices.map(d=><button type="button" className="tasting-dish" key={d.key} aria-pressed={dish.key===d.key} onClick={()=>choose(d)}>
      <b>{title(d)}</b><span></span><em className="regular-price">{price(d.price)}</em><em className="small-price">{shortPrice(d.price)}</em>
      <small>{tr(d.ingredients,d.english).slice(0,3).join(' · ')}</small>
     </button>)}
    </div>)}
   </div>
   <div className="tasting-feature" aria-live="polite">
    <div className="tasting-heading"><b>{title(dish)}</b><span>{price(dish.price)}</span></div>
    <p>{tr(dish.ingredients,dish.english).join(' · ')}</p>
    <img className="tasting-plate" key={dish.key} alt="" src={dish.photo} draggable="false"/>
   </div>
  <a className="tasting-link" href={url} target="_blank" rel="noopener noreferrer">
    <img draggable="false" alt="" src={foodQR+'?v=34'}/><span>{tr('Apri il menù','Open menu')} <Icon id="r"/></span>
  </a>
  </div>
  <div className="tasting-pocket" data-ready={ready}>
   <Phone className="menu-device">
    <img className="tasting-mark" src={signature} alt=""/>
    <iframe ref={frame} title="Memento Food" width="390" height="792" loading="eager" src={source} tabIndex={active&&ready?0:-1}/>
    <i className="r-home"/>
   </Phone>
  </div>

 </div>
}
