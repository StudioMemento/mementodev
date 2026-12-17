import {sharpChevron} from '../../js/interface-icons.mjs'
import {isEnglish} from '../../js/lang.mjs'
import {contactUrl} from './content.js'
const t=(a,b)=>isEnglish?b:a
const steps=[
 t(['Lanciare un prodotto','Ricevere richieste','Rinnovare il brand','Aumentare le prenotazioni'],['Launch a product','Get enquiries','Refresh my brand','Get more bookings']),
 t(['Appena possibile','Entro un mese','Entro tre mesi','Sto pianificando'],['As soon as possible','Within a month','Within three months','Still planning']),
 t(['Fino a 1.500 €','1.500 – 5.000 €','Oltre 5.000 €','Da definire'],['Up to €1,500','€1,500 – €5,000','Over €5,000','Undecided'])
]
const el=(tag,cls,label)=>{
 const n=document.createElement(tag);n.className=cls
 if(label)n.textContent=label
 if(tag==='button')n.type='button'
 return n
}
// A finite, seeded monochrome print. No per-frame shader or scroll listener.
function printWave(canvas,seed){
 const g=canvas?.getContext('2d')
 if(!g)return
 const w=canvas.width,h=canvas.height
 g.fillStyle='#fff'
 for(let y=0;y<h;y+=6){
  g.beginPath()
  for(let x=0;x<w;x+=6){
   const u=x/w,v=y/h
   const bend=.42*Math.sin(u*(4.4+seed*.12)+seed)+.23*Math.cos(v*5.2-seed)
   const a=.5+.5*Math.sin(13*(v+bend)+Math.sin(7*u+v*5)*1.5+seed)
   const r=(.43+2.13*a*a)*(.18+.82*u)
   g.moveTo(x+r,y);g.arc(x,y,r,0,Math.PI*2)
  }
  g.fill()
 }
}
export function mountBrief(list){
 const cards=Array.from(list.querySelectorAll('article'))
 const draw=()=>cards.forEach((card,i)=>printWave(card.querySelector('canvas'),[2.15,7.8,13.4][i]))
 if('IntersectionObserver' in window){
  const observer=new IntersectionObserver(rows=>{if(rows[0].isIntersecting){observer.disconnect();draw()}},{rootMargin:'320px'})
  observer.observe(list)
 }else draw()
 const section=list.closest('section'),ready=document.querySelector('#contact-link')
 const draft=el('div','lead-draft'),caption=el('label','',t('Il tuo messaggio','Your message')),text=el('textarea','lead-text')
 const intro=el('p','brief-guide',t('Scegli le risposte che vuoi. Puoi modificare il messaggio prima di inviarlo.','Choose any answers you like. You can edit the message before sending it.'))
 list.before(intro)
 caption.htmlFor=text.id='lead-message';text.rows=3;text.maxLength=1200;text.placeholder=t('Raccontaci la tua idea…','Tell us about your idea…')
 const links=el('div','lead-links'),wa=el('a','lead-whatsapp','WhatsApp'),mail=el('a','lead-mail',t('Invia email','Send email'))
 const reset=el('button','lead-reset')
 reset.setAttribute('aria-label',t('Azzera le scelte','Reset choices'))
 reset.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M3 11a9 9 0 1 1 2.6 7.8M3 4v7h7"/></svg>'
 const status=el('div','lead-status');status.setAttribute('aria-live','polite')
 const ref=el('button','lead-ref'),fallback=el('div','lead-fallback')
 const copy=el('button','',t('Copia messaggio','Copy message')),file=el('button','',t('Salva bozza .eml','Save draft .eml'))
 const addr=section.dataset.mail.trim()
 const gmail=el('a','','Gmail'),outlook=el('a','','Outlook')
 for(const link of [wa,gmail,outlook]){link.target='_blank';link.rel='noopener noreferrer'}
 for(const link of [mail,wa])link.insertAdjacentHTML('beforeend',sharpChevron('diagonal','lead-arrow'))
 fallback.hidden=true;fallback.append(el('span','',addr),gmail,outlook,copy,file)
 fallback.setAttribute('aria-live','polite')
 mail.target='_self'
 mail.addEventListener('click',e=>{
   // Preserve the native link and the initiating gesture, including on iOS.
   e.stopPropagation()
   if(mail.hasAttribute('href'))fallback.hidden=false
 })
 links.append(mail,wa);draft.append(caption,text,links,fallback);list.after(status,draft)
 let picks=[-1,-1,-1],example=null,bag='',previous='',custom=false,subject=''
 function fit(){
   if(draft.hidden)return
   text.style.height='auto'
   text.style.height=(text.scrollHeight+3)+'px'
 }
 let prevWidth=-1
 new ResizeObserver(([e])=>{if(e.contentRect.width!==prevWidth){prevWidth=e.contentRect.width;fit()}}).observe(text)
 document.fonts.ready.then(fit)
 file.onclick=()=>{
  const mime=s=>btoa(Array.from(new TextEncoder().encode(s),ch=>String.fromCharCode(ch)).join(''))
  const raw=['X-Unsent: 1','To: '+addr,'Subject: =?UTF-8?B?'+mime(subject)+'?=','MIME-Version: 1.0','Content-Type: text/plain; charset=UTF-8','Content-Transfer-Encoding: base64','',mime(text.value.replace(/\r?\n/g,'\r\n')).match(/.{1,76}/g)?.join('\r\n')||'',''].join('\r\n')
  const a=el('a','');a.href=URL.createObjectURL(new Blob([raw],{type:'message/rfc822'}));a.download='Memento.eml';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
 }
 copy.onclick=async()=>{
  try{await navigator.clipboard.writeText(text.value)}catch{
   text.focus({preventScroll:true});text.select()
   if(!document.execCommand('copy'))return
  }
  copy.textContent=t('Copiato','Copied');setTimeout(()=>copy.textContent=t('Copia messaggio','Copy message'),2000)
 }
 const controls=cards.map((a,i)=>steps[i].map((s,j)=>{
   const b=el('button','');b.append(el('span','',s));b.insertAdjacentHTML('beforeend',sharpChevron('right','lead-chevron'));a.querySelector('.lead-options').append(b)
   b.onclick=e=>{
    const was=picks[i]
    picks[i]=was===j?-1:j;update()
    if(was!==-1||!e.detail)return
    const next=picks.findIndex((v,k)=>v<0&&k>i)
    if(next===-1&&picks.includes(-1))return
    const target=next===-1?draft:cards[next]
    const rect=target.getBoundingClientRect()
    if(rect.top>innerHeight*.65||next===-1&&rect.bottom>innerHeight-65)
     target.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
   }
   return b
 }))
 function sync(){
  const body=text.value.trim(),goal=steps[0][picks[0]],url=new URL(contactUrl(example))
  if(body&&(picks.some(x=>x!==-1)||custom||example||bag))url.searchParams.set('idea',body)
  else url.searchParams.delete('idea')
  ready.href=url.href
  fit()
  if(!body){for(const link of [wa,mail,gmail,outlook])link.removeAttribute('href');fallback.hidden=true;return}
  subject=(goal||'LevelUp')+' · Memento'
  const enc=encodeURIComponent,txt=enc(body.replace(/\r?\n/g,'\r\n'))
  wa.href='https://wa.me/'+section.dataset.wa.replace(/\D/g,'')+'?text='+enc(body)
  mail.href='mailto:'+addr+'?subject='+enc(subject)+'&body='+txt
  gmail.href='https://mail.google.com/mail/?view=cm&fs=1&to='+enc(addr)+'&su='+enc(subject)+'&body='+txt
  outlook.href='https://outlook.live.com/mail/0/deeplink/compose?to='+enc(addr)+'&subject='+enc(subject)+'&body='+txt
 }
 function update(){
  const at=picks.indexOf(-1),values=picks.map((v,i)=>steps[i][v])
  cards.forEach((card,i)=>{
   card.classList.toggle('done',picks[i]>=0)
   card.classList.toggle('next',i===at);card.setAttribute('aria-current',i===at?'step':'false')
   controls[i].forEach((b,j)=>b.setAttribute('aria-pressed',String(j===picks[i])))
  })
  const total=picks.filter(i=>i>=0).length
  draft.hidden=false
  status.replaceChildren()
  fallback.hidden=true
  list.classList.toggle('complete',at===-1)
  if(example||bag){ref.textContent=(bag?t('Shop di prova','Demo shop'):example.title)+' ×';status.append(ref)}
  if(total||example||bag)draft.insertBefore(reset,text)
  else reset.remove()
  const line=t(['Obiettivo','Partenza','Budget indicativo'],['Goal','Start','Approximate budget'])
  const body=[t('Ciao Memento, vorrei parlarvi di un progetto.','Hello Memento, I’d like to discuss a project with you.'),
   values.map((v,i)=>v&&line[i]+' · '+v).filter(Boolean).join('\n'),
   example&&t('Mi è piaciuta l’esperienza ','I liked the ')+example.title+t('.',' experience.'),
   bag&&t('Mi interessa uno shop come quello provato con ','I’m interested in a store like the one I tried with ')+bag+'.',
   t('Quando possiamo sentirci?','Could we discuss a proposal and timeline?')].filter(Boolean).join('\n\n')
  if(!custom||text.value===previous)text.value=body
  else{
   // Merge only the generated lines. Private notes and edited wording survive
   // option changes, deselections, and clearing the choices.
   const rows=text.value.split('\n'),incoming=body.split('\n'),was=previous.split('\n')
   const keys=[...line.map(label=>label+' · '),t('Mi è piaciuta l’esperienza ','I liked the '),t('Mi interessa uno shop ','I’m interested in a store ')]
   for(const key of keys){
    const old=was.find(r=>r.startsWith(key)),next=incoming.find(r=>r.startsWith(key))
    const pos=old?rows.indexOf(old):-1
    if(pos>=0){if(next)rows[pos]=next;else rows.splice(pos,1)}
    else if(next&&!old&&!rows.includes(next)){
     const end=rows.findIndex(r=>r===incoming.at(-1))
     const at=end<0?rows.length:end
     rows.splice(at,0,next)
    }
   }
   text.value=rows.join('\n').replace(/\n{3,}/g,'\n\n').trim()
  }
  previous=body;sync()
 }
 text.addEventListener('input',()=>{custom=true;sync()})
 reset.onclick=()=>{picks.fill(-1);example=null;bag='';update();text.focus({preventScroll:true})}
 ref.onclick=()=>{if(bag)bag='';else example=null;update()}
 document.addEventListener('levelup:brief',e=>{
  e.preventDefault();bag=e.detail
  if(picks[0]===-1)picks[0]=0
  update();section.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
 })
 update()
 return item=>{example=item;update()}
}
