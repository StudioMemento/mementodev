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
 const draft=el('div','lead-draft'),caption=el('label','',t('Il tuo messaggio','Your message')),text=el('textarea','lead-text')
 caption.htmlFor=text.id='lead-message';text.rows=4;text.maxLength=1200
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
 // Three related wire forms are small static vector meshes. The light is CSS.
 cards.forEach((card,i)=>{
  const geometry=['<ellipse rx="39" ry="76"/>','<rect x="-52" y="-52" width="104" height="104" rx="8"/>','<path d="M0 -77L73 0 0 77 -73 0Z"/>']
  const bands=Array.from({length:21},(_,j)=>'<g transform="rotate('+(j*(i+2.35)-29)+') scale('+(1-j*.026)+')">'+geometry[i]+'</g>').join('')
  card.insertAdjacentHTML('afterbegin','<svg class="lead-volume" aria-hidden="true" viewBox="-80 -80 160 160" fill="none" stroke="currentColor" stroke-width=".72">'+bands+'</svg>')
 })
 const controls=cards.map((a,i)=>steps[i].map((s,j)=>{
   const b=el('button','',s);b.insertAdjacentHTML('beforeend',sharpChevron('right','lead-chevron'));a.querySelector('.lead-options').append(b)
   b.onclick=e=>{
    picks[i]=j;update()
    const next=picks.findIndex((v,k)=>v<0&&k>i)
    const go=next>=0?next:picks.indexOf(-1)
    if(e.detail===0){
     if(go>=0)controls[go][0].focus({preventScroll:true})
     else text.focus({preventScroll:true})
    }
    const target=go<0?draft:cards[go]
    const rect=target.getBoundingClientRect()
    if(rect.top<20||rect.bottom>innerHeight-88)target.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
   }
   return b
 }))
 function sync(){
  const body=text.value.trim(),goal=steps[0][picks[0]],url=new URL(contactUrl(example))
  if(body)url.searchParams.set('idea',body)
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
  draft.hidden=at!==-1
  status.replaceChildren()
  fallback.hidden=true
  list.classList.toggle('complete',at===-1)
  if(example||bag){ref.textContent=(bag?t('Shop di prova','Demo shop'):example.title)+' ×';status.append(ref)}
  if(total)status.append(reset)
  const line=t(['Obiettivo','Partenza','Budget indicativo'],['Goal','Start','Approximate budget'])
  const body=[t('Ciao Memento,\nvorrei parlare con voi di un progetto.','Hello Memento,\nI’d like to discuss a project with you.'),
   values.map((v,i)=>v&&line[i]+' · '+v).filter(Boolean).join('\n'),
   example&&t('Mi è piaciuta l’esperienza ','I liked the ')+example.title+t('.',' experience.'),
   bag&&t('Mi interessa uno shop come quello provato con ','I’m interested in a store like the one I tried with ')+bag+'.',
   t('Possiamo sentirci per una proposta e una stima dei tempi?','Could we discuss a proposal and timeline?')].filter(Boolean).join('\n\n')
  if(!custom||text.value===previous)text.value=body
  else{
   const rows=text.value.split('\n'),incoming=body.split('\n')
   const was=previous.split('\n')
   for(const label of line){
    const old=was.find(s=>s.startsWith(label+' · ')),next=incoming.find(s=>s.startsWith(label+' · '))
    if(old&&next&&rows.includes(old))rows[rows.indexOf(old)]=next
   }
   for(const old of was.slice(6,-1))if(old&&!incoming.includes(old)&&rows.includes(old))rows.splice(rows.indexOf(old),1)
   for(const n of incoming.slice(6,-1))if(n&&!was.includes(n))rows.push('',n)
   text.value=rows.join('\n').replace(/\n{3,}/g,'\n\n')
  }
  previous=body;sync()
 }
 text.addEventListener('input',()=>{custom=true;sync()})
 reset.onclick=()=>{picks.fill(-1);example=null;bag='';custom=false;update();controls[0][0].focus({preventScroll:true})}
 ref.onclick=()=>{if(bag)bag='';else example=null;update()}
 document.addEventListener('levelup:brief',e=>{
  e.preventDefault();bag=e.detail
  if(picks[0]===-1)picks[0]=0
  update();section.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
 })
 update()
 return item=>{example=item;update()}
}
