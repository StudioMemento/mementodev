import {useState,useRef,useEffect} from 'react'
import {menu,signature,foodQR,foodBase} from './media'
import {Phone,mod,useSwipe,tr,en} from './ui'
const price=n=>new Intl.NumberFormat(en?'en-IE':'it-IT',{style:'currency',currency:'EUR'}).format(n)
const title=d=>tr(d.it,d.en)
const source=foodBase+'?lang='+(en?'en':'it')+'#item/velvet'
export default function Food({active}){
 const [id,pick]=useState(0),frame=useRef(),current=useRef(0),[confirmation,added]=useState(false),timer=useRef()
 const dish=menu[id]
 function command(type,i){frame.current?.contentWindow?.postMessage({type:'levelup:'+type,id:menu[i].key},location.origin)}
 function step(n){
  const next=mod(n,menu.length);current.current=next;pick(next);added(false);command('show',next)
 }
 const swipe=useSwipe(d=>step(id+d))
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
   if(e.source!==el.contentWindow||e.origin!==location.origin||e.data?.type!=='food:dish')return
   const index=menu.findIndex(d=>d.key===e.data.id)
   if(index!==-1){pick(index);current.current=index}
  }
  window.addEventListener('message',receive)
  return()=>{ro.disconnect();clearTimeout(timer.current);window.removeEventListener('message',receive)}
 },[])
 return <div className="food25" onKeyDown={e=>{
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();step(id+(e.key==='ArrowLeft'?-1:1))}
 }}>
  <div className="menu-book" {...swipe}>
   <div className="menu-left">
    <img alt="Memento Food" src={signature}/>
    <div>{menu.map((d,i)=><button type="button" className="dish-choice mm-tab" key={d.key} aria-pressed={i===id}
     onClick={()=>step(i)}>
     <span><b>{title(d)}</b><small>{tr(d.ingredients,d.english).slice(0,3).join(' · ')}</small></span><em>{price(d.price)}</em>
    </button>)}</div>
   </div>
   <div className="menu-right" aria-live="polite">
    <div className="dish-meta">
     <div><ul>{tr(dish.ingredients,dish.english).map(item=><li key={item}>{item}</li>)}</ul>
     <div className="dish-codes" aria-label={tr('Allergeni','Allergens')}>{dish.allergens.map(code=><span key={code}>{code}</span>)}</div></div>
     <div className="dish-buy"><h3>{title(dish)}</h3><em>{price(dish.price)}</em>
     <button type="button" aria-label={tr('Aggiungi alla selezione','Add to selection')} onClick={()=>{
       command('add',id);added(true);clearTimeout(timer.current);timer.current=setTimeout(()=>added(false),1050)
     }}>{confirmation?'✓':'+'}</button></div>
    </div>
    <div className="paper-plate">
     <img key={dish.key} alt={title(dish)} src={dish.photo}/>
     {[-1,1].map(d=><button type="button" key={d} aria-label={d<0?tr('Piatto precedente','Previous dish'):tr('Piatto successivo','Next dish')} onClick={()=>step(id+d)}>
      <svg viewBox="0 0 42 36" aria-hidden="true"><path fill="currentColor" d="M1 18 18 2l4 1L11 15l26 2 3 2-29 1 11 12-4 1z"/></svg></button>)}
    </div>
   </div>
  </div>
  <a className="menu-qr mm-tab" href="https://mementofood.vercel.app/" target="_blank" rel="noopener noreferrer"><img draggable="false" alt={tr('Apri Memento Food','Open Memento Food')} src={foodQR}/></a>
  <div className="menu-mobile">
   <Phone className="menu-device">
    <iframe ref={frame} title="Memento Food" loading="lazy" src={source} onLoad={()=>command('show',current.current)} tabIndex={active?0:-1}/>
    <i className="r-home"/>
   </Phone>
  </div>
 </div>
}
