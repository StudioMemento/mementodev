const escape = text => String(text).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const external = ' target="_blank" rel="noopener noreferrer"';
import { chevronGlow, chevronMark } from '../public/js/interface-icons.mjs';
const corner = chevronGlow('open-chevron') + '<span class="open-chevron mm-ink-mark" aria-hidden="true"></span>';
const disclosure = '<span class="faq-chevron mm-ink-mark" aria-hidden="true"></span>';
const photos = '/start/assets';
const sizes = {
  primary: '(max-width:767px) 40vw, (max-width:1279px) 35vw, (min-width:1600px) and (min-aspect-ratio:21/10) 20vw, 30vw',
  social: '(max-width:767px) 40vw, (max-width:1023px) 35vw, (max-width:1279px) 17.5vw, (min-width:1600px) and (min-aspect-ratio:21/10) 10vw, 15vw',
  faq: '(max-width:599px) 80vw, (max-width:1279px) 40vw, (min-width:1600px) and (min-aspect-ratio:21/10) 23vw, 35vw',
  location: '(max-width:767px) 80vw, (max-width:1279px) 70vw, (min-width:1600px) and (min-aspect-ratio:21/10) 40vw, 60vw',
};
const photo = (name, width) => `${photos}/${name}-${width}.webp`;
const srcset = (name, widths) => widths.map(w => `${photo(name, w)} ${w}w`).join(', ');

function contactCard({id, image, url, label, access, primary = false}) {
  const file = 'contatti/vetro-' + image;
  const widths = primary ? [736, 1472] : [448, 896];
  const display = primary ? sizes.primary : sizes.social;
  const square = primary ? `<source media="(max-width:767px)" width="864" height="864" srcset="${srcset(file+'-square', [448,864])}" sizes="${display}">` : '';
  const text = image === 'email' ? escape(label).replace('@', '@<wbr>') : escape(label);
  return `<a class="contact-card ${primary?'email-card':'channel'} cut-frame mm-tab" id="${id}" href="${escape(url)}" aria-label="${escape(access)}"${primary?'':external}>
    <picture>${square}<img class="contact-photo" src="${photo(file,widths[0])}" srcset="${srcset(file,widths)}" sizes="${display}" width="${widths[1]}" height="${primary?widths[1]/2:widths[1]}" alt="" decoding="async"${primary?'':' loading="lazy"'}></picture>
    <span class="card-legibility" aria-hidden="true"></span><span class="contact-title mm-type"${image==='email'?' id="mm-email-project"':''}>${text}</span>${corner}</a>`;
}

import places from './atlas.json' with {type:'json'}

