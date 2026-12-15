import {paths,steps,say as t} from './routes.js'
import {mountReveal} from './reveal.js'
import {mountSample} from './sample.js'

const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)]
const still=matchMedia('(prefers-reduced-motion: reduce)')
const byId=id=>paths.find(p=>p.id===id)
const two=n=>String(n).padStart(2,'0')
function scrollToPart(node,instant=false){
 const rect=node.getBoundingClientRect()
 const height=innerHeight
 const top=node.id==='obiettivo'?0:scrollY+rect.top-Math.max(0,Math.min(height*.18,(height-rect.height)/2))
 const far=Math.abs(top-scrollY)>innerHeight*1.6
 scrollTo({top:Math.max(0,top),behavior:instant||still.matches||far?'instant':'smooth'})
}
function fade(node,from=15){
 if(!still.matches&&node.animate)node.animate([{opacity:.18,transform:'translateY('+from+'px)'},{opacity:1,transform:'translateY(0)'}],{duration:480,easing:'cubic-bezier(.16,.87,.23,1)'})
}
export function mountJourney(brief,player){
 const stage=$('#prova'),head=$('.ex-studio-head'),track=$('.ex-sequence'),sample=$('.ex-sample')
 const index=$('#ex-index'),toggle=$('.ex-menu'),intro=$('#obiettivo'),start=$('#ex-try')
 const controls=$('.ex-controls'),previous=$('.ex-back'),next=$('.ex-next'),current=$('#ex-current')
 const purpose=$('#ex-purpose'),goalBar=$('.ex-goals'),sampleOpen=mountSample(sample,brief)
 const tabs=all('.ex-goals a'),allLabs=all('#prova .lu-section')
 let reveal
 try{reveal=mountReveal()}catch(error){console.warn('Hero',error)}
 let path,part,profile='auren'
 const sequence=()=>path.stages.filter(k=>k!=='packaging'||profile==='auren')
 const close=()=>{if(index.open)index.close()}
 const toHash=(value,replace=false)=>{
   const hash='#'+path.id+(value==='obiettivo'?'':'/'+value)
   if(hash!==location.hash)try{history[replace?'replaceState':'pushState'](null,'',hash)}catch{}
 }
 function jump(where,write=true,instant=false){
   close()
   if(where==='piano')brief?.collapse()
   const isLab=path.stages.includes(where)
   const target=isLab?stage:document.getElementById(where)
   if(!target)return
   if(write)toHash(where)
   const focus=isLab?current:where==='piano'?$('#plan-title'):where==='obiettivo'?tabs[paths.indexOf(path)]:target.querySelector('h2')
   if(focus){if(!focus.matches('a,button'))focus.tabIndex=-1;focus.focus({preventScroll:true})}
   scrollToPart(target,instant)
 }
 function rail(){
   const list=sequence(),n=list.indexOf(part)
   if(track.dataset.parts!==list.join('.')){
    track.dataset.parts=list.join('.')
    track.replaceChildren(...list.map((key,i)=>{
      const b=document.createElement('button')
      b.type='button';b.dataset.step=key
      const mark=document.createElement('i');mark.textContent=two(i+1)
      b.append(mark,steps[key][0])
      b.addEventListener('click',()=>visit(key))
      return b
    }))
   }
   for(const b of track.children){
    if(b.dataset.step===part)b.setAttribute('aria-current','step')
    else b.removeAttribute('aria-current')
   }
   previous.querySelector('span').textContent=n===0?t('Obiettivi','Goals'):t('Indietro','Back')
   previous.setAttribute('aria-label',n===0?t('Torna agli obiettivi','Back to goals'):t('Passaggio precedente','Previous step'))
   next.querySelector('span').textContent=n===list.length-1?t('Il mio piano','My plan'):steps[list[n+1]][0]
   next.classList.toggle('last',n===list.length-1)
   $('.ex-controls .ex-link').hidden=n===list.length-1
 }
 function show(partId,animate=false){
   // The folding carton belongs to Auren. History and the index can open it
   // directly, even when the previous studio selection was a different model.
   if(partId==='packaging'&&profile!=='auren'){
    profile='auren'
    stage.querySelector('#lu-modello .lu-model-select')?.click()
   }
   part=partId
   const usingMock=['pagina','tavolo'].includes(part)
   for(const section of allLabs)section.hidden=section.id!=='lu-'+part
   sample.hidden=!usingMock
   if(usingMock)sampleOpen(part==='tavolo')
   const info=steps[part]
   current.textContent=info[1]
   $('.ex-caption p').textContent=info[2]
   stage.dataset.part=part
   rail()
   if(animate){fade($('.ex-caption'),7);fade(usingMock?sample:document.getElementById('lu-'+part))}
 }
 function visit(id,write=true){
   if(!path.stages.includes(id))return
   if(id!==part)show(id,true)
   jump(id,write)
 }
 function choose(p,step){
   if(!p)return
   const changed=p!==path
   path=p
   if(changed){
    for(const a of tabs){
     if(a.dataset.path===p.id)a.setAttribute('aria-current','true')
     else a.removeAttribute('aria-current')
    }
    const idx=paths.indexOf(p)
    goalBar.style.setProperty('--pos',idx)
    intro.dataset.goal=p.id
    $('#outcome span').textContent=p.title[0];$('#outcome em').textContent=p.title[1]
    $('.ex-copy p').textContent=p.pitch
    start.querySelector('span').textContent=p.cta
    start.href='#'+p.id+'/'+p.stages[0]
    if(part)fade($('.ex-copy'),10)
    reveal?.(p.art)
    brief?.change(p)
    player?.(p.site)
    $('#announcement').textContent=p.goal+'. '+p.pitch
   }
   show(step&&p.stages.includes(step)?step:p.stages[0])
 }
 function receive(){
   const [key,dest]=location.hash.slice(1).split('/')
   const route=byId(key)
   const legacy=key.startsWith('lu-')?key.slice(3):key
   const alt=paths.find(p=>p.stages.includes(legacy))
   const p=route||alt||paths[0],step=route?dest:alt?legacy:null
   const known=p.stages.includes(step)
   choose(p,known?step:null)
   const where=known?step:route?(dest||'obiettivo'):key
   if(where)requestAnimationFrame(()=>jump(where,false,true))
   else if(part&&scrollY>0&&performance.getEntriesByType('navigation')[0]?.type!=='reload')scrollTo({top:0,behavior:'instant'})
 }
 stage.classList.add('ex-walk')
 head.hidden=false;controls.hidden=false;toggle.hidden=false
 toggle.addEventListener('click',()=>{index.showModal();$('.ex-drawer').scrollTop=0;fade($('.ex-drawer'),-12)})
 index.addEventListener('click',e=>{if(e.target===index||e.target.closest('.ex-x'))close()})
 for(const a of all('[data-path]'))a.addEventListener('click',e=>{
   if(e.metaKey||e.ctrlKey||e.altKey||e.shiftKey)return
   e.preventDefault()
   const was=index.open
   choose(byId(a.dataset.path))
   if(was)jump('obiettivo')
   else toHash('obiettivo')
 })
 for(const b of all('[data-way]'))b.addEventListener('click',()=>{choose(byId(b.dataset.way));visit(b.dataset.part)})
 for(const a of all('[data-jump]'))a.addEventListener('click',e=>{
  if(e.metaKey||e.ctrlKey||e.altKey||e.shiftKey)return
  e.preventDefault();jump(a.dataset.jump)
 })
 goalBar.addEventListener('keydown',e=>{
   const n=tabs.indexOf(e.target),i={ArrowLeft:(n+3)%4,ArrowRight:(n+1)%4,Home:0,End:3}[e.key]
   if(i!==undefined){e.preventDefault();tabs[i].focus({preventScroll:true});tabs[i].click()}
 })
 purpose.addEventListener('change',()=>{
   const before=$('#piano').getBoundingClientRect().top
   choose(byId(purpose.value));toHash('piano',true)
   const delta=$('#piano').getBoundingClientRect().top-before
   if(delta)scrollBy({top:delta,behavior:'instant'})
 })
 start.addEventListener('click',e=>{e.preventDefault();visit(path.stages[0])})
 previous.addEventListener('click',()=>{
   const list=sequence(),n=list.indexOf(part);if(n>0)visit(list[n-1]);else jump('obiettivo')
 })
 next.addEventListener('click',()=>{
   const list=sequence(),n=list.indexOf(part);if(n<list.length-1)visit(list[n+1]);else jump('piano')
 })
 document.addEventListener('levelup:stage',e=>{
   if(path.stages.includes(e.detail)){e.preventDefault();visit(e.detail)}
 })
 document.addEventListener('levelup:brief',e=>{
   e.preventDefault();brief?.bag(e.detail);jump('piano')
 })
 document.addEventListener('levelup:product',e=>{
   profile=e.detail.profile
   if(!path)return
   if(part==='packaging'&&profile!=='auren')show('modello')
   else rail()
 })
 window.addEventListener('hashchange',receive)
 receive()
}
