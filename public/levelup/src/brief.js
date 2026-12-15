import { isEnglish } from '../../js/lang.mjs'
import { contactUrl } from './content.js'

const it = !isEnglish
const fields = it ? [
 ['Lanciare un prodotto','Ricevere più richieste','Rinnovare il brand'],
 ['Appena possibile','Entro tre mesi','Sto pianificando'],
 ['Fino a 1.500 €','1.500 – 5.000 €','Oltre 5.000 €','Da definire']
] : [
 ['Launch a product','Get more enquiries','Rebrand'],
 ['As soon as possible','Within three months','Still planning'],
 ['Up to €1,500','€1,500 – €5,000','Over €5,000','To be defined']
]

export function mountBrief(list){
 const cards=Array.from(list.querySelectorAll('article'))
 const selected=['','','']
 const ready=document.querySelector('#contact-link')
 const section=list.closest('section')
 const final=document.createElement('a')
 final.className='brief-proposal'
 final.textContent=it?'Richiedi una proposta ↗':'Request a proposal ↗'
 const info=document.createElement('p')
 info.setAttribute('aria-live','polite')
 info.className='brief-summary'
 let example
 function update(){
  const url=new URL(contactUrl(example))
  const labels=it?['Obiettivo','Partenza','Investimento indicativo']:['Goal','Start','Estimated budget']
  const notes=selected.map((value,i)=>value&&labels[i]+' · '+value).filter(Boolean)
  if(example)notes.push((it?'Esperienza di riferimento':'Reference')+' · '+example.title)
  const intro=it?'Ciao Memento, vorrei ricevere una proposta per il mio progetto.':'Hi Memento, I’d like to discuss a proposal for my project.'
  const body=[intro,'',...notes,'',it?'Il mio brand e il progetto':'My brand and project',''].join('\n')
  final.href='mailto:info@mementostudio.it?subject='+encodeURIComponent(it?'Richiesta di proposta · LevelUp':'Project enquiry · LevelUp')+'&body='+encodeURIComponent(body)
  info.textContent=selected.filter(Boolean).join('   /   ') || (it?'Apre una bozza email che puoi completare.':'Opens an email draft you can edit.')
  url.searchParams.set('idea',body)
  ready.href=url.href
 }
 cards.forEach((card,i)=>{
  const choices=document.createElement('div')
  choices.className='brief-choices'
  choices.setAttribute('role','group')
  choices.setAttribute('aria-labelledby',card.querySelector('h3').id)
  const inputs=fields[i].map(label=>{
   const b=document.createElement('button')
   b.type='button';b.textContent=label;b.setAttribute('aria-pressed','false')
   b.addEventListener('click',()=>{
    selected[i]=selected[i]===label?'':label
    inputs.forEach(n=>n.setAttribute('aria-pressed',String(n.textContent===selected[i])))
    update()
    if(i===2||!selected[i])return
    if(!section.hasAttribute('data-stack')){cards[i+1].scrollIntoView({block:'center'});return}
    const height=section.offsetHeight-section.querySelector('.steps-sticky').offsetHeight
    const hold=parseFloat(getComputedStyle(section).getPropertyValue('--hold'))||.42
    const to=scrollY+section.getBoundingClientRect().top+(i+1)*height/(2+hold)
    scrollTo({top:to,behavior:'smooth'})
   })
   choices.append(b)
   return b
  })
  card.querySelector('.step-copy').append(choices)
  if(i===2)card.querySelector('.step-copy').append(info,final)
 })
 update()
 return item=>{example=item;update()}
}