// Fixed-centre Web Mercator views. Each asset spans 1700 × 1000 map units.
// Labels remain vector text, so they read clearly even on small displays.
function entrance(data,t) {
  function scene({title,id,points,span,scale,km},index){
    return `<span class="location-scene${index===0?' is-current':''}" data-place="${id}" aria-hidden="${index!==0}">
      <span class="atlas">
        <img class="mm-true-colour" ${index?'data-src':'loading="lazy" src'}="${photos}/atlante/${id}-42.webp" width="2040" height="1200" alt="" decoding="async" draggable="false">
        ${points.map(([label,x,y])=>`<span class="atlas-town${x<470||x>1255||(y>800&&id!=='piazza')?' is-wide':''}${x<850?' is-west':''}" style="left:${x/17}%;top:${y/10}%">${escape(t(label))}</span>`).join('')}
      </span>
      <span class="atlas-title">${escape(t(title))}</span>
      <span class="atlas-scale" style="--scale:${(km/span*100).toFixed(4)}cqh">${escape(t(scale))}</span>
    </span>`
  }
  const arrow=(direction,number,label)=>`<button type="button" class="atlas-key" data-step="${number}" aria-controls="mm-atlas" aria-label="${label}">${chevronMark(direction,'atlas-arrow')}</button>`
  return `<a class="location-card cut-frame mm-tab" id="mm-map-link" href="${escape(data.mapsUrl)}" aria-label="Apri in Google Maps: ${escape(data.addressLine)}, ${escape(data.addressCity)}. Lunedì – venerdì, 14:00 – 18:00."${external}>
        <picture class="location-photo">
          <img src="${photo('ingresso/vetrina',1535)}" srcset="${srcset('ingresso/vetrina',[640,1024,1535])}" sizes="${sizes.location}" width="1535" height="1025" alt="La vetrata di Memento in Piazza Trento a Maniago, illuminata dal sole della sera" decoding="async" fetchpriority="low" draggable="false">
        </picture>
        <span class="location-glass" aria-hidden="true"></span>
        <span class="location-details">
          <span class="location-fact"><strong>${escape(data.addressLine)}</strong><span>${escape(data.addressCity)}</span></span>
          <span class="location-fact"><strong><time datetime="14:00">14:00</time> – <time datetime="18:00">18:00</time></strong><span>Lunedì – Venerdì</span></span>
        </span>
      </a>
  <div class="location-tour" role="region" aria-label="Mostra il percorso sulla mappa">
    <a class="atlas-window cut-frame" id="mm-atlas" href="${escape(data.mapsUrl)}" aria-label="Apri la posizione dello studio"${external}>
      ${places.map(scene).join('')}
      <span class="atlas-pin" aria-hidden="true"><i></i></span>
      <span class="atlas-north" aria-hidden="true"><svg viewBox="0 0 24 30" fill="currentColor"><path d="M12 2 22 28 12 22 2 28ZM12 9v10.5l5 3Z" fill-rule="evenodd"/></svg></span>
      <span class="atlas-address">${escape(data.addressLine)}<br>Maniago</span>
    </a>
    <div class="atlas-deck" hidden>
      <button type="button" class="atlas-play" aria-label="Avvia lo zoom" aria-controls="mm-atlas" aria-pressed="false">
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path class="atlas-go" d="M6 3.5 21 12 6 20.5Z"/><path class="atlas-pause" d="M5 4H10V20H5ZM14 4H19V20H14Z"/></svg>
      </button>
      ${arrow('left',-1,'Vista precedente')}
      <span class="atlas-track">
       <i aria-hidden="true"></i>
       <span aria-hidden="true">${places.map(()=>'<b></b>').join('')}</span>
       <input type="range" min="0" max="${places.length-1}" step="1" value="0" aria-label="Imposta la scala della mappa" aria-controls="mm-atlas">
      </span>
      ${arrow('right',1,'Vista successiva')}
    </div>
    <span class="mm-sr location-status" aria-live="polite" aria-atomic="true"></span>
    <div class="atlas-sources"><a href="https://www.openstreetmap.org/copyright"${external}>© OpenStreetMap</a> · <a href="https://openfreemap.org/"${external}>OpenFreeMap</a> · <a href="https://openmaptiles.org/"${external}>© OpenMapTiles</a> · <a href="${photos}/atlante/credits.txt"${external}>Dati cartografici</a></div>
  </div>`
}

