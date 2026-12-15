import {say as t} from './routes.js'
import {escape} from './benefit-markup.js'
const file=src=>globalThis.luFile?.(src)||src

const dishPhoto='/levelup/assets/lab/food/brace-a.webp'
// Local simulation of the visitor's path. Only an explicit proposal link opens a draft.
export function mountSample(panel,brief){
 let dish={src:file(dishPhoto),title:t('Brace','Ember')}
 let repaint
 document.addEventListener('levelup:dish',e=>{dish=e.detail})
 document.addEventListener('levelup:name',()=>repaint?.())
 const labels=t(['Preventivo','Appuntamento'],['Quote','Appointment'])
 const goals=t(['Chiedi un preventivo','Fissa un incontro'],['Get a quote','Book a consultation'])
 const state={action:0,subject:0,people:2,meal:1}
 function open(food){
  const example=food?'Oliva':'Forma'
  const name=t('Nome della tua attività','Business name')
  const ask=t('Cosa deve fare il cliente?','What should a customer do?')
  const label=t('Simulazione · Nessun messaggio inviato','Preview · No message sent')
  const button=(l,i)=>`<button data-aim="${i}" aria-pressed="${i===state.action}">${l}</button>`
  panel.innerHTML=`<div class="ex-config">
   <label>${name}<input placeholder="${example}" id="sample-name" type="text" maxlength="42" autocomplete="off"></label>
   ${food?'':`<fieldset><legend>${ask}</legend><div>${labels.map(button).join('')}</div></fieldset>`}
  </div>
  <div class="ex-window" data-kind="${food?'restaurant':'studio'}">
   <div class="ex-mock">
    <img alt="" src="${escape(food?dish.src:panel.dataset.photo)}">
    <div class="ex-mast"><strong></strong><span>${food?t('CUCINA ITALIANA','ITALIAN CUISINE'):t('INTERNI','INTERIORS')}</span></div>
    <div class="ex-face">
     <h3>${food?escape(dish.title):t('Spazi di lavoro<br>su misura.','Bespoke<br>workspaces.')}</h3>
     <button class="ex-go"></button>
    </div>
   </div>
   <div class="ex-inquiry" hidden>
    <button class="ex-return">${t('Torna al sito','Back to site')}</button>
    <h3>${food?t('Il tuo tavolo','Your table'):t('Che spazio hai in mente?','Which space do you have in mind?')}</h3>
    <div class="ex-tune"></div>
    <div class="ex-reply" role="status"><small>${t('Messaggio del cliente','Customer message')}</small><p></p></div>
   </div>
  </div>
  <p class="ex-sim">${label}</p>`
  const get=s=>panel.querySelector(s)
  const input=get('#sample-name'),reply=get('.ex-inquiry'),website=get('.ex-mock'),go=get('.ex-go')
  input.value=brief?.brand()||''
  const subject=t(['Ufficio','Negozio','Studio'],['Office','Store','Studio'])
  const meal=t(['Pranzo','Cena'],['Lunch','Dinner'])
  function render(){
    const brand=input.value.trim()||example
    get('.ex-mast strong').textContent=brand
    go.textContent=(food?t('Prenota un tavolo','Request a table'):goals[state.action])
    const what=subject[state.subject].toLowerCase()
    const info=food
     ?t(`Vorrei prenotare per ${state.people} ${state.people===1?'persona':'persone'} a ${meal[state.meal].toLowerCase()}. Ho visto il piatto “${dish.title}” sul menù. Avete posto?`,`Could I book a table for ${state.people} for ${meal[state.meal].toLowerCase()}? I saw “${dish.title}” on your menu.`)
     :t(`Vorrei ${state.action?'fissare un incontro':'ricevere un preventivo'} per l’arredamento del mio ${what}. Possiamo parlarne?`,`I’d like to ${state.action?'book a consultation':'get a quote'} for my ${what} interiors. Can we discuss it?`)
    get('.ex-reply p').textContent=t('Ciao ','Hello ')+brand+', '+(info.startsWith('I’')?info:info[0].toLowerCase()+info.slice(1))
    if(food){
      get('[data-count]').textContent=state.people
      get('[data-delta="-1"]').disabled=state.people===1
      get('[data-delta="1"]').disabled=state.people===12
    }
    for(const b of panel.querySelectorAll('[data-aim]'))b.setAttribute('aria-pressed',String(Number(b.dataset.aim)===state.action))
    for(const b of panel.querySelectorAll('[data-option]'))b.setAttribute('aria-pressed',String(Number(b.dataset.option)===(food?state.meal:state.subject)))
  }
  repaint=()=>{input.value=brief?.brand()||'';render()}
  const counter=`<div class="ex-persons"><button data-delta="-1" aria-label="${t('Una persona in meno','One fewer guest')}">−</button><b data-count></b><button data-delta="1" aria-label="${t('Una persona in più','One more guest')}">+</button></div>`
  get('.ex-tune').innerHTML=(food?counter:'')+(food?meal:subject).map((v,i)=>`<button data-option="${i}">${v}</button>`).join('')
  input.addEventListener('input',()=>{brief?.name(input.value);render()})
  function swap(show){
    reply.hidden=!show;website.hidden=show
    ;(show?get('.ex-return'):go).focus({preventScroll:true})
  }
  go.onclick=()=>{swap(true);brief?.action(food?t('Richiesta di prenotazione','Booking enquiry'):goals[state.action])}
  get('.ex-return').onclick=()=>swap(false)
  for(const b of panel.querySelectorAll('[data-aim]')) b.onclick=()=>{
    state.action=Number(b.dataset.aim);brief?.action(goals[state.action]);render()
  }
  for(const b of panel.querySelectorAll('[data-delta]')) b.onclick=()=>{state.people=Math.max(1,Math.min(12,state.people+Number(b.dataset.delta)));render()}
  for(const b of panel.querySelectorAll('[data-option]')) b.onclick=()=>{state[food?'meal':'subject']=Number(b.dataset.option);render()}
  render()
 }
 return open
}
