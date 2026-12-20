import {useState,useRef,useEffect,useLayoutEffect} from 'react'
import {kraft,signature,foodQR,foodBase} from './media'
import {menu,courses,dishes,sections} from './food-index'
import {Ink} from '../public/levelup/food/ink.js'
import {Phone,tr,en,useSwipe} from './ui'
import {whenRested} from './mobile'
const euros=new Intl.NumberFormat(en?'en-IE':'it-IT',{style:'currency',currency:'EUR'})
const title=d=>tr(d.it,d.en)
const items=d=>tr(d.ingredients,d.english)
const source=foodBase+'?lang='+(en?'en':'it')+'&dish='+menu[0].key
const site='https://mementofood.vercel.app/'
const icons=courses.map((_,i)=>Ink.icon(i))
const narrow=matchMedia('(max-width:767px),(max-width:1023px) and (pointer:coarse)')
function Article({dish}){
 return <div className="tasting-feature" aria-live="polite" aria-atomic="true">
   <div className="dish-shot"><img key={dish.photo} className="tasting-plate" alt="" src={dish.photo} decoding="async" draggable="false"/></div>
   <div className="dish-description">
    <ul>{items(dish).map((text,i)=><li key={i}>{text}</li>)}</ul>
    <div className="tasting-heading"><b>{title(dish)}</b><span>{euros.format(dish.price)}</span>
     {dish.serving&&<small>{dish.serving}</small>}</div>
   </div>
 </div>
}
function arrow(next){
 return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><path d={next?'M8 3l9 9-9 9':'M16 3l-9 9 9 9'}/></svg>
}
export default function Food({active}){
 const [dish,pick]=useState(menu[0]),frame=useRef(),pending=useRef(menu[0].key)
 const [ready,show]=useState(false),[compact,small]=useState(narrow.matches)
 const course=courses.findIndex(c=>c.id===dish.course)
 const list=sections[course],per=compact||list.length<=6?3:4
 const page=Math.floor(list.indexOf(dish)/per),total=Math.ceil(list.length/per)
 const rows=list.slice(page*per,(page+1)*per)
 function send(){
  const target=frame.current
  if(pending.current&&target?.hasAttribute('src'))
   target.contentWindow?.postMessage({type:'levelup:browse',id:pending.current},location.origin)
 }
 function choose(d){
  if(!d)return
  pending.current=d.key;pick(d);send()
 }
 function flip(direction){
  const next=(page+direction+total)%total
  choose(list[next*per])
 }
 const swipe=useSwipe(flip)
 useEffect(()=>{
  const fit=()=>small(narrow.matches)
  narrow.addEventListener('change',fit)
  return ()=>narrow.removeEventListener('change',fit)
 },[])
 useLayoutEffect(()=>{
  const el=frame.current
  if(!el)return
  const ro=new ResizeObserver(([e])=>{
   const w=e.contentRect.width
   if(w>0)el.style.transform='scale('+(w/390)+')'
  })
  ro.observe(el.parentNode)
  let paint=0,stopped=false
  async function reveal(){
   try{await el.contentDocument.fonts.ready}catch{}
   if(stopped)return
   cancelAnimationFrame(paint)
   paint=requestAnimationFrame(()=>show(true))
  }
  function receive(e){
   if(e.source!==el.contentWindow||e.origin!==location.origin)return
   if(e.data?.type==='food:ready'){send();reveal();return}
   if(e.data?.type==='food:browsed'){
    if(e.data.id===pending.current)pending.current=null
    return
   }
   if(e.data?.type!=='food:dish'||(pending.current&&pending.current!==e.data.id))return
   const other=dishes.get(e.data.id)
   if(other){pending.current=null;pick(other)}
  }
  window.addEventListener('message',receive)
  return ()=>{stopped=true;ro.disconnect();cancelAnimationFrame(paint);window.removeEventListener('message',receive)}
 },[])
 // Let the spread paint first. Wait for scrolling to settle, then start the
 // small embedded player at idle. A selection made meanwhile takes priority.
 useEffect(()=>{
  const el=frame.current
  if(!active||!el||el.hasAttribute('src'))return
  let idle,timer,recheck
  const start=()=>{recheck=whenRested(()=>{el.src=source})}
  const cancel=whenRested(()=>{
   if(window.requestIdleCallback)idle=requestIdleCallback(start,{timeout:650})
   else timer=setTimeout(start,135)
  })
  return ()=>{cancel();recheck?.();clearTimeout(timer);if(idle)cancelIdleCallback(idle)}
 },[active])
 return <div className="tasting" style={{'--grain':'url('+kraft+')'}}>
  <div className="tasting-book" {...swipe}>
   <div className="tasting-list">
    <img alt="Memento Food" className="tasting-sign" src={signature} draggable="false"/>
    <nav className="food-nav" aria-label={tr('Categorie del menù','Menu categories')}>
     {courses.map((c,i)=><button type="button" className="food-tab" key={c.id}
      aria-label={title(c)} title={title(c)} aria-pressed={i===course} onClick={()=>choose(sections[i][0])}
      dangerouslySetInnerHTML={{__html:icons[i]}}/>)}
    </nav>
    <div className="tasting-course" data-count={per}>
     {rows.map(d=><button type="button" className="tasting-dish" key={d.key} aria-pressed={dish.key===d.key} onClick={()=>choose(d)}>
      <b>{title(d)}</b><em>{euros.format(d.price)}</em>
      <small>{items(d).slice(0,3).join(' · ')}</small>
     </button>)}
    </div>
    <div className="leaf-turn">
     <button type="button" aria-label={tr('Pagina precedente','Previous page')} onClick={()=>flip(-1)}>{arrow(false)}</button>
     <span>{title(courses[course])} <small>{page+1} / {total}</small></span>
     <button type="button" aria-label={tr('Pagina successiva','Next page')} onClick={()=>flip(1)}>{arrow(true)}</button>
    </div>
   </div>
   <Article dish={dish}/>
  </div>
  <a className="tasting-link" href={site} target="_blank" rel="noopener noreferrer"
   aria-label={tr('Apri il menù di Memento Food','Open the Memento Food menu')}>
    <img draggable="false" alt="" src={foodQR+'?v=36'}/>
  </a>
  <div className="tasting-pocket" data-ready={ready}>
   <Phone className="menu-device">
    <img className="tasting-mark" src={signature} alt=""/>
    <iframe ref={frame} title="Memento Food" width="390" height="792" tabIndex={active&&ready?0:-1}/>
    <i className="r-home"/>
   </Phone>
  </div>
 </div>
}
