import {sharpChevron} from '../../js/interface-icons.mjs'
import {isEnglish} from '../../js/lang.mjs'
import {addresses,saveDraft,forgetDraft} from '../../js/enquiry.mjs'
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
// Keep each print on its own transform layer so that pointer input, the
// idle motion and the selection pulse can all run without moving the label.
function followInk(card,reduced){
 const art=card.querySelector('.lead-art')
 let frame=0,x=0,y=0
 function paint(){
  frame=0
  const box=card.getBoundingClientRect()
  if(!box.width||!box.height)return
  const u=Math.max(-1,Math.min(1,2*(x-box.left)/box.width-1))
  const v=Math.max(-1,Math.min(1,2*(y-box.top)/box.height-1))
  art.style.setProperty('--shift-x',u*9+'%')
  art.style.setProperty('--shift-y',v*8+'%')
  art.style.setProperty('--tilt',(u*12-v*5)+'deg')
  art.style.setProperty('--light-x',(50+u*41)+'%')
  art.style.setProperty('--light-y',(50+v*42)+'%')
  art.classList.add('tracking')
 }
 function move(e){
  if(reduced.matches||e.isPrimary===false)return
  x=e.clientX;y=e.clientY
  if(!frame)frame=requestAnimationFrame(paint)
 }
 function rest(){
  cancelAnimationFrame(frame);frame=0
  art.classList.remove('tracking')
 }
 for(const name of ['pointermove','pointerdown'])card.addEventListener(name,move,{passive:true})
 for(const name of ['pointerleave','pointercancel','focusout'])card.addEventListener(name,rest)
 card.addEventListener('pointerup',e=>{if(e.pointerType!=='mouse')rest()})
 card.addEventListener('focusin',e=>{
  if(!e.target.matches(':focus-visible'))return
  const row=e.target.getBoundingClientRect()
  move({clientX:row.left+row.width*.67,clientY:row.top+row.height/2})
 })
 reduced.addEventListener('change',rest)
}
// Keep the native mailto link for clients without a dialog. Never send or
// prefetch the draft. The user chooses where to open it and confirms there.
function mailOptions(mail,addr){
 const dialog=el('dialog','lead-compose')
 if(typeof dialog.showModal!=='function')return
 dialog.id='lead-compose'
 const panel=el('div','compose-panel')
 const heading=el('h3','',t('Dove apriamo la bozza?','Where should we open your draft?'))
 heading.id='compose-title'
 dialog.setAttribute('aria-labelledby',heading.id)
 const to=el('p','mm-selectable',addr)
 const native=el('a','compose-app',t('App di posta','Email app'))
 const gmail=el('a','','Gmail')
 const outlook=el('a','','Outlook.com')
 const note=el('p','compose-note',t('Controlla la bozza e premi Invia nella tua app.','Review the draft and press Send in your app.'))
 note.id='compose-note'
 dialog.setAttribute('aria-describedby',note.id)
 for(const a of [native,gmail,outlook]){
  a.insertAdjacentHTML('beforeend',sharpChevron('right','lead-arrow'))
  if(a!==native){a.target='_blank';a.rel='noopener noreferrer'}
 }
 const close=el('button','mm-dismiss','×')
 close.setAttribute('aria-label',t('Chiudi','Close'))
 close.onclick=()=>dialog.close()
 panel.append(heading,to,native,gmail,outlook,note)
 dialog.append(panel,close)
 document.body.append(dialog)
 dialog.onclick=e=>{if(e.target===dialog)dialog.close()}
 dialog.onclose=()=>{
  for(const a of [native,gmail,outlook])a.removeAttribute('href')
  mail.focus({preventScroll:true})
 }
 mail.setAttribute('aria-haspopup','dialog')
 mail.setAttribute('aria-controls',dialog.id)
 mail.addEventListener('click',event=>{
  if(!mail.hasAttribute('href')||event.defaultPrevented||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return
  const fields=new URL(mail.href).searchParams
  const query='to='+encodeURIComponent(addr)+'&subject='+encodeURIComponent(fields.get('subject'))+'&body='+encodeURIComponent(fields.get('body'))
  native.href=mail.href
  gmail.href='https://mail.google.com/mail/?view=cm&fs=1&'+query.replace('&subject=','&su=')
  outlook.href='https://outlook.live.com/mail/0/deeplink/compose?'+query
  dialog.showModal()
  event.preventDefault()
 })
}
export function mountBrief(list){
 const cards=Array.from(list.querySelectorAll('article'))
 const section=list.closest('section'),ready=document.querySelector('#contact-link')
 const draft=el('div','lead-draft'),text=el('textarea','lead-text')
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const pad=el('div','lead-pad')
 text.setAttribute('aria-label',t('Bozza del progetto','Project draft'));text.id='lead-message';text.dataset.noKeyCue='';text.rows=3;text.maxLength=1200;text.placeholder=t('Raccontaci la tua idea…','Tell us about your idea…')
 const addr=section.dataset.mail.trim(),digits=section.dataset.wa.replace(/\D/g,'')
 const phone='+'+digits.replace(/^(39)(\d{3})(\d{3})(\d{4})$/,'$1 $2 $3 $4')
 const links=el('div','lead-links'),wa=el('a','lead-whatsapp'),mail=el('a','lead-mail')
 const reset=el('button','lead-reset')
 const status=el('div','lead-status');status.setAttribute('aria-live','polite')
 const copy=el('button','lead-copy')
 const notice=el('span','lead-notice')
 notice.setAttribute('role','status')
 const svg=path=>'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.45" aria-hidden="true"><path d="'+path+'"/></svg>'
 reset.setAttribute('aria-label',reset.title=t('Azzera risposte e bozza','Reset answers and draft'))
 reset.innerHTML=svg('M4 4v6h6M4 10a8.6 8.6 0 1 1 1.8 8')
 copy.setAttribute('aria-label',copy.title=t('Copia il messaggio','Copy message'))
 copy.innerHTML=svg('M8.5 8.5h12v12h-12zM15.5 5.5V3H3v12.5h2.5')+svg('m4 12 5 5L20 6')
 wa.target='_blank';wa.rel='noopener noreferrer'
 for(const [a,title,detail] of [[mail,t('Invia email','Send email'),addr],[wa,'WhatsApp',phone]]){
   const label=el('span','lead-address')
   label.append(el('strong','',title),el('small','',detail))
   a.append(label);a.insertAdjacentHTML('beforeend',sharpChevron('right','lead-arrow'))
 }
 mail.target='_self'
 mailOptions(mail,addr)
 const head=el('div','lead-head')
 head.append(copy,reset)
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
 cards.forEach(card=>followInk(card,reduced))
 const controls=cards.map((a,i)=>steps[i].map((s,j)=>{
   const b=el('button','');b.append(el('span','',s));b.insertAdjacentHTML('beforeend',sharpChevron('right','lead-chevron'));a.querySelector('.lead-options').append(b)
   b.onclick=e=>{
    clearTimeout(revealTimer)
    const was=picks[i]
    if(was===j)picks.fill(-1,i)
    else picks[i]=j
    update()
    if(picks[i]!==-1&&!reduced.matches){
     const glow=a.querySelector('.lead-ink')
     glow.animate([{scale:'1'},{scale:'1.135',offset:.38},{scale:'1'}],{duration:790,easing:'ease-in-out'})
    }
    if(was===-1&&e.detail)revealNext(i)
   }
   return b
 }))
 const token=Date.now().toString(36)+'-'+Math.random().toString(36).slice(2)
 let transfer=false
 function prepare(event){
  if(!transfer)return
  if(saveDraft(token,subject,text.value))return
  // Private mode / full storage: stay on the original ready-to-send draft.
  if(event.type==='click'){
   event.preventDefault()
   notice.textContent=t('Scegli email o WhatsApp qui sotto per usare la bozza.','Choose email or WhatsApp below to use your draft.')
   draft.scrollIntoView({block:'center',behavior:'instant'})
   mail.focus({preventScroll:true})
  }
 }
 for(const type of ['click','auxclick'])ready.addEventListener(type,prepare)
 function sync(){
  revision++
  restoreCopy()
  const body=text.value,hasBody=!!body.trim(),goal=steps[0][picks[0]],url=new URL(contactUrl(example))
  transfer=!!(hasBody&&(picks.some(x=>x!==-1)||custom||example||bag))
  if(transfer)url.searchParams.set('draft',token)
  else forgetDraft(token)
  ready.href=url.href
  fit()
  copy.disabled=!hasBody
  for(const link of [wa,mail])link.setAttribute('aria-disabled',String(!hasBody))
  if(!hasBody){for(const link of [wa,mail])link.removeAttribute('href');return}
  subject=(goal||'LevelUp')+' · Memento'
  const targets=addresses({email:addr,phone:digits,subject,body})
  wa.href=targets.whatsapp
  mail.href=targets.email
 }
 function update(){
  const at=picks.indexOf(-1),values=picks.map((v,i)=>steps[i][v])
  cards.forEach((card,i)=>{
   const locked=at!==-1&&i>at
   card.classList.toggle('locked',locked)
   card.querySelector('.lead-options').setAttribute('aria-disabled',String(locked))
   card.classList.toggle('done',picks[i]>=0)
   card.classList.toggle('next',i===at);card.setAttribute('aria-current',i===at?'step':'false')
   controls[i].forEach((b,j)=>{
    b.disabled=locked
    b.setAttribute('aria-pressed',String(j===picks[i]))
   })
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
  const body=[t('Ciao Memento,\nvorrei parlarvi di un progetto.','Hello Memento,\nI’d like to discuss a project with you.'),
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
 reset.onclick=()=>{
  clearTimeout(revealTimer)
  picks=[-1,-1,-1];example=null;bag='';custom=false;previous=''
  update()
  text.scrollTop=0
  notice.textContent=t('Bozza ripristinata','Draft reset')
  revert=setTimeout(restoreCopy,1800)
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
