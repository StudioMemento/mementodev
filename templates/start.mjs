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

const places = [
  {title:'Maniago', image:'maniago'},
  {title:'Pordenone', image:'friuli', view:'provincia'},
  {title:'Friuli Venezia Giulia', image:'friuli'},
  {title:'Italia', image:'italia'},
  {title:'Pianeta Terra', image:'terra', note:'Il terzo pianeta dal Sole.'},
  {title:'Via Lattea', image:'galassia', note:'Alla prossima stella, gira a destra.'},
];

function entrance(data) {
  const title = [data.addressLine,...places.map(x=>x.title)]
  const arrow=(direction,number,label)=>`<button hidden type="button" class="rail-arrow" data-step="${number}" aria-controls="mm-map-link" aria-label="${label}">${chevronMark(direction,'location-arrow')}</button>`
  const pin = `<span class="star-pin" aria-hidden="true"><span>Piazza Trento, 12</span><svg viewBox="0 0 24 32"><path fill="#ed4939" d="M12 32C10 22 2 17 2 11a10 10 0 1 1 20 0c0 6-8 11-10 21Z"/><circle cx="12" cy="11" r="4" fill="#922e24"/></svg></span>`
  return `<div class="location-tour" role="region" aria-roledescription="carosello" aria-labelledby="location-title">
    <div class="location-window">
      <a class="location-card cut-frame mm-tab" id="mm-map-link" href="${escape(data.mapsUrl)}" aria-label="Apri in Google Maps: ${escape(data.addressLine)}, ${escape(data.addressCity)}. Lunedì – venerdì, 14:00 – 18:00."${external}>
        <span class="location-scene is-current" data-place="studio">
          <picture class="location-photo">
            <img src="${photo('ingresso/vetrina',1535)}" srcset="${srcset('ingresso/vetrina',[640,1024,1535])}" sizes="${sizes.location}" width="1535" height="1025" alt="La vetrata di Memento in Piazza Trento a Maniago, illuminata dal sole della sera" decoding="async" fetchpriority="low" draggable="false">
          </picture>
          <span class="location-glass" aria-hidden="true"></span>
          <span class="location-details">
            <span class="location-fact"><strong>${escape(data.addressLine)}</strong><span>${escape(data.addressCity)}</span></span>
            <span class="location-fact"><strong><time datetime="14:00">14:00</time> – <time datetime="18:00">18:00</time></strong><span>Lunedì – Venerdì</span></span>
          </span>
        </span>
        ${places.map(({title,image,view,note})=>`<span class="location-scene" data-place="${view||image}" aria-hidden="true">
          <span class="atlas"><img class="mm-true-colour" data-src="${photos}/luoghi/${image}-40.webp" alt="" draggable="false" decoding="async">${image==='galassia'?pin:''}</span>
          <span class="location-glass" aria-hidden="true"></span>
          <span class="location-caption"><strong>${title}</strong>${note?`<span>${note}</span>`:''}</span>
          ${image==='galassia'?'':'<span class="location-source">Google Maps</span>'}
        </span>`).join('')}
      </a>
      ${arrow('left',-1,'Vista precedente')}${arrow('right',1,'Vista successiva')}
    </div>
    <div class="location-levels" role="group" aria-label="Scegli la distanza" hidden>
      ${title.map((text,i)=>`<button type="button" aria-controls="mm-map-link" aria-label="${escape(text)}" title="${escape(text)}" aria-pressed="${i===0}"><i></i></button>`).join('')}
    </div>
    <span class="mm-sr location-status" aria-live="polite" aria-atomic="true"></span>
  </div>`
}

export function startPage(data, footer) {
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
      <section class="location-section content-width" aria-labelledby="location-title"><h2 class="mm-chapter mm-type" data-fit id="location-title"><span class="chapter-phrase"><span>Siamo qui!</span></span></h2>${entrance(data)}</section>
      <section class="faq-section content-width" id="faq" aria-labelledby="faq-title">
        <h2 class="mm-chapter mm-type" data-fit id="faq-title"><span class="chapter-phrase"><span>Domande</span> <span>frequenti</span></span></h2>
        ${faq}
      </section>
      <div class="start-ending"><nav class="explore-section content-width" aria-label="Esplora Memento"><a class="explore-link mm-type" id="mm-explore" data-mm-ink-block href="${escape(data.hubUrl)}" aria-label="Continua il viaggio"><span class="explore-words"><span class="explore-line">Continua</span> <span class="explore-line">il viaggio</span></span><span class="explore-chevron" aria-hidden="true"></span></a></nav>${footer}</div>
    </main>`;
}