export function startPage(data, footer, t=x=>x) {
  const primary = [
    {id:'mm-email-studio',image:'email',url:'mailto:'+data.email,label:data.email,access:'Scrivi a '+data.email,primary:true},
    {id:'mm-phone-link',image:'telefono',url:'tel:'+data.phone,label:data.phoneLabel,access:'Chiama '+data.phoneLabel,primary:true}
  ];
  const channels = [
    {id:'mm-facebook-link',image:'facebook',url:data.facebookUrl,label:'Facebook',access:'Apri la pagina Facebook di Memento Studio'},
    {id:'mm-whatsapp-link',image:'whatsapp',url:'https://wa.me/'+data.whatsapp+'?text='+encodeURIComponent(data.whatsappMessage),label:'WhatsApp',access:'Scrivici su WhatsApp'},
    {id:'mm-instagram-link',image:'instagram',url:data.instagramUrl,label:'Instagram',access:'Apri il profilo Instagram di Memento Studio'},
    {id:'mm-fiverr-link',image:'fiverr',url:data.fiverrUrl,label:'Fiverr',access:'Apri il profilo Fiverr di Memento Studio'}
  ];
  const groups = ['Lo studio','Il progetto','Tempi e costi'];
  const faq = groups.map((title,index)=>{
    const items=data.questions.slice(index*4,index*4+4);
    const faqPhotos = items.map((q,i) => `<img class="faq-photo mm-true-colour${i===0?' is-active':''}" data-question="${escape(q.id)}" src="${photo('faq/sketch-'+q.image,512)}" srcset="${srcset('faq/sketch-'+q.image,[512,1080])}" sizes="${sizes.faq}" width="1080" height="1080" alt="" loading="lazy" decoding="async">`).join('');
    const questions = items.map((q,i) => `<details class="faq-item" name="faq-${index}" id="faq-${escape(q.id)}"${i===0?' open':''}>
      <summary>${disclosure}<span>${escape(q.q)}</span></summary><p class="faq-answer">${escape(q.a)}</p></details>`).join('');
    // The overlapping answer measures keep native disclosures steady at any font size, including before scripts load.
    const faqMeasure = `<div class="faq-measure" aria-hidden="true" inert>
      ${items.map(({q}) => `<span class="faq-question-size" data-copy="${escape(q)}"></span>`).join('')}
      <div class="faq-answer-sizes">${items.map(({a}) => `<span class="faq-answer" data-copy="${escape(a)}"></span>`).join('')}</div>
    </div>`;
    return `<article class="faq-panel mm-tab">
      <span class="faq-paper cut-frame" aria-hidden="true"></span>
      <div class="faq-visual" aria-hidden="true">${faqPhotos}</div>
      <h3 class="faq-title mm-type">${title}</h3>
      <div class="faq-list"><div class="faq-items">${questions}</div>${faqMeasure}</div>
    </article>`;
  }).join('');
  return `<a class="skip-link" href="#contatti">Vai ai contatti</a>
    <main id="start"><header class="hero content-width" aria-labelledby="start-title"><h1 class="mm-sr" id="start-title">Contatti e sede di Memento Design Studio a Maniago</h1><p class="hero-title mm-type" lang="en" aria-hidden="true"><span class="hero-line">Let’s work</span> <span class="hero-line">together!</span></p></header>
      <section class="contact-section content-width" id="contatti" tabindex="-1" aria-labelledby="contact-title"><h2 class="mm-sr" id="contact-title">Contatti</h2>
        <div class="email-grid">${primary.map(contactCard).join('')}</div><nav class="channels" aria-label="Altri modi per contattarci">${channels.map(contactCard).join('')}</nav>
      </section>
      <section class="location-section content-width" aria-labelledby="location-title"><h2 class="mm-chapter mm-type" data-fit id="location-title"><span class="chapter-phrase"><span>Siamo qui!</span></span></h2>${entrance(data,t)}</section>
      <section class="faq-section content-width" id="faq" aria-labelledby="faq-title">
        <h2 class="mm-chapter mm-type" data-fit id="faq-title"><span class="chapter-phrase"><span>Domande</span> <span>frequenti</span></span></h2>
        ${faq}
      </section>
      <div class="start-ending"><nav class="explore-section content-width" aria-label="Esplora Memento"><a class="explore-link mm-type" id="mm-explore" data-mm-ink-block href="${escape(data.hubUrl)}" aria-label="Continua il viaggio"><span class="explore-words"><span class="explore-line">Continua</span> <span class="explore-line">il viaggio</span></span><span class="explore-chevron" aria-hidden="true"></span></a></nav>${footer}</div>
    </main>`;
}
