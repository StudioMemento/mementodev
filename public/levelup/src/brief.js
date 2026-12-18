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
export function mountBrief(list){
 const cards=Array.from(list.querySelectorAll('article'))
 const section=list.closest('section'),ready=document.querySelector('#contact-link')
 const draft=el('div','lead-draft'),text=el('textarea','lead-text')
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const pad=el('div','lead-pad')
 text.setAttribute('aria-label',t('Bozza del progetto','Project draft'));text.id='lead-message';text.rows=3;text.maxLength=1200;text.placeholder=t('Raccontaci la tua idea…','Tell us about your idea…')
 const addr=section.dataset.mail.trim(),digits=section.dataset.wa.replace(/\D/g,'')
 const phone='+'+digits.replace(/^(39)(\d{3})(\d{3})(\d{4})$/,'$1 $2 $3 $4')
 const links=el('div','lead-links'),wa=el('a','lead-whatsapp'),mail=el('a','lead-mail')
 const paste=el('button','lead-paste')
 const status=el('div','lead-status');status.setAttribute('aria-live','polite')
 const copy=el('button','lead-copy')
 const notice=el('span','lead-notice')
 notice.setAttribute('role','status')
 const svg=path=>'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.45" aria-hidden="true"><path d="'+path+'"/></svg>'
 paste.setAttribute('aria-label',paste.title=t('Incolla dagli appunti','Paste from clipboard'))
 paste.innerHTML=svg('M8 5H5v16h14V5h-3M9 3h6v4H9zM9 12h6M9 16h4')
 copy.setAttribute('aria-label',copy.title=t('Copia il messaggio','Copy message'))
 copy.innerHTML=svg('M8.5 8.5h12v12h-12zM15.5 5.5V3H3v12.5h2.5')+svg('m4 12 5 5L20 6')
 wa.target='_blank';wa.rel='noopener noreferrer'
 for(const [a,title,detail] of [[mail,t('Invia email','Send email'),addr],[wa,'WhatsApp',phone]]){
   const label=el('span','lead-address')
   label.append(el('strong','',title),el('small','',detail))
   a.append(label);a.insertAdjacentHTML('beforeend',sharpChevron('right','lead-arrow'))
 }
 mail.target='_self'
 const head=el('div','lead-head')
 head.append(copy,paste)
 pad.append(text,notice);links.append(head,mail,wa)
 draft.append(pad,links);list.after(status,draft)
 if('IntersectionObserver' in window){
  const show=new IntersectionObserver(rows=>{for(const r of rows)r.target.classList.toggle('onstage',r.isIntersecting)})
  cards.forEach(card=>show.observe(card))
 }else cards.forEach(card=>card.classList.add('onstage'))
 let picks=[-1,-1,-1],example=null,bag='',previous='',custom=false,subject=''
 function fit(){
   if(draft.hidden)return
   text.style.height='auto'
   text.style.height=(text.scrollHeight+3)+'px'
 }
 let prevWidth=-1
 new ResizeObserver(([e])=>{if(e.contentRect.width!==prevWidth){prevWidth=e.contentRect.width;fit()}}).observe(text)
 document.fonts.ready.then(fit)
 let revert=0,revision=0
 const restoreCopy=()=>{clearTimeout(revert);notice.textContent='';delete copy.dataset.copied}
 copy.onclick=async()=>{
  const version=revision
  let copied=false
  try{await navigator.clipboard.writeText(text.value);copied=true}catch{
    const before=document.activeElement
    text.focus({preventScroll:true});text.select()
    try{copied=!!document.execCommand?.('copy')}catch{}
    if(copied)before?.focus({preventScroll:true})
  }
  if(version!==revision)return
  clearTimeout(revert)
  if(copied)copy.dataset.copied=''
  notice.textContent=copied?t('Messaggio copiato','Message copied'):t('Testo selezionato','Text selected')
  revert=setTimeout(restoreCopy,2000)
 }
 // Keep the selected row on screen. Reveal only the part of the next block
 // hidden under the fixed dock and never take over an ongoing touch scroll.
 let revealTimer
 function revealNext(i){
   const next=picks.findIndex((v,k)=>v<0&&k>i)
   if(next===-1&&picks.includes(-1))return
   const target=next===-1?draft:cards[next]
   const origin=scrollY
   revealTimer=setTimeout(()=>{
     if(Math.abs(origin-scrollY)>4||document.hidden)return
     const rect=target.getBoundingClientRect()
     const room=innerHeight-(innerWidth<768?84:110)
     const delta=Math.min(rect.bottom-room,rect.top-62)
     if(delta>2)window.scrollBy({top:Math.ceil(delta),behavior:reduced.matches?'instant':'smooth'})
   },reduced.matches?0:245)
 }
 for(const name of ['pointerdown','wheel','keydown'])window.addEventListener(name,()=>clearTimeout(revealTimer),{passive:true})
 const controls=cards.map((a,i)=>steps[i].map((s,j)=>{
   const b=el('button','');b.append(el('span','',s));b.insertAdjacentHTML('beforeend',sharpChevron('right','lead-chevron'));a.querySelector('.lead-options').append(b)
   b.onclick=e=>{
    clearTimeout(revealTimer)
    const was=picks[i]
    picks[i]=was===j?-1:j;update()
    if(was===-1&&e.detail)revealNext(i)
   }
   return b
 }))
 function sync(){
  revision++
  restoreCopy()
  const body=text.value,hasBody=!!body.trim(),goal=steps[0][picks[0]],url=new URL(contactUrl(example))
  if(hasBody&&(picks.some(x=>x!==-1)||custom||example||bag))url.searchParams.set('idea',body)
  else url.searchParams.delete('idea')
  ready.href=url.href
  fit()
  copy.disabled=!hasBody
  for(const link of [wa,mail])link.setAttribute('aria-disabled',String(!hasBody))
  if(!hasBody){for(const link of [wa,mail])link.removeAttribute('href');return}
  subject=(goal||'LevelUp')+' · Memento'
  const enc=encodeURIComponent,txt=enc(body.replace(/\r?\n/g,'\r\n'))
  wa.href='https://wa.me/'+digits+'?text='+enc(body)
  mail.href='mailto:'+addr+'?subject='+enc(subject)+'&body='+txt
 }
 function update(){
  const at=picks.indexOf(-1),values=picks.map((v,i)=>steps[i][v])
  cards.forEach((card,i)=>{
   card.classList.toggle('done',picks[i]>=0)
   card.classList.toggle('next',i===at);card.setAttribute('aria-current',i===at?'step':'false')
   controls[i].forEach((b,j)=>b.setAttribute('aria-pressed',String(j===picks[i])))
  })
  draft.hidden=false
  status.replaceChildren()
  list.classList.toggle('complete',at===-1)
  function reference(label,clear){
   const ref=el('button','lead-ref',label+' ×')
   ref.setAttribute('aria-label',t('Rimuovi ','Remove ')+label)
   ref.onclick=()=>{clear();update()}
   status.append(ref)
  }
  if(example)reference(example.title,()=>{example=null})
  if(bag)reference(t('Shop di prova','Demo shop'),()=>{bag=''})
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
 // Read the clipboard exclusively after an explicit click. Preserve the
 // composed brief and insert at a user-selected range or append a new note.
 let hasCaret=false
 text.addEventListener('focus',()=>{hasCaret=true})
 paste.onclick=async()=>{
  const version=revision
  const start=hasCaret?text.selectionStart:text.value.length,end=hasCaret?text.selectionEnd:start
  const feedback=msg=>{
   restoreCopy();notice.textContent=msg;revert=setTimeout(restoreCopy,2800)
  }
  try{
   const incoming=(await navigator.clipboard.readText()).replace(/\r\n?/g,'\n')
   if(version!==revision)return
   if(!incoming){feedback(t('Appunti vuoti','Clipboard is empty'));return}
   const value=(!hasCaret&&start?'\n\n':'')+incoming
   if(text.value.length-(end-start)+value.length>text.maxLength){
    feedback(t('Testo troppo lungo per la bozza','Text is too long for the draft'));return
   }
   text.setRangeText(value,start,end,'end')
   hasCaret=true;custom=true;sync()
   text.scrollTop=text.scrollHeight
   feedback(t('Testo incollato','Text pasted'))
  }catch{
   if(version!==revision)return
   text.focus({preventScroll:true});text.setSelectionRange(start,end)
   feedback(t('Usa Incolla nel campo di testo','Use Paste in the text field'))
  }
 }
 document.addEventListener('levelup:brief',e=>{
  e.preventDefault();bag=e.detail
  if(picks[0]===-1)picks[0]=0
  update()
  const target=list.offsetHeight>innerHeight*.9?cards[0]:list.parentElement
  target.scrollIntoView({block:target===cards[0]?'start':'center',behavior:reduced.matches?'instant':'smooth'})
 })
 update()
 return item=>{example=item;update()}
}
