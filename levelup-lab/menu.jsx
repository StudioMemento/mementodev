import {useEffect,useRef,useState} from 'react'
import {menu,signature} from './media'
import {Button,Phone,Icon,mod,useSwipe,tr,en} from './ui'
const price=n=>new Intl.NumberFormat(en?'en-IE':'it-IT',{style:'currency',currency:'EUR'}).format(n)
function LiveDish({dish,active}){
 const ref=useRef(),[loaded,show]=useState(false),[online,available]=useState(false)
 useEffect(()=>{
   const el=ref.current
   const resize=()=>{el.style.setProperty('--scale',el.clientWidth/390)}
   const ro=new ResizeObserver(resize);ro.observe(el);resize()
   return ()=>ro.disconnect()
 },[])
 // Cross-origin frame load also fires on network errors. Keep the actual
 // dish screenshot until the origin has served a known, small image.
 useEffect(()=>{
   if(!active){show(false);available(false);return}
   const probe=new Image()
   probe.onload=()=>available(true)
   probe.src='https://mementofood.vercel.app/assets/brand/food-icon.png'
   return ()=>{probe.onload=null}
 },[active,dish.link])
 return <div ref={ref} className="lu-food-screen">
  <img src={dish.screen} alt={tr(dish.it,dish.en)}/>
  {active&&<iframe title={'Memento Food · '+tr(dish.it,dish.en)} src={dish.link} tabIndex={loaded&&online?0:-1} className={loaded&&online?'ready':''} onLoad={()=>show(true)} referrerPolicy="strict-origin-when-cross-origin"/>}
 </div>
}
export default function Food({active}){
 const [id,pick]=useState(0),[scan,scanning]=useState(false)
 const dish=menu[id],title=tr(dish.it,dish.en),description=tr(dish.description,dish.english)
 const step=i=>{
  const n=mod(i,menu.length);pick(n);scanning(false)
  const d=menu[n]
  document.dispatchEvent(new CustomEvent('levelup:dish',{detail:{src:d.photo,title:tr(d.it,d.en)}}))
 }
 const swipe=useSwipe(d=>step(id+d))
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
    <a className="lu-qr" href={dish.link} target="_blank" rel="noopener noreferrer" aria-label={tr('Apri Memento Food','Open Memento Food')}>
     <img src={dish.code} alt="QR Memento Food"/></a>
   </div>
   <Phone className="lu-menu-phone"><LiveDish key={id} dish={dish} active={active}/></Phone>
   {scan&&<div className="lu-food-link" role="dialog" aria-label="Memento Food" onKeyDown={e=>{if(e.key==='Escape')scanning(false)}}>
    <a href={dish.link} target="_blank" rel="noopener noreferrer"><img src={dish.code} alt="QR"/>Memento Food · {title} ↗</a>
    <Button id="x" label={tr('Chiudi','Close')} on={()=>scanning(false)} autoFocus/>
   </div>}
  </div>
  <div className="lu-tools lu-dishes">
   {menu.map((d,i)=><Button key={i} label={tr(d.it,d.en)} on={()=>step(i)} active={i===id}><img alt="" src={d.photo}/></Button>)}
   <Button id="scan" className="lu-round" label={tr('Ingrandisci QR','Enlarge QR')} on={()=>scanning(!scan)}/>
  </div>
 </div>
}
