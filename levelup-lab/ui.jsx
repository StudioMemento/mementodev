import {useEffect,useRef,useState} from 'react'
export const en=document.documentElement.lang.startsWith('en')
export const tr=(it,eng)=>en?eng:it
export const clamp=(n,min=0,max=1)=>Math.min(max,Math.max(min,n))
export const mod=(a,n)=>(a%n+n)%n
export const still=matchMedia('(prefers-reduced-motion: reduce)')
export const lite=still.matches||!!navigator.connection?.saveData
export function Icon({id}){
 return <svg viewBox="0 0 24 24" className="lu-i" aria-hidden="true"><use href={'#lu-s-'+id}/></svg>
}
export function Button({id,label,active,on,className='',children,...attrs}){
 return <button type="button" className={'lu-btn '+className} aria-label={label} title={label} aria-pressed={active} onClick={on} {...attrs}>
 {children||<Icon id={id}/>}</button>
}
export function Logo(){return <svg className="lu-logo" viewBox="0 0 121 142" aria-hidden="true"><use href="#lu-s-mmt" fill="currentColor"/></svg>}
export function Phone({children,className=''}){
 return <div className={'lu-phone '+className}><i className="lu-buttons"/><div className="lu-glass">{children}<span className="lu-island"/></div></div>
}
export function useSwipe(step){
 const start=useRef(null),until=useRef(0)
 return {
  onPointerDown(e){if(e.isPrimary&&!e.button)start.current=[e.clientX,e.clientY,e.pointerId]},
  onPointerMove(e){const a=start.current;if(a&&a[2]===e.pointerId&&Math.abs(e.clientX-a[0])>12&&Math.abs(e.clientX-a[0])>Math.abs(e.clientY-a[1])*1.15)e.currentTarget.setPointerCapture(e.pointerId)},
  onPointerUp(e){const a=start.current; start.current=null;if(!a||e.pointerId!==a[2])return
   if(Math.abs(e.clientX-a[0])>26&&Math.abs(e.clientX-a[0])>Math.abs(e.clientY-a[1])){until.current=performance.now()+220;step(e.clientX<a[0]?1:-1)}},
  onPointerCancel(){start.current=null},
  onClickCapture(e){if(e.detail&&performance.now()<until.current){e.preventDefault();e.stopPropagation()}}
 }
}
export function useVisibility(node){
 const [near,arm]=useState(false),[active,show]=useState(false)
 useEffect(()=>{
  if(!("IntersectionObserver" in window)){arm(true);show(true);return}
  let inView=false
  const update=()=>show(inView&&!document.hidden)
  const io=new IntersectionObserver(([e])=>{if(e.isIntersecting){arm(true);io.disconnect()}},{rootMargin:'380px 0px'})
  const threshold=node.dataset.lab==='shorts'?.51:.15
  const visible=new IntersectionObserver(([e])=>{
   const viewing=Math.min(e.boundingClientRect.height,e.rootBounds?.height||innerHeight)
   inView=e.isIntersecting&&e.intersectionRect.height>=threshold*viewing
   update()
  },{threshold:[0,.15,.3,.4,.51,.7,1]})
  io.observe(node);visible.observe(node);document.addEventListener('visibilitychange',update)
  return ()=>{io.disconnect();visible.disconnect();document.removeEventListener('visibilitychange',update)}
 },[node])
 return {near,active}
}
export const goTo=id=>document.getElementById('lu-'+id)?.scrollIntoView({block:'center',behavior:still.matches?'instant':'smooth'})
