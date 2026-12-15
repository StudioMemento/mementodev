import {paths,steps,say as t,timing,budgets} from '../public/levelup/src/routes.js'
import {benefits} from '../public/levelup/src/content.js'
import {campaignPicture,photoURL} from '../public/js/campaign-images.mjs'
import {escape} from '../public/levelup/src/benefit-markup.js'
const glyphs=[
 '<path d="M12 2 22 7.5v10L12 23 2 17.5v-10Z M2 7.5l10 5.6 10-5.6M12 13v10M7.1 4.8l10 5.5v4"/>',
 '<rect x="1.5" y="3.5" width="21" height="17" rx="1"/><path d="M2 8h20m-17-2.2h.3m2.4 0H8M10 16l2.2-5.2L17 14l-2.2.5 2.2 2.7-1 .9-2.4-2.8-1 1.8"/>',
 '<path d="M3 16a9 9 0 0 1 18 0H3ZM1 19h22M10 4h4m-2 0v3M6.5 13.5A6 6 0 0 1 10 10"/>',
 '<path d="m12 2 10 5.8-10 5.7L2 7.8 12 2ZM2 12l10 5.7L22 12M2 16.3 12 22l10-5.7"/>'
]
const icon=(i)=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${glyphs[i]}</svg>`
const down='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2v19M4 13l8 8 8-8" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>'
const art=({art},i)=>{
 const still=['food','auren'].includes(art)
 const preview=still?'/levelup/assets/vision-fee33b00f/'+art+'-after.webp':photoURL(benefits.find(b=>b.id===art).asset)
 const sketch=still?'<img class="sketch" alt="" data-src="'+preview.replace('-after','-before')+'">':'<canvas class="sketch"></canvas>'
 return `<div class="ex-shot" data-shot="${art}" ${i?'hidden':''}><img class="beauty" alt="" width="1122" height="464" ${i?'data-src':'fetchpriority="high" src'}="${preview}">${sketch}</div>`
}
const options=(id,titles)=>titles.map((v,i)=>`<button type="button" data-${id}="${i}" aria-pressed="${i===titles.length-1}">${v}</button>`).join('')
const ask=t('Il mio progetto','My project')
const first=paths[0]
export function hero(){
return `<section class="ex-intro page-width" id="obiettivo" aria-labelledby="outcome">
  <nav class="ex-goals" aria-label="${t('Cosa vuoi ottenere?','What is your goal?')}">${paths.map((p,i)=>`<a href="#lu-${p.stages[0]==='pagina'?'layout':p.stages[0]}" data-path="${p.id}" ${i?'':'aria-current="true"'}>${icon(i)}<span>${p.label}</span></a>`).join('')}<i aria-hidden="true"></i></nav>
  <div class="ex-cinema">
    <div class="ex-art" aria-hidden="true">${paths.map(art).join('')}<canvas class="ex-dust"></canvas></div>
    <div class="ex-handle"><div class="ex-line"><span><svg viewBox="0 0 32 16" aria-hidden="true"><path d="M11 3 6 8l5 5M21 3l5 5-5 5" fill="none" stroke="currentColor" stroke-width="1.5"/></svg></span></div>
      <input type="range" min="0" max="100" step="1" value="65" aria-label="${t('Dal disegno al risultato finale','From drawing to final image')}"></div>
    <div class="ex-copy">
      <h1 id="outcome" class="mm-type"><span>${first.title[0]}</span> <em>${first.title[1]}</em></h1>
      <p>${first.pitch}</p>
      <div class="ex-acts"><a class="ex-button" href="#lu-modello" id="ex-try"><span>${first.cta}</span>${down}</a>
      <a class="ex-link" href="#piano" data-jump="piano">${t('Piano e contatti','Plan and contact')} <span class="ex-tip" aria-hidden="true"></span></a></div>
    </div>
  </div>
  <div class="ex-strip"><a href="#lu-shorts" data-jump="lu-shorts">Memento Reel</a><i></i><a href="#siti" data-jump="siti">${t('Siti da provare','Live websites')}</a><i></i><a href="#servizi" data-jump="servizi">${t('Servizi','Services')}</a></div>
 </section>`
}
export function nav(){
 return `<button type="button" class="ex-menu" aria-label="${t('Indice di LevelUp','LevelUp index')}" aria-haspopup="dialog" aria-controls="ex-index" hidden><span>${t('Percorsi','Explore')}</span><i></i></button>
 <dialog id="ex-index" aria-labelledby="ex-index-title">
  <div class="ex-drawer">
   <div class="ex-drawer-top"><h2 id="ex-index-title">LevelUp</h2><button class="ex-x" autofocus aria-label="${t('Chiudi','Close')}"></button></div>
   ${paths.map((p,i)=>`<section><button class="ex-key" data-path="${p.id}">${icon(i)} ${p.goal}</button><div>${p.stages.map(k=>`<button data-way="${p.id}" data-part="${k}">${steps[k][0]}</button>`).join('')}</div></section>`).join('')}
   <nav>${[['lu-shorts','Memento Reel'],['siti',t('Siti da provare','Live websites')],['confronti',t('Prima e dopo','Before and after')],['servizi',t('Tutti i servizi','All services')]].map(([k,v])=>`<a href="#${k}" data-jump="${k}">${v}</a>`).join('')}</nav>
   <a class="ex-button" href="#piano" data-jump="piano">${ask} <span class="ex-tip" aria-hidden="true"></span></a>
  </div>
 </dialog>`
}
export function stageTop(){
 return `<header class="ex-studio-head page-width" hidden>
  <nav class="ex-sequence" aria-label="${t('Passaggi della prova','Demo steps')}"></nav>
  <div class="ex-caption"><h2 id="ex-current" tabindex="-1"></h2><p></p></div>
 </header>`
}
export function stageBottom(){
 return `<section class="ex-sample page-width" id="lu-pagina" data-photo="/projects/assets/studio-2025/03.webp" hidden></section>
 <div class="ex-controls page-width" hidden>
  <button type="button" class="ex-back"><span>${t('Indietro','Back')}</span></button>
  <button type="button" class="ex-next"><span></span></button>
  <a class="ex-link" data-jump="piano" href="#piano">${ask} <span class="ex-tip" aria-hidden="true"></span></a>
 </div>`
}
export function plan(contact){
 const edit=t('Nome dell’attività','Business name')
 return `<section class="page-width ex-plan" id="piano" aria-labelledby="plan-title" data-wa="${escape(contact.whatsapp)}" data-mail="${escape(contact.email)}">
   <div class="ex-plan-column">
    <p class="ex-overline">${t('Il tuo progetto','Your project')}</p>
    <h2 id="plan-title" tabindex="-1">${t('Da dove partiamo?','Where do we start?')}</h2>
    <div class="ex-plan-fields">
     <label>${t('Obiettivo','Goal')}<select id="ex-purpose">${paths.map(p=>`<option value="${p.id}">${p.goal}</option>`).join('')}</select></label>
     <button hidden class="ex-customize" type="button" aria-controls="ex-options" aria-expanded="false"></button>
     <div id="ex-options">
     <label>${edit}<input id="ex-name" type="text" maxlength="42" autocomplete="organization" placeholder="${t('Facoltativo','Optional')}"></label>
     <fieldset><legend>${t('Quando vuoi partire?','When would you like to start?')}</legend><div>${options('time',timing)}</div></fieldset>
     <fieldset><legend>${t('Quanto vuoi investire?','What is your budget?')}</legend><div>${options('budget',budgets)}</div></fieldset>
     </div>
    </div>
   </div>
   <div class="ex-paper cut-frame">
    <div class="ex-texture" aria-hidden="true">${['idea','progetto','preventivo'].map((key,i)=>campaignPicture('step-'+key,'alt="" loading="lazy" decoding="async"'+(i?' hidden':''))).join('')}</div>
    <p class="ex-overline">${t('Piano di partenza','Starting plan')}</p>
    <h3 id="ex-plan-name">${first.plan}</h3>
    <div class="ex-response" aria-live="polite" aria-atomic="true">
     <p id="ex-scope">${first.first}</p>
     <p id="ex-deadline"></p>
     <p class="ex-bring"><b>${t('Da preparare','What to prepare')}</b> <span>${first.bring}</span></p>
    </div>
    <div id="ex-example" hidden><span></span><button aria-label="${t('Rimuovi riferimento','Remove example')}">×</button></div>
    <div class="ex-contact">
     <a class="ex-button" id="ex-wa" target="_blank" rel="noopener noreferrer" href="https://wa.me/${escape(contact.whatsapp)}">WhatsApp <span class="ex-tip" aria-hidden="true"></span></a>
     <a class="ex-link brief-proposal" href="mailto:${escape(contact.email)}">Email <span class="ex-tip" aria-hidden="true"></span></a>
    </div>
    <p class="ex-consent">${t('Apri una bozza e decidi tu se inviarla. Tempi e costi vanno confermati con lo studio.','You decide whether to send the draft. Timing and prices need confirmation from the studio.')}</p>
   </div>
   <div class="ex-exports" hidden><button type="button" id="ex-copy-plan">${t('Copia richiesta','Copy enquiry')}</button><button type="button" id="ex-print">${t('Stampa o salva PDF','Print or save PDF')}</button></div>
   <div class="ex-manual" hidden><textarea readonly aria-label="${t('Testo da copiare','Text to copy')}"></textarea></div>
 </section>`
}
export function reference(){
 return `<div class="page-width ex-reference" hidden><button type="button" id="ex-reference-btn"></button><a href="#piano" class="ex-link" data-jump="piano">${ask}</a></div>`
}

