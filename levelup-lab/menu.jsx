import {useState,useRef} from 'react'
import {menu,signature,foodQR} from './media'
import {Button,Phone,Icon,mod,useSwipe,tr,en} from './ui'
const price=n=>new Intl.NumberFormat(en?'en-IE':'it-IT',{style:'currency',currency:'EUR'}).format(n)
const title=d=>tr(d.it,d.en)
const desc=d=>tr(d.description,d.english)
export default function Food(){
 const [id,pick]=useState(0),[details,show]=useState(true),phone=useRef()
 const dish=menu[id]
 function step(n){pick(mod(n,menu.length));show(true)}
 function close(e){
  e?.preventDefault();e?.stopPropagation();show(false)
  requestAnimationFrame(()=>phone.current?.querySelector('[aria-pressed=true]')?.focus({preventScroll:true}))
 }
 const swipe=useSwipe(d=>step(id+d)),swipePhone=useSwipe(d=>step(id+d))
 function list(printed=false){
  return menu.map((d,i)=><button type="button" className="dish-choice" key={d.key} aria-pressed={i===id}
   onClick={()=>step(i)}>
    <span><b>{title(d)}</b>{printed&&<small>{desc(d)}</small>}</span><em>{price(d.price)}</em>
   </button>)
 }
 return <div className="food25" onKeyDown={e=>{
  if(e.key==='Escape'&&details&&phone.current?.contains(e.target))close(e)
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();step(id+(e.key==='ArrowLeft'?-1:1))}
 }}>
  <div className="menu-book" {...swipe}>
   <div className="menu-left">
    <img alt="Memento Food" src={signature}/>
    <div>{list(true)}</div>
   </div>
   <div className="menu-right" aria-live="polite">
    <img key={dish.key} alt={title(dish)} src={dish.photo}/>
    <b>{title(dish)}</b><small>{desc(dish)}</small>
   </div>
  </div>
  <div className="menu-qr"><img draggable="false" alt={tr('QR del menù Memento Food','Memento Food menu QR')} src={foodQR}/></div>
  <div ref={phone} className="menu-mobile" {...swipePhone}>
   <Phone className="menu-device">
    <img className="menu-sign" src={signature} alt="Memento Food"/>
    {details?<div className="menu-detail">
     <Button id="x" className="menu-close" label={tr('Torna al menù','Back to menu')} on={close}/>
     <b>{title(dish)}</b><small>{desc(dish)}</small>
     <div className="menu-photo"><img alt="" key={dish.key} src={dish.photo}/>
      <Button id="l" label={tr('Piatto precedente','Previous dish')} on={()=>step(id-1)}/>
      <Button id="r" label={tr('Piatto successivo','Next dish')} on={()=>step(id+1)}/>
     </div>
     <em>{price(dish.price)}</em>
     <div className="menu-mini">{menu.map((d,i)=><button key={d.key} type="button" aria-pressed={i===id} aria-label={title(d)} onClick={()=>step(i)}><img alt="" src={d.photo}/></button>)}</div>
    </div>:<div className="menu-list"><b>{tr('Menù','Menu')}</b>{list()}</div>}
    <i className="r-home"/>
   </Phone>
  </div>
 </div>
}
