import {sharpChevron} from './interface-icons.mjs'
import {isEnglish} from './lang.mjs'
const t=(a,b)=>isEnglish?b:a
const steps=[
 t(['Lanciare un prodotto o servizio','Rinnovare il brand','Aumentare le vendite','Rafforzare la presenza online'],['Launch a product or service','Refresh my brand','Increase sales','Grow my online presence']),
 t(['Appena possibile','Entro un mese','Entro tre mesi','Sto pianificando'],['As soon as possible','Within a month','Within three months','Still planning']),
 t(['Fino a 1.500 €','1.500 – 5.000 €','Oltre 5.000 €','Da definire'],['Up to €1,500','€1,500 – €5,000','Over €5,000','Undecided'])
]
const el=(tag,cls,label)=>{
 const n=document.createElement(tag);n.className=cls
 if(label)n.textContent=label
 if(tag==='button')n.type='button'
 return n
}
// Keep the native mailto link for clients without a dialog. Never send or
// prefetch the draft. The user chooses where to open it and confirms there.
function mailOptions(addr,...links){
 const dialog=el('dialog','lead-compose')
 if(typeof dialog.showModal!=='function')return
 let opener
 dialog.id='lead-compose'
 const panel=el('div','compose-panel')
 const heading=el('h3','',t('Seleziona la tua app di posta','Choose your email app'))
 heading.id='compose-title'
 dialog.setAttribute('aria-labelledby',heading.id)
 const native=el('a','compose-app',t('App di posta','Email app'))
 const gmail=el('a','','Gmail')
 const outlook=el('a','','Outlook.com')
 for(const a of [native,gmail,outlook]){
  a.insertAdjacentHTML('beforeend',sharpChevron('right','lead-arrow'))
  if(a!==native){a.target='_blank';a.rel='noopener noreferrer'}
 }
 const close=el('button','mm-dismiss','×')
 close.setAttribute('aria-label',t('Chiudi','Close'))
 close.onclick=()=>dialog.close()
 panel.append(heading,native,gmail,outlook)
 dialog.append(panel,close)
 document.body.append(dialog)
 dialog.onclick=e=>{if(e.target===dialog)dialog.close()}
 dialog.onclose=()=>{
  for(const a of [native,gmail,outlook])a.removeAttribute('href')
  opener?.focus({preventScroll:true})
  opener=null
 }
 function open(event){
  const mail=event.currentTarget
  if(!mail.hasAttribute('href')||event.defaultPrevented||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey||dialog.open)return
  const fields=new URL(mail.href).searchParams
  const query=new URLSearchParams({to:addr})
  if(fields.get('body'))query.set('body',fields.get('body'))
  const subject=fields.get('subject')
  native.href=mail.href
  if(subject)query.set('subject',subject)
  outlook.href='https://outlook.live.com/mail/0/deeplink/compose?'+query
  query.delete('subject')
  if(subject)query.set('su',subject)
  gmail.href='https://mail.google.com/mail/?view=cm&fs=1&'+query
  opener=mail
  dialog.showModal()
  event.preventDefault()
 }
 for(const link of links){
  if(!link)continue
  link.setAttribute('aria-haspopup','dialog')
  link.setAttribute('aria-controls',dialog.id)
  link.addEventListener('click',open)
 }
}
export function mountBrief(list,{forward,initialText='',service='',contact}={}){

 const cards=Array.from(list.querySelectorAll('article'))
 const section=list.closest('section')
 const draft=el('div','lead-draft'),text=el('textarea','lead-text')
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const pad=el('div','lead-pad')
 text.setAttribute('aria-label',t('Bozza del progetto','Project draft'));text.id='lead-message';text.dataset.noKeyCue='';text.rows=1;text.maxLength=Math.max(1200,initialText.length);text.placeholder=t('Raccontaci cosa vuoi ottenere…','Tell us what you want to achieve…')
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
 const directMail=contact?.href
 mailOptions(addr,mail,contact)
 const head=el('div','lead-head')
 head.append(copy,reset)
 // A fixed, translated eight-line example wraps in the same font and
 // column as the textarea. Extra references and free text scroll inside.
 const labels=t(['Obiettivo','Partenza','Budget indicativo'],['Goal','Start','Approximate budget'])
 const intro=t('Ciao Memento,\nvorrei parlarvi di un progetto.','Hello Memento,\nI’d like to discuss a project with you.')
 const outro=t('Quando possiamo sentirci?','Could we discuss a proposal and timeline?')
 const reserve=el('div','lead-reserve',[intro,steps.map((options,i)=>
   labels[i]+' · '+options.reduce((a,b)=>a.length>b.length?a:b)).join('\n'),outro].join('\n\n'))
 reserve.setAttribute('aria-hidden','true')
 pad.append(reserve,text,notice);links.append(head,mail,wa)
 draft.append(pad,links);list.parentElement.after(status,draft)
 let picks=[-1,-1,-1],example=null,bag='',previous='',custom=false,subject=''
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
    if(was===j)picks.fill(-1,i)
    else picks[i]=j
    update()
    if(was===-1&&e.detail)revealNext(i)
   }
   return b
 }))
 function sync(){
  revision++
  restoreCopy()
  const body=text.value,hasBody=!!body.trim(),goal=steps[0][picks[0]]
  const hasDraft=hasBody&&(picks.some(x=>x!==-1)||custom||example||bag)
  if(forward)forward(example,hasDraft?body:'')
  // The contact card also works before the first choice and after a reset.
  if(contact&&!hasDraft)contact.href=directMail
  copy.disabled=!hasBody
  for(const link of [wa,mail])link.setAttribute('aria-disabled',String(!hasBody))
  if(!hasBody){for(const link of [wa,mail])link.removeAttribute('href');return}
  subject=(goal||service||(forward?'LevelUp':t('Progetto','Project')))+' · Memento'
  const enc=encodeURIComponent,txt=enc(body.replace(/\r?\n/g,'\r\n'))
  wa.href='https://wa.me/'+digits+'?text='+enc(body)
  mail.href='mailto:'+addr+'?subject='+enc(subject)+'&body='+txt
  if(contact&&hasDraft)contact.href=mail.href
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
  const body=[intro,
   service&&t('Mi interessa il servizio ','I’m interested in the service ')+service+'.',
   values.map((v,i)=>v&&labels[i]+' · '+v).filter(Boolean).join('\n'),
   example&&t('Mi è piaciuta l’esperienza ','I liked the ')+example.title+t('.',' experience.'),
   bag&&t('Mi interessa uno shop come quello provato con ','I’m interested in a store like the one I tried with ')+bag+'.',
   outro].filter(Boolean).join('\n\n')
  if(!custom||text.value===previous)text.value=body
  else{
   // Merge only the generated lines. Private notes and edited wording survive
   // option changes, deselections, and clearing the choices.
   const rows=text.value.split('\n'),incoming=body.split('\n'),was=previous.split('\n')
   const keys=[...labels.map(label=>label+' · '),t('Mi è piaciuta l’esperienza ','I liked the '),t('Mi interessa uno shop ','I’m interested in a store ')]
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
 if(forward)document.addEventListener('levelup:brief',e=>{
  e.preventDefault();bag=e.detail
  if(picks[0]===-1)picks[0]=0
  update()
  const target=list.offsetHeight>innerHeight*.9?cards[0]:list.closest('.steps-sticky')
  target.scrollIntoView({block:target===cards[0]?'start':'center',behavior:reduced.matches?'instant':'smooth'})
 })
 if(initialText){
  // Carry an incoming LevelUP draft across, including edited sentences.
  // Match known choices so changing a row replaces the previous line.
  const lines=initialText.split(/\r?\n/)
  picks=steps.map((options,i)=>options.findIndex(option=>lines.includes(labels[i]+' · '+option)))
  for(const [i,pick] of picks.entries())if(pick<0){picks.fill(-1,i);break}
  text.value=initialText
  previous=picks.map((v,i)=>v<0?'':labels[i]+' · '+steps[i][v]).join('\n')
  custom=true
 }
 update()
 return item=>{example=item;update()}
}
