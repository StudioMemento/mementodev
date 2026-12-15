import {paths,say as t,timing,budgets,schedule} from './routes.js'
import {experiences,contactUrl} from './content.js'

export function mountBrief(){
 const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)]
 const plan=$('#piano'),wa=$('#ex-wa'),email=$('.brief-proposal'),name=$('#ex-name'),purpose=$('#ex-purpose')
 const pin=$('#ex-reference-btn'),ref=$('#ex-example'),copy=$('#ex-copy-plan'),manual=$('.ex-manual')
 const small=matchMedia('(max-width:767px)')
 const customize=$('.ex-customize'),options=$('#ex-options')
 let expanded=false
 function tune(){
  customize.hidden=!small.matches
  options.hidden=small.matches&&!expanded
  customize.setAttribute('aria-expanded',String(!options.hidden))
  customize.textContent=expanded?t('Mostra il piano','Show my plan'):t('Personalizza tempi e budget','Set timing and budget')
 }
 customize.addEventListener('click',()=>{expanded=!expanded;tune()})
 small.addEventListener('change',tune)
 tune()
 const message=copy.textContent
 const configs=new Map(paths.map(p=>[p.id,{time:2,budget:3,example:null,bag:'',action:''}]))
 let path=paths[0],active=experiences[0],body='',timer
 const config=()=>configs.get(path.id)
 const brand=()=>name.value.trim()
 const nameField=$('#ex-plan-name')
 const image=document.createElement('img'),figure=document.createElement('figure'),legend=document.createElement('figcaption')
 figure.append(image,legend)
 let shot,dish
 function refreshCover(){
  const choice=path.id==='prodotto'?shot:path.id==='locale'?dish:null
  const beauty=document.querySelector('[data-shot="'+path.art+'"] .beauty')
  const src=choice?.src||beauty.getAttribute('src')||beauty.dataset.src
  if(image.getAttribute('src')!==src)image.src=src
  figure.className=choice?'ex-print-sample':'ex-print-hero'
  legend.textContent=choice?t('Prova interattiva','Interactive preview')+'   /   '+choice.title:''
  legend.hidden=!choice
  image.alt=choice?.title||path.plan
 }
 document.addEventListener('levelup:shot',e=>{shot=e.detail;refreshCover()})
 document.addEventListener('levelup:dish',e=>{dish=e.detail;refreshCover()})
 const sheet=document.createElement('article')
 sheet.id='ex-printout'
 document.body.append(sheet)
 function line(tag,text){
  const n=document.createElement(tag);n.textContent=text;sheet.append(n)
 }
 const titles=t(['Obiettivo','Partenza','Investimento indicativo','Esempio','Carrello di prova','Azione sul sito'],['Goal','Start','Indicative budget','Example','Demo bag','Site action'])
 function labelPin(){
   const pinned=config().example===active
   pin.setAttribute('aria-pressed',String(pinned))
   pin.textContent=(pinned?'✓ '+active.title+t(' nel progetto',' added'):'+ '+t('Usa ','Add ')+active.title+t(' come riferimento',' as a reference'))
 }
 function update(){
  const {time,budget,example,bag,action}=config()
  const lead=budget===3?path.first:path.detail[budget]
  nameField.textContent=brand()||path.plan
  $('#ex-scope').textContent=lead
  $('#ex-deadline').textContent=schedule[time]
  $('.ex-bring span').textContent=path.bring
  ref.hidden=!example
  ref.querySelector('span').textContent=example?t('Riferimento · ','Reference · ')+example.title:''
  for(const [i,img] of all('.ex-texture img').entries())img.hidden=i!==(budget===3?0:budget<2?1:2)
  for(const [k,n] of [['time',time],['budget',budget]])for(const button of all('[data-'+k+']'))button.setAttribute('aria-pressed',String(Number(button.dataset[k])===n))
  labelPin()
  const values=[path.goal,timing[time],budgets[budget],example?.title,bag,action]
  const notes=values.map((v,i)=>v&&titles[i]+' · '+v).filter(Boolean)
  const intro=t('Ciao Memento, vorrei una proposta per ','Hi Memento, I’d like a proposal for ')
  const who=brand()||t('la mia attività','my business')
  const ask=t('Quali attività, tempi e costi mi proponete?','What scope, timing and costs would you suggest?')
  const proposal=budget===3?[]:[t('Ipotesi di partenza · ','Starting idea · ')+lead]
  const request=[...notes,...proposal,'',ask]
  body=[intro+who+'.','',...request].join('\n')
  email.href='mailto:'+plan.dataset.mail+'?subject='+encodeURIComponent(t('Proposta','Enquiry')+' · '+path.plan)+'&body='+encodeURIComponent(body)
  wa.href='https://wa.me/'+plan.dataset.wa+'?text='+encodeURIComponent(body)
  // Keep the visitor's typed name and any uploaded logo out of internal links.
  const dest=new URL(contactUrl(example))
  dest.searchParams.set('idea',[intro+t('la mia attività.','my business.'),'',...request].join('\n'))
  $('#contact-link').href=dest.href
  manual.hidden=true
  copy.textContent=message
  sheet.replaceChildren()
  line('header','M E M E N T O     /     LEVELUP')
  refreshCover();sheet.append(figure)
  line('h1',brand()||path.plan)
  line('h2',t('Il progetto','Your project'))
  for(const n of notes)line('p',n)
  line('h2',t('Da dove partire','Where to start'))
  line('p',lead)
  line('p',schedule[time])
  line('h2',t('Cosa preparare','What to prepare'))
  line('p',path.bring)
  line('h2',t('Il prossimo passo','Next step'))
  line('p',t('Condividi questo piano con Memento per definire insieme le attività, la data e il preventivo.','Share this plan with Memento to agree on scope, timing and a quote.'))
  line('footer','Memento Design Studio     /     '+plan.dataset.mail+'     /     mementostudio.it')
 }
 for(const field of ['time','budget'])for(const b of all('[data-'+field+']')){
   b.addEventListener('click',()=>{config()[field]=Number(b.dataset[field]);update()})
 }
 name.addEventListener('input',()=>{
  const other=$('#sample-name');if(other)other.value=name.value
  document.dispatchEvent(new Event('levelup:name'));update()
 })
 pin.addEventListener('click',()=>{config().example=config().example===active?null:active;update()})
 ref.querySelector('button').addEventListener('click',()=>{config().example=null;update()})
 copy.addEventListener('click',async()=>{
   try{await navigator.clipboard.writeText(body);copy.textContent=t('Richiesta copiata ✓','Copied ✓')}
   catch{
    manual.hidden=false
    const box=manual.querySelector('textarea');box.value=body;box.focus();box.select()
    copy.textContent=t('Copia il testo selezionato','Copy the selected text')
   }
   clearTimeout(timer);timer=setTimeout(()=>{copy.textContent=message},2800)
 })
 $('#ex-print').addEventListener('click',()=>window.print())
 $('.ex-exports').hidden=false
 $('.ex-reference').hidden=false
 update()
 return {
  change(p){expanded=false;tune();path=p;purpose.value=p.id;active=experiences.find(x=>x.id===p.site)||active;update()},
  collapse(){expanded=false;tune()},
  name(s){name.value=s;update()},brand,
  bag(v){config().bag=v;update()},
  action(v){config().action=v;update()},
  preview(item){active=item;labelPin()}
 }
}
