import {useState,useRef,useEffect} from 'react'
import {menu,kraft,signature,foodQR,foodBase} from './media'
import {Phone,tr,en} from './ui'
const price=n=>new Intl.NumberFormat(en?'en-IE':'it-IT',{style:'currency',currency:'EUR'}).format(n)
const title=d=>tr(d.it,d.en)
const source=foodBase+'?lang='+(en?'en':'it')+'#item/velvet'
export default function Food({active}){
 const [dish,pick]=useState(menu[0]),frame=useRef(),pending=useRef(null)
 const send=()=>{
  if(pending.current)frame.current?.contentWindow?.postMessage({type:'levelup:show',id:pending.current},location.origin==='null'?'*':location.origin)
 }
 function choose(d){
  pending.current=d.key;pick(d);send()
 }
 useEffect(()=>{
  const el=frame.current
  const ro=new ResizeObserver(([e])=>{
   const {width:w,height:h}=e.contentRect
   if(!w)return
   const scale=w/390
   el.style.transform='scale('+scale+')';el.style.height=Math.ceil(h*.94/scale)+'px'
  })
  ro.observe(el.parentNode)
  function receive(e){
   if(e.source!==el.contentWindow||e.origin!==location.origin)return
   if(e.data?.type==='food:ready'){send();return}
   if(e.data?.type!=='food:dish')return
   if(pending.current&&pending.current!==e.data.id)return
   pending.current=null
   const index=menu.findIndex(d=>d.key===e.data.id)
   if(index!==-1)pick(menu[index])
   else if(/^[a-z0-9-]+$/.test(e.data.id)&&Number.isFinite(e.data.price)){
    pick({key:e.data.id,it:e.data.title,en:e.data.title,price:e.data.price/100,ingredients:e.data.ingredients||[],english:e.data.ingredients||[],photo:foodBase+'assets/menu/'+e.data.id+'-a.webp'})
   }
  }
  window.addEventListener('message',receive)
  return()=>{ro.disconnect();window.removeEventListener('message',receive)}
 },[])
 return <div className="food25">
  <div className="menu-book" style={{"--paper-grain":"url("+kraft+")"}}>
   <div className="menu-left">
    <img alt="Memento Food" src={signature}/>
    <div>{menu.map(d=><button type="button" className="dish-choice" key={d.key} aria-pressed={dish.key===d.key} onClick={()=>choose(d)}>
     <span><b>{title(d)}</b><small>{tr(d.ingredients,d.english).slice(0,3).join(' · ')}</small></span><em>{price(d.price)}</em>
    </button>)}</div>
   </div>
   <div className="menu-right" aria-live="polite">
    <div className="plate-caption"><b>{title(dish)}</b><span>{price(dish.price)}</span></div>
    <ul className="paper-ingredients">{tr(dish.ingredients,dish.english).map((text,i)=><li key={i}>{text}</li>)}</ul>
    <div className="paper-plate"><img key={dish.key} alt={title(dish)} src={dish.photo} draggable="false"/></div>
   </div>
  </div>
  <a className="menu-qr" href="https://mementofood.vercel.app/" target="_blank" rel="noopener noreferrer"><img draggable="false" alt={tr('Apri Memento Food','Open Memento Food')} src={foodQR}/></a>
  <div className="menu-mobile">
   <Phone className="menu-device">
    <iframe ref={frame} onLoad={send} title="Memento Food" loading="lazy" src={source} tabIndex={active?0:-1}/>
    <i className="r-home"/>
   </Phone>
  </div>
 </div>
}
