import { t } from '../js/lang.mjs';
import { mountChapterTitles } from '../js/chapter-titles.mjs';
import { fitInk, fitOnResize } from '../js/fit-ink.mjs';

// Keep the enquiry associated with the experience or service that led here.
const params = new URLSearchParams(location.search);
const contact = document.getElementById('mm-email-studio');
const idea = (params.get('idea') || '').trim().slice(0, 2000);
const service = params.get('servizio');
if (service) contact.href += '?subject=' + encodeURIComponent(t('Informazioni') + ' · ' + service.slice(0,100));
else if (params.get('from') === 'levelup' && idea) contact.href += '?body=' + encodeURIComponent(idea);

for (const panel of document.querySelectorAll('.faq-panel')) {
  const questions = panel.querySelectorAll('.faq-item');
  const photos = new Map(Array.from(panel.querySelectorAll('.faq-photo'), image => [image.dataset.question,image]));
  for (const question of questions) {
    question.querySelector('summary').addEventListener('click', event => {
      if (question.open) event.preventDefault();
    });
    question.addEventListener('toggle', () => {
      if (!question.open) return;
      for (const other of questions) if (other !== question && other.open) other.open = false;
      const next = photos.get(question.id.slice(4));
      const reveal = () => {
        if (!question.open) return;
        for (const image of photos.values()) image.classList.toggle('is-active',image === next);
      };
      if (next.complete && next.naturalWidth) reveal();
      else next.addEventListener('load',reveal,{once:true});
    });
  }
  
}

mountChapterTitles();
fitOnResize(document.querySelectorAll('.hero-title,.explore-words'), (parent, width) => {
  for (const line of parent.querySelectorAll('.hero-line,.explore-line')) fitInk(line,width);
});

// Keep one type size on all four lines; distribute only the missing width
// between characters, using the loaded font and its real optical sizing.
fitOnResize(document.querySelectorAll('.location-details'), details => {
  const lines = [...details.querySelectorAll('.location-fact > *')];
  const range = document.createRange();
  for (const line of lines) line.style.removeProperty('--fact-tracking');
  const widths = lines.map(line => {
    range.selectNodeContents(line);
    return range.getBoundingClientRect().width;
  });
  const target = Math.min(details.firstElementChild.clientWidth, Math.max(...widths));
  lines.forEach((line, index) => {
    const gaps = Math.max(1, [...line.textContent].length - 1);
    line.style.setProperty('--fact-tracking', ((target - widths[index]) / gaps).toFixed(3) + 'px');
  });
});

