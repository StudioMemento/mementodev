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
 const links=el('div','lead-links'),wa=el('a','', 'WhatsApp ↗'),mail=el('a','','Email ↗')
 const reset=el('button','lead-reset',t('Ricomincia','Start over'))
 wa.target='_blank';wa.rel='noopener noreferrer'
 const status=el('div','lead-status');status.setAttribute('aria-live','polite')
 const ref=el('button','lead-ref')
 links.append(mail,wa);draft.append(caption,text,links);list.after(status,draft)
 let picks=[-1,-1,-1],example=null,bag='',previous='',custom=false
 const controls=cards.map((a,i)=>steps[i].map((s,j)=>{
   const b=el('button','',s);a.querySelector('.lead-options').append(b)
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
  if(!body){wa.removeAttribute('href');mail.removeAttribute('href');return}
  wa.href='https://wa.me/'+section.dataset.wa.replace(/\D/g,'')+'?text='+encodeURIComponent(body)
  mail.href='mailto:'+section.dataset.mail+'?subject='+encodeURIComponent((goal||'LevelUp')+' · Memento')+'&body='+encodeURIComponent(body)
 }
 function update(){
  const at=picks.indexOf(-1),values=picks.map((v,i)=>steps[i][v])
  cards.forEach((card,i)=>{
   card.classList.toggle('done',picks[i]>=0)
   card.classList.toggle('next',i===at)
   controls[i].forEach((b,j)=>b.setAttribute('aria-pressed',String(j===picks[i])))
  })
  const total=picks.filter(i=>i>=0).length
  draft.hidden=at!==-1
  const hint=el('span','',total===3?t('Puoi modificare la bozza prima di inviarla.','Edit your draft before sending.'):t('Scegli una voce per ogni scheda.','Pick one option per card.'))
  status.replaceChildren(hint)
  if(example||bag){ref.textContent=(bag?t('Shop di prova','Demo shop'):example.title)+' ×';status.append(ref)}
  if(total)status.append(reset)
  const when=values[1],budget=values[2]
  const line=t(['Obiettivo','Partenza','Budget indicativo'],['Goal','Start','Approximate budget'])
  const body=[t('Ciao Memento, vorrei parlare con voi di un progetto.','Hello Memento, I’d like to discuss a project.'),
   ...values.map((v,i)=>v&&line[i]+' · '+v),
   example&&t('Mi è piaciuta l’esperienza ','I liked the ')+example.title+t('.',' experience.'),
   bag&&t('Mi interessa uno shop come quello provato con ','I’m interested in a store like the one I tried with ')+bag+'.',
   t('Possiamo sentirci per una proposta e una stima dei tempi?','Could we discuss a proposal and timeline?')].filter(Boolean).join('\n')
  if(!custom||text.value===previous)text.value=body
  else{
   // Preserve the visitor's edits when a choice changes.
   const rows=text.value.split('\n'),incoming=body.split('\n')
   for(const label of line){
    const old=rows.findIndex(s=>s.startsWith(label+' · ')),next=incoming.find(s=>s.startsWith(label+' · '))
    if(old>=0&&next)rows[old]=next
   }
   for(const old of previous.split('\n').slice(4,-1))if(!incoming.includes(old)&&rows.includes(old))rows.splice(rows.indexOf(old),1)
   for(const n of incoming.slice(4,-1))if(!previous.includes(n))rows.push(n)
   text.value=rows.join('\n')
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
