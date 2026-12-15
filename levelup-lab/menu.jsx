import {useEffect,useRef,useState} from 'react'
import {menu,signature,qr} from './media'
import {Button,Phone,Icon,Dots,mod,still,useSwipe,tr,en} from './ui'
const price=n=>new Intl.NumberFormat(en?'en-IE':'it-IT',{style:'currency',currency:'EUR'}).format(n)
export default function Food({active}){
 const [id,pick]=useState(0),[scan,scanning]=useState(false),[exploded,reveal]=useState(true),timer=useRef()
 const dish=menu[id],title=tr(dish.it,dish.en),description=tr(dish.description,dish.english)
 const step=i=>{pick(mod(i,menu.length));reveal(true)}
 const swipe=useSwipe(d=>step(id+d))
 function open(){
   if(still.matches){reveal(!exploded);return}
   clearTimeout(timer.current);scanning(true);reveal(false)
   timer.current=setTimeout(()=>{scanning(false);reveal(true)},1250)
 }
 useEffect(()=>()=>clearTimeout(timer.current),[])
 return <div className={'lu-food'+(scan?' scanning':'')} onKeyDown={e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();step(id+(e.key==='ArrowLeft'?-1:1))}}}>
  <div className="lu-dinner" {...swipe}>
   <div className="lu-book">
    <div className="lu-list">
     <img className="lu-brand-food" alt="Memento Food" src={signature}/>
     {menu.map((d,i)=><button type="button" className="lu-dish" key={d.key} onClick={()=>step(i)} aria-pressed={id===i}>
      <b>{tr(d.it,d.en)}</b><span>{price(d.price)}</span>
      <small>{tr(d.description,d.english)}</small></button>)}
    </div>
    <button className="lu-plate" type="button" onClick={()=>step(id+1)} aria-label={tr('Piatto successivo','Next dish')}>
     <img key={dish.key} alt={title} src={dish.photo}/>
     <b>{title}</b><small>{description}</small>
    </button>
    <button className="lu-qr" type="button" aria-label={tr('Simula la scansione del QR di Memento Food','Preview the Memento Food QR scan')} onClick={open}>
     <img src={qr} alt="QR Memento Food"/></button>
   </div>
   <Phone className="lu-menu-phone">
    <button type="button" className="lu-reveal" onClick={()=>reveal(!exploded)} aria-label={tr('Mostra gli ingredienti','Show ingredients')} aria-pressed={exploded}>
     <img className="lu-brand-food" src={signature} alt="Memento Food"/>
     <span key={dish.key} className={'lu-course'+(exploded?' apart':'')}><img alt="" src={dish.photo}/><img alt="" src={dish.reveal}/></span>
     <b>{title}</b><em>{price(dish.price)}</em><small>{description}</small>
    </button>
    <Dots at={id} choose={step} items={menu.map(d=>tr(d.it,d.en))}/>
    {scan&&<div className="lu-scan"><img src={qr} alt=""/><i/></div>}
   </Phone>
  </div>
  <div className="lu-tools lu-dishes">
   {menu.map((d,i)=><Button key={i} label={tr(d.it,d.en)} on={()=>step(i)} active={i===id}><img alt="" src={d.photo}/></Button>)}
   <Button id="scan" className="lu-round" label={tr('Simula la scansione','Preview scan')} on={open}/>
  </div>
 </div>
}