// The studio link and the zoom player have independent hit areas.
const tour=document.querySelector('.location-tour')
if(tour){
 const card=tour.querySelector('.atlas-window'),scenes=[...card.querySelectorAll('.location-scene')]
 const range=tour.querySelector('input'),track=range.parentNode,marks=[...track.querySelectorAll('b')]
 const caption=tour.querySelector('.atlas-title'),live=tour.querySelector('.location-status')
 const reduced=matchMedia('(prefers-reduced-motion: reduce)'),en=document.documentElement.lang==='en'
 // Attribution stays visible for the first five seconds of actual viewing.
 const info=tour.querySelector('.atlas-info'),key=info.querySelector('button'),credits=info.querySelector('.atlas-sources')
 key.hidden=false
 let timer,attribution,manual=false,inView=false
 function expand(open){
  clearTimeout(timer)
  credits.hidden=!open
  key.setAttribute('aria-expanded',String(open))
 }
 function toggleCredits(open){
  manual=true;attribution?.disconnect();expand(open)
 }
 function count(){
  clearTimeout(timer)
  if(manual||document.hidden||!inView||!scenes[0].querySelector('img').naturalWidth)return
  timer=setTimeout(()=>{
   if(!info.contains(document.activeElement)&&!info.matches(':hover'))toggleCredits(false)
  },5300)
 }
 if('IntersectionObserver' in window){
  attribution=new IntersectionObserver(([entry])=>{inView=entry.isIntersecting;count()},{threshold:.22})
  attribution.observe(info)
  scenes[0].querySelector('img').addEventListener('load',count,{once:true})
  document.addEventListener('visibilitychange',count)
 }
 key.addEventListener('click',()=>toggleCredits(credits.hidden))
 info.addEventListener('pointerleave',count)
 document.addEventListener('pointerdown',e=>{if(manual&&!credits.hidden&&!info.contains(e.target))expand(false)},{passive:true})
 document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&!credits.hidden&&(manual||info.contains(document.activeElement))){
   const focus=info.contains(document.activeElement)
   toggleCredits(false);if(focus)key.focus({preventScroll:true})
  }
 })
 const last=scenes.length-1
 let shown=0,target=0,ticket=0,move,suppressUntil=0,hand
 function status(i){
  const title=scenes[i].dataset.title
  range.value=i;range.setAttribute('aria-valuetext',title)
  marks.forEach((m,j)=>m.classList.toggle('lit',j===i))
 }
 function load(i){
  const img=scenes[i]?.querySelector('img')
  if(img&&!img.hasAttribute('src'))img.src=img.dataset.src
  return img
 }
 async function go(index){
  const id=++ticket
  target=Math.max(0,Math.min(last,index))
  const img=load(target)
  status(target)
  card.setAttribute('aria-busy','true')
  try{await img.decode()}catch{
   if(ticket!==id)return
   if(!img.naturalWidth){
    if(img.dataset.src)img.removeAttribute('src')
    card.removeAttribute('aria-busy');target=shown;status(shown)
    live.textContent=en?'Map unavailable. Try again.':'Mappa non disponibile. Riprova.'
    return
   }
  }
  if(id!==ticket)return
  card.removeAttribute('aria-busy')
  caption.textContent=live.textContent=scenes[target].dataset.title
  if(shown!==target){
   const old=scenes[shown],current=scenes[target],farther=target>shown
   move?.cancel()
   old.classList.remove('is-current');old.setAttribute('aria-hidden','true')
   current.classList.add('is-current');current.setAttribute('aria-hidden','false')
   if(!reduced.matches&&current.animate){
    move=current.querySelector('.atlas').animate([{transform:farther?'scale(1.46)':'scale(.9)'},{transform:'scale(1)'}],
    {duration:890,easing:'cubic-bezier(.15,.73,.22,1)'})
   }
   shown=target
   if(!navigator.connection?.saveData)load(shown+1)
  }
 }
 status(0);tour.querySelector('.atlas-deck').hidden=false
 range.addEventListener('input',()=>go(range.valueAsNumber))
 card.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey||e.shiftKey)return
  const to={ArrowLeft:target-1,ArrowRight:target+1,Home:0,End:last}[e.key]
  if(to!==undefined){e.preventDefault();go(to)}
 })
 card.addEventListener('dragstart',e=>e.preventDefault())
 card.addEventListener('pointerdown',e=>{
  if(!e.isPrimary||e.button)return
  hand={x:e.clientX,y:e.clientY,id:e.pointerId}
  suppressUntil=0;card.setPointerCapture(e.pointerId)
 })
 card.addEventListener('pointerup',e=>{
  if(e.pointerId!==hand?.id)return
  const x=e.clientX-hand.x,y=e.clientY-hand.y;hand=null
  if(Math.max(Math.abs(x),Math.abs(y))>8)suppressUntil=performance.now()+430
  if(Math.abs(x)>Math.max(28,Math.abs(y)*1.25))go(target+(x<0?1:-1))
 })
 card.addEventListener('click',e=>{if(e.detail&&performance.now()<suppressUntil)e.preventDefault()})
 for(const name of ['pointercancel','lostpointercapture'])card.addEventListener(name,()=>hand=null)
 if('IntersectionObserver' in window&&!navigator.connection?.saveData){
  const observer=new IntersectionObserver(([e])=>{
   if(e.isIntersecting){load(shown+1);observer.disconnect()}
  })
  observer.observe(card)
 }
}
