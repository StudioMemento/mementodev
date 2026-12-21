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
const plate=c=>foodBase+'assets/categories/'+c.id+'.webp'
// Print the shared accompaniment once per burger page. Retain every
// ingredient in the catalogue, in the phone and in each accessible name.
const sides=tr(['Pane artigianale','Patate fritte'],['Artisan bun','French fries'])
const burgers=sections[0].every(d=>items(d).slice(-2).join()===sides.join())
function ingredients(d,shared){
 const list=shared?items(d).slice(0,-2):items(d)
 return [d.serving,...list].filter(Boolean).join(' · ')
}
function Page({index,dish,choose,ghost=false}){
 const i=Math.floor(index/2),right=index%2
 const all=sections[i],art=right===1&&all.length===6
 const list=all.slice(right*6,(right+1)*6),shared=burgers&&i===0
 return <article className={'folio '+(right?'recto':'verso')} data-folio={index} aria-label={title(courses[i])+' '+(index+1)} inert={ghost||undefined}>
  <div className="paper-layout" data-art={art} data-shared={shared}>
   <div className="folio-top">
    {right?<img alt="Memento Food" className="tasting-sign" src={signature} draggable="false"/>:<strong>{title(courses[i])}</strong>}
   </div>
   {art&&<div className="paper-shot">
    <img alt="" src={plate(courses[i])} decoding="async" draggable="false"/>
   </div>}
   {!art&&<div className="tasting-course">
    {list.map(d=>{
     const text=ingredients(d,shared)
     return <button type="button" className="tasting-dish" key={d.key} data-key={d.key}
      aria-label={[title(d),euros.format(d.price),ingredients(d,false)].join(', ')}
      aria-pressed={dish.key===d.key} onClick={()=>choose(d)}>
     <b data-long={title(d).length>20}>{title(d)}</b><em>{euros.format(d.price)}</em>
     <small data-density={text.length>86?2:text.length>72?1:0}>{text}</small>
    </button>})}
   </div>}
   {shared&&<div className="food-sides">{tr('Tutti i panini con pane artigianale e patate fritte','All burgers served on an artisan bun with fries')}</div>}
  </div>
 </article>
}

// A physical leaf has two printed faces. Keep the two stationary pages
// underneath until the leaf lands, even on a direct jump to another group.
function Book({page,compact,dish,choose,swipe}){
 const [open,settle]=useState(page)
 const moving=open!==page,forward=page>open,leaf=useRef()
 useLayoutEffect(()=>{
  if(!moving)return
  const el=leaf.current
  if(!el?.animate||matchMedia('(prefers-reduced-motion: reduce)').matches){settle(page);return}
  const keys=compact?[
   {transform:'rotateY(0)'},{transform:'rotateY(-61deg) skewY(-2deg)',offset:.6},{transform:'rotateY(-103deg)',opacity:0}
  ]:[
   {transform:'rotateY(0deg)'},{transform:'rotateY(-46deg) skewY(-2deg)',offset:.33},
   {transform:'rotateY(-132deg) skewY(1.7deg)',offset:.69},{transform:'rotateY(-180deg)'}
  ]
  const turn=el.animate(keys,{duration:compact?410:595,direction:forward?'normal':'reverse',fill:'both',easing:'cubic-bezier(.36,.03,.24,1)'})
  turn.onfinish=()=>settle(page)
  return ()=>{turn.onfinish=null;turn.cancel()}
 },[page,open,compact])
 function print(idx,ghost=false){
  return <Page key={idx} index={idx} dish={dish} choose={choose} ghost={ghost}/>
 }
 const a=forward?open:page,b=forward?page:open
 return <div className="tasting-book" {...swipe}>
  {compact?print(b):[print(a),print(b+1)]}
  {moving&&<div className="paper-turn" ref={leaf} aria-hidden="true">
   {print(compact?a:a+1,true)}
   {!compact&&print(b,true)}
  </div>}
 </div>
}
function arrow(next){
 return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><path d={next?'M8 3l9 9-9 9':'M16 3l-9 9 9 9'}/></svg>
}
export default function Food({active,warm}){
 const [dish,pick]=useState(menu[0]),frame=useRef(),pending=useRef(menu[0].key)
 const [ready,show]=useState(false),[compact,small]=useState(narrow.matches)
 const course=courses.findIndex(c=>c.id===dish.course)
 const list=sections[course]
 const [plateIndex,turn]=useState(-1)
 const page=course*2+(compact&&(list.indexOf(dish)>=6||plateIndex===course)?1:0)
 function send(){
  const target=frame.current
  if(pending.current&&target?.hasAttribute('src'))
   target.contentWindow?.postMessage({type:'levelup:browse',id:pending.current},location.origin)
 }
 function choose(d){
  if(!d)return
  turn(-1);pending.current=d.key;pick(d);send()
 }
 function flip(direction){
  const n=courses.length*2
  const target=(page+direction*(compact?1:2)+n)%n
  const items=sections[Math.floor(target/2)]
  if(target%2&&items.length===6){
   if(list!==items)choose(items[0])
   turn(Math.floor(target/2))
  }else choose(items[target%2?6:0])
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
   if(other){pending.current=null;turn(-1);pick(other)}
  }
  window.addEventListener('message',receive)
  return ()=>{stopped=true;ro.disconnect();cancelAnimationFrame(paint);window.removeEventListener('message',receive)}
 },[])
 // Let the spread paint first. Wait for scrolling to settle, then start the
 // small embedded player at idle. A selection made meanwhile takes priority.
 useEffect(()=>{
  const el=frame.current
  if(!warm||!el||el.hasAttribute('src'))return
  let idle,timer
  const cancel=whenRested(()=>{
   const start=()=>{if(!el.hasAttribute('src'))el.src=source}
   if(window.requestIdleCallback)idle=requestIdleCallback(start,{timeout:300})
   else timer=setTimeout(start,50)
  })
  return ()=>{cancel();clearTimeout(timer);if(idle)cancelIdleCallback(idle)}
 },[warm])
 return <div className="tasting" style={{'--grain':'url('+kraft+')'}}>
  <Book key={compact?'single':'spread'} page={page} compact={compact} swipe={swipe} dish={dish} choose={choose}/>
  <nav className="food-nav" aria-label={tr('Categorie del menù','Menu categories')} onKeyDown={e=>{
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();flip(e.key==='ArrowRight'?1:-1)}
  }}>
   <button type="button" className="paper-arrow" aria-label={tr('Pagina precedente','Previous page')} onClick={()=>flip(-1)}>{arrow(false)}</button>
   {courses.map((c,i)=><button type="button" className="food-tab" key={c.id}
    aria-label={title(c)} title={title(c)} aria-pressed={i===course} onClick={()=>choose(sections[i][0])}
    dangerouslySetInnerHTML={{__html:icons[i]}}/>)}
   <button type="button" className="paper-arrow" aria-label={tr('Pagina successiva','Next page')} onClick={()=>flip(1)}>{arrow(true)}</button>
   <span className="folio-live" aria-live="polite">{title(courses[course])+' · '+(page+1)+(compact?'':' – '+(page+2))}</span>
  </nav>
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
