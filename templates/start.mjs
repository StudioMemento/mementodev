const escape = text => String(text).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const external = ' target="_blank" rel="noopener noreferrer"';
import { chevronGlow } from '../public/js/interface-icons.mjs';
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

function entrance(data) {
  return `<a class="location-card cut-frame mm-tab" id="mm-map-link" href="${escape(data.mapsUrl)}" aria-label="Apri in Google Maps: ${escape(data.addressLine)}, ${escape(data.addressCity)}. Lunedì – venerdì, 14:00 – 18:00."${external}>
    <picture class="location-photo">
      <img src="${photo('ingresso/vetrina',1535)}" srcset="${srcset('ingresso/vetrina',[640,1024,1535])}" sizes="${sizes.location}" width="1535" height="1025" alt="La vetrata di Memento in Piazza Trento a Maniago, illuminata dal sole della sera" decoding="async" fetchpriority="low">
    </picture>
    <span class="location-glass" aria-hidden="true"></span>
    <span class="location-details">
      <span class="location-fact"><strong>${escape(data.addressLine)}</strong><span>${escape(data.addressCity)}</span></span>
      <span class="location-fact"><strong><time datetime="14:00">14:00</time> – <time datetime="18:00">18:00</time></strong><span>Lunedì – Venerdì</span></span>
    </span>
  </a>`;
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
  const faqPhotos = data.questions.map((q,i) => `<img class="faq-photo mm-true-colour${i===0?' is-active':''}" data-question="${escape(q.id)}" src="${photo('faq/sketch-'+q.image,512)}" srcset="${srcset('faq/sketch-'+q.image,[512,1080])}" sizes="${sizes.faq}" width="1080" height="1080" alt="" loading="lazy" decoding="async">`).join('');
  const questions = data.questions.map((q,i) => `<details class="faq-item" name="faq" id="faq-${escape(q.id)}"${i===0?' open':''}>
    <summary>${disclosure}<span>${escape(q.q)}</span></summary><p class="faq-answer">${escape(q.a)}</p></details>`).join('');
  // The overlapping answer measures keep native disclosures steady at any font size, including before scripts load.
  const faqMeasure = `<div class="faq-measure" aria-hidden="true" inert>
    ${data.questions.map(({q}) => `<span class="faq-question-size" data-copy="${escape(q)}"></span>`).join('')}
    <div class="faq-answer-sizes">${data.questions.map(({a}) => `<span class="faq-answer" data-copy="${escape(a)}"></span>`).join('')}</div>
  </div>`;
  return `<a class="skip-link" href="#contatti">Vai ai contatti</a>
    <main id="start"><header class="hero content-width" aria-labelledby="start-title"><h1 class="mm-sr" id="start-title">Contatti e sede di Memento Design Studio a Maniago</h1><p class="hero-title mm-type" lang="en" aria-hidden="true"><span class="hero-line">LET’S WORK</span> <span class="hero-line">TOGETHER</span></p></header>
      <section class="contact-section content-width" id="contatti" tabindex="-1" aria-labelledby="contact-title"><h2 class="mm-sr" id="contact-title">Contatti</h2>
        <div class="email-grid">${primary.map(contactCard).join('')}</div><nav class="channels" aria-label="Altri modi per contattarci">${channels.map(contactCard).join('')}</nav>
      </section>
      <section class="location-section content-width" aria-labelledby="location-title"><div class="mm-section-heading"><h2 class="mm-section-title mm-type" id="location-title">Siamo qui</h2></div>${entrance(data)}</section>
      <section class="faq-section content-width" id="faq" aria-labelledby="faq-title"><div class="faq-panel mm-tab"><span class="faq-paper cut-frame" aria-hidden="true"></span>
        <div class="faq-visual" aria-hidden="true">${faqPhotos}</div><h2 class="faq-title mm-type" id="faq-title">Domande frequenti</h2><div class="faq-list"><div class="faq-items">${questions}</div>${faqMeasure}</div>
      </div></section>
      <div class="start-ending"><nav class="explore-section content-width" aria-label="Esplora Memento"><a class="explore-link mm-type" id="mm-explore" data-mm-ink-block href="${escape(data.hubUrl)}" aria-label="Continua il viaggio"><span class="explore-words"><span class="explore-line">CONTINUA</span> <span class="explore-line">IL VIAGGIO</span></span><span class="explore-chevron" aria-hidden="true"></span></a></nav>${footer}</div>
    </main>`;
}
