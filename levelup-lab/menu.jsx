import {useEffect,useRef,useState} from 'react'
import {menu,signature} from './media'
import {handheld} from './mobile'
import {Button,Phone,Icon,mod,useSwipe,tr,en} from './ui'
const price=n=>new Intl.NumberFormat(en?'en-IE':'it-IT',{style:'currency',currency:'EUR'}).format(n)
function LiveDish({dish,active}){
 const ref=useRef(),[loaded,show]=useState(false),[online,available]=useState(false)
 const [interact,enable]=useState(false),[failed,fail]=useState(false)
 const touch=handheld.matches,external=location.protocol==='file:'||failed
 const live=active&&!external&&(!touch||interact)
 const openLabel=tr('Apri menù interattivo','Open interactive menu')
 useEffect(()=>{if(!active){enable(false);fail(false)}},[active])
 useEffect(()=>{
   const el=ref.current
   const resize=()=>{el.style.setProperty('--scale',el.clientWidth/390)}
   const ro=new ResizeObserver(resize);ro.observe(el);resize()
   return ()=>ro.disconnect()
 },[])
 // Cross-origin frame load also fires on network errors. Keep the actual
 // dish screenshot until the origin has served a known, small image.
 useEffect(()=>{
   if(!live){show(false);available(false);return}
   const probe=new Image()
   probe.onload=()=>available(true)
   probe.onerror=()=>fail(true)
   probe.src='https://mementofood.vercel.app/assets/brand/food-icon.png'
   return ()=>{probe.onload=probe.onerror=null}
 },[live,dish.link])
 return <div ref={ref} className="lu-food-screen">
  <img src={dish.screen} alt={tr(dish.it,dish.en)}/>
  {live&&<iframe title={'Memento Food · '+tr(dish.it,dish.en)} src={dish.link} tabIndex={loaded&&online?0:-1} className={loaded&&online?'ready':''} onLoad={()=>show(true)} referrerPolicy="strict-origin-when-cross-origin"/>}
  {external?<a className="lu-menu-launch" href={dish.link} aria-label={openLabel} target="_blank" rel="noopener noreferrer"/>:
   touch&&!live?<button type="button" className="lu-menu-launch" aria-label={openLabel} onClick={()=>enable(true)}/>:
   touch&&live?<Button id="x" className="lu-menu-stop" label={tr('Chiudi il menù','Close menu')} on={()=>enable(false)}/>:null}
 </div>
}
export default function Food({active}){
 const [id,pick]=useState(0),[scan,scanning]=useState(false)
 const dish=menu[id],title=tr(dish.it,dish.en)
 const step=i=>{pick(mod(i,menu.length));scanning(false)}
 const swipe=useSwipe(d=>step(id+d))
 return <div className="food24" onKeyDown={e=>{if(e.key==='Escape')scanning(false);if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();step(id+(e.key==='ArrowLeft'?-1:1))}}}>
  <div className="food-card" {...swipe}>
   <header><img alt="Memento Food" src={signature}/><small>{tr('Menù','Menu')}</small></header>
   <div className="food-items">
   {menu.map((d,i)=><button type="button" className="food-row" key={d.key} onClick={()=>step(i)} aria-pressed={id===i}>
    <img alt="" src={d.photo}/><span><b>{tr(d.it,d.en)}</b><small>{tr(d.description,d.english)}</small></span><strong>{price(d.price)}</strong>
   </button>)}
   </div>
   <button type="button" className="food-ticket" aria-expanded={scan} onClick={()=>scanning(!scan)} aria-label={tr('Ingrandisci QR','Enlarge QR')}><img src={dish.code} alt=""/><span>MEMENTO<em>food</em></span></button>
  </div>
  <div className="food-player">
   <Phone className="lu-menu-phone"><LiveDish key={id} dish={dish} active={active&&!scan}/></Phone>
   {scan&&<div className="food-scan" role="dialog" aria-label="Memento Food">
    <a href={dish.link} target="_blank" rel="noopener noreferrer"><img src={dish.code} alt="QR"/>{title} ↗</a>
    <Button id="x" label={tr('Chiudi','Close')} on={()=>scanning(false)} autoFocus/>
   </div>}
  </div>
 </div>
}
