import { isEnglish } from '../../js/lang.mjs'
import { contactUrl } from './content.js'

const t=(it,en)=>isEnglish?en:it
const fields=[
 t(['Lanciare un prodotto','Ricevere richieste','Rinnovare il brand','Riempire i tavoli'],
   ['Launch a product','Get enquiries','Refresh my brand','Get bookings']),
 t(['Appena possibile','Entro tre mesi','Sto pianificando'],
   ['As soon as possible','Within three months','Still planning']),
 t(['Fino a 1.500 €','1.500 – 5.000 €','Oltre 5.000 €','Da definire'],
   ['Up to €1,500','€1,500 – €5,000','Over €5,000','Undecided'])
]
const ideas=t([
 ['Tre immagini per il tuo prodotto di punta, pronte per shop e social.','Un modello 3D da usare per le foto dello shop e il reel di lancio.','Una campagna coordinata con confezione, immagini, video e pagina di lancio.','Una prima immagine che mostri perché scegliere il tuo prodotto.'],
 ['Una pagina per il servizio più richiesto, con un esempio e un contatto diretto.','Un sito con progetti, servizi e richieste di preventivo mirate.','Un catalogo con configuratore e richieste che arrivano al team commerciale.','Un percorso breve dal servizio che offri alla richiesta di preventivo.'],
 ['Un intervento sul marchio e sul materiale più visto dai tuoi clienti.','Un’identità coordinata per web, carta e social.','Un’identità completa, una linea di prodotti e lo shop per venderli.','Un primo esempio del nuovo marchio su ciò che i tuoi clienti vedono ogni giorno.'],
 ['Un menù mobile con QR e contatto diretto per prenotare.','Un sito con i piatti fotografati, il menù e la richiesta di un tavolo.','Un servizio fotografico, un menù multilingue e un sito con prenotazioni.','Una prova del menù su telefono con i tuoi piatti più richiesti.']
],[
 ['Three images of your best seller, ready for your shop and social feeds.','A 3D model for product images and a launch reel.','A coordinated launch with packaging, stills, video and a product page.','One image that explains why a customer should choose your product.'],
 ['A page for your top service, a case study and a direct way to get in touch.','A site with case studies, services and tailored quote requests.','An interactive catalogue with a configurator and enquiries routed to sales.','A direct route from the service you offer to a quote request.'],
 ['Refine your mark and apply it to the material your customers see most.','A consistent identity for web, print and social media.','A new identity, a range of merchandise and an online store.','A first look at the new identity on an everyday customer touchpoint.'],
 ['A mobile menu with a QR code and direct booking contact.','A website with food photography, the menu and booking requests.','A photo shoot, a multilingual menu and a booking website.','A mobile menu preview featuring your most popular dishes.']
])
const prep=t(['Una foto, le misure e il logo.','Un servizio e un progetto che lo racconta.','Il logo attuale e un esempio di utilizzo.','Il menù e due foto dei piatti.'],['A photograph, dimensions and a logo.','One service and a related case study.','Your current logo and an example of its use.','A current menu and two dish photos.'])
const labels=t(['Obiettivo','Partenza','Investimento indicativo','Esempio','Carrello di prova'],['Goal','Start','Indicative budget','Reference','Demo bag'])
const motion=matchMedia('(prefers-reduced-motion: reduce)')
function make(tag,cls,text){
 const n=document.createElement(tag)
 if(cls)n.className=cls
 if(text)n.textContent=text
 if(tag==='button')n.type='button'
 return n
}
export function mountBrief(list){
 const cards=Array.from(list.querySelectorAll('article'))
 const ready=document.querySelector('#contact-link')
 const section=list.closest('section')
 const selected=[-1,-1,-1]
 const controls=[]
 const last=cards[2].querySelector('.step-copy')
 const headline=last.querySelector('p')
 const start=cards[1].querySelector('p')
 const initial=start.textContent
 const group=make('div','brief-links')
 const wa=make('a','brief-whatsapp','WhatsApp ↗')
 wa.target='_blank';wa.rel='noopener noreferrer'
 const mail=make('a','brief-proposal','Email ↗')
 const save=make('button','brief-save',t('Salva PDF','Save PDF'))
 group.append(wa,mail,save)
 const idea=make('div','brief-idea')
 idea.setAttribute('aria-live','polite')
 idea.setAttribute('aria-atomic','true')
 const summary=make('div','brief-summary')
 const disclaimer=make('p','brief-note',t('Apri una bozza. Confermiamo insieme tempi e costi.','Open a draft. We’ll confirm timing and costs together.'))
 const printout=make('article')
 printout.id='lu-plan'
 document.body.append(printout)
 let example,bag='',shot
 const before=make('div','brief-before')
 start.after(before)
 function go(i,keyboard=false){
  const instant=motion.matches||keyboard
  if(!section.hasAttribute('data-stack')){
   cards[i].scrollIntoView({block:'center',behavior:instant?'instant':'smooth'})
  }else{
   const height=section.offsetHeight-section.querySelector('.steps-sticky').offsetHeight
   const hold=parseFloat(getComputedStyle(section).getPropertyValue('--hold'))||.42
   const to=scrollY+section.getBoundingClientRect().top+i*height/(2+hold)
   scrollTo({top:to,behavior:instant?'instant':'smooth'})
  }
  if(keyboard)controls[i][Math.max(0,selected[i])].focus({preventScroll:true})
 }
 function jumper(i,title){
  const b=make('button','brief-change',title)
  b.setAttribute('aria-label',t('Modifica ','Change ')+labels[i].toLowerCase()+'. '+title)
  b.addEventListener('click',e=>go(i,e.detail===0))
  return b
 }
 function update(){
  const [goal,,money]=selected
  const values=selected.map((n,i)=>fields[i][n])
  const plan=ideas[goal]?.[money<0?3:money]
  const notes=[...values,example?.title,bag].map((s,i)=>s&&labels[i]+' · '+s).filter(Boolean)
  const intro=t('Ciao Memento, vorrei una proposta per la mia attività.','Hi Memento, I’d like a proposal for my business.')
  const ask=t('Qual è il primo passo? Mi indicate attività, tempi e costi?','Where should we start? Could you outline the work, timing and costs?')
  const body=[intro,'',...notes,...(plan?[t('Vorrei valutare questa idea. ','I’d like to explore this idea. ')+plan]:[]),'',ask].join('\n')
  const url=new URL(contactUrl(example))
  url.searchParams.set('idea',body)
  ready.href=url.href
  mail.href='mailto:'+section.dataset.mail+'?subject='+encodeURIComponent(t('Proposta','Enquiry')+' · '+(values[0]||'LevelUp'))+'&body='+encodeURIComponent(body)
  wa.href='https://wa.me/'+section.dataset.wa+'?text='+encodeURIComponent(body)
  controls.forEach((els,i)=>els.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===selected[i]))))
  start.textContent=goal<0?initial:t('Per iniziare ci basta questo. ','Here’s what we need. ')+prep[goal]
  before.replaceChildren(jumper(0,values[0]||t('Scegli un obiettivo','Select a goal')))
  headline.textContent=t('Scegli una fascia, anche indicativa.','An approximate range is fine.')
  summary.replaceChildren(
   jumper(0,values[0]||t('Obiettivo','Goal')),
   jumper(1,values[1]||t('Partenza','Start'))
  )
  if(example||bag){
   const b=make('button','brief-change',(bag?t('Shop','Store'):example.title)+' ×')
   b.setAttribute('aria-label',t('Rimuovi riferimento','Remove reference'))
   b.onclick=()=>{if(bag)bag='';else example=null;update()}
   summary.append(b)
  }
  const action=t('Da dove partire','Where to start')
  idea.replaceChildren(make('strong','',action),make('span','',plan||t('Raccontaci cosa vuoi ottenere. Ti proponiamo una prima azione e il costo per realizzarla.','Tell us your goal. We’ll suggest a first step and quote its cost.')))
  const artwork=goal===0&&shot?shot:null
  const cover=printout.querySelector("img")||make("img")
  cover.src=artwork?.src||cards[2].querySelector('.step-photo').getAttribute('src')
  cover.alt=artwork?.title||''
  printout.replaceChildren(make('header','','M E M E N T O   /   LEVELUP'),make('h1','',values[0]||t('Il tuo progetto','Your project')),cover)
  if(artwork)printout.append(make('small','',artwork.title))
  for(const n of notes)printout.append(make('p','',n))
  printout.append(make('h2','',action),make('p','',idea.lastChild.textContent))
  if(goal>=0)printout.append(make('h2','',t('Cosa preparare','What to prepare')),make('p','',prep[goal]))
  printout.append(make('footer','',t('Ipotesi di progetto. Tempi e costi da confermare con lo studio.','Project outline. Timing and costs need confirmation from the studio.')+'   /   '+section.dataset.mail))
 }
 cards.forEach((card,i)=>{
  const choices=make('div','brief-choices')
  choices.setAttribute('role','group')
  choices.setAttribute('aria-labelledby',card.querySelector('h3').id)
  controls.push(fields[i].map((label,j)=>{
   const b=make('button','',label)
   b.addEventListener('click',e=>{
    selected[i]=selected[i]===j?-1:j
    update()
    if(i<2&&selected[i]>=0&&(section.hasAttribute('data-stack')||e.detail===0))go(i+1,e.detail===0)
   })
   choices.append(b)
   return b
  }))
  card.querySelector('.step-copy').append(choices)
 })
 last.append(summary,idea,group,disclaimer)
 save.onclick=async()=>{try{await printout.querySelector('img').decode()}catch{}window.print()}
 document.addEventListener('levelup:brief',e=>{
  e.preventDefault()
  bag=e.detail
  if(selected[0]===-1)selected[0]=0
  update()
  go(selected[1]===-1?1:2)
 })
 document.addEventListener('levelup:shot',e=>{shot=e.detail;update()})
 update()
 return item=>{example=item;update()}
}
