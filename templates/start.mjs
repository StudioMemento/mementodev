const escape = text => String(text).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const external = ' target="_blank" rel="noopener noreferrer"';
import { projectBrief } from './percorso.mjs';
import { journey } from './journey.mjs';
import { chevronGlow } from '../public/js/interface-icons.mjs';
const corner = chevronGlow('open-chevron') + '<span class="open-chevron mm-ink-mark" aria-hidden="true"></span>';
const disclosure = '<span class="faq-mark" aria-hidden="true"></span>';
const photos = '/start/assets';
const sizes = {
  primary: '(max-width:767px) 40vw, (max-width:1279px) 35vw, (min-width:1600px) and (min-aspect-ratio:21/10) 20vw, 30vw',
  social: '(max-width:767px) 40vw, (max-width:1023px) 35vw, (max-width:1279px) 17.5vw, (min-width:1600px) and (min-aspect-ratio:21/10) 10vw, 15vw',
  faq: '(max-width:767px) 46vw, (max-width:1279px) 32vw, (min-width:1600px) and (min-aspect-ratio:21/10) 18vw, 27vw',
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
          <img src="${photo('ingresso/vetrina',1535)}" srcset="${srcset('ingresso/vetrina',[640,1024,1535])}" sizes="${sizes.location}" width="1535" height="1025" alt="La vetrata di Memento in Piazza Trento a Maniago, illuminata dal sole della sera" decoding="async" fetchpriority="low" draggable="false">
        </picture>
        <span class="location-glass" aria-hidden="true"></span>
        <span class="location-details">
          <span class="location-fact"><strong>${escape(data.addressLine)}</strong><span>${escape(data.addressCity)}</span></span>
          <span class="location-fact"><strong><time datetime="14:00">14:00</time> – <time datetime="18:00">18:00</time></strong><span>Lunedì – Venerdì</span></span>
        </span>
      </a>`
}

// Keep one paper surface for every topic. Each topic remembers its own open question.
function questionsPanel(groups, t) {
  const tabs = groups.map(({id,title}, i) =>
    `<button type="button" class="faq-tab start-key cut-frame" role="tab" id="topic-${id}" aria-selected="${i===0}" aria-controls="answers-${id}" tabindex="${i===0?0:-1}">${escape(title)}</button>`).join('');
  const illustrations = groups.map(({id,image}, i) =>
    `<img class="faq-photo mm-true-colour${i===0?' is-active':''}" data-topic="${id}" src="${photo('faq/'+image,512)}" srcset="${srcset('faq/'+image,[512,1080])}" sizes="${sizes.faq}" width="1080" height="1080" alt="" loading="lazy" decoding="async">`).join('');
  const pages = groups.map(({id,questions}, i) => {
    const items = questions.map((q,j) => `<details class="faq-item" name="faq-${id}" id="faq-${escape(q.id)}"${j===0?' open':''}>
        <summary>${disclosure}<span class="faq-question mm-type">${escape(q.q)}</span></summary>
        <p class="faq-answer">${t(q.a).split('\n').map(line=>`<span>${escape(line)}</span>`).join(' ')}</p>
      </details>`).join('');
    return `<div class="faq-list" role="tabpanel" id="answers-${id}" aria-labelledby="topic-${id}"${i?' hidden':''}>${items}</div>`;
  }).join('');
  return `<article class="faq-panel mm-tab" aria-labelledby="faq-title">
    <span class="faq-paper cut-frame" aria-hidden="true"></span>
    <div class="faq-visual" aria-hidden="true">${illustrations}</div>
    <div class="faq-content">${pages}</div>
  </article>
  <div class="faq-tabs" role="tablist" aria-labelledby="faq-title">${tabs}</div>`;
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
  return `<a class="skip-link" href="#contatti">Vai ai contatti</a>
    <main id="start"><header class="hero content-width" aria-labelledby="start-title"><h1 class="mm-sr" id="start-title">Contatti e sede di Memento Design Studio a Maniago</h1><p class="hero-title mm-type" lang="en" aria-hidden="true"><span class="hero-line">Let’s work</span> <span class="hero-line">together!</span></p></header>
      <section class="contact-section content-width" id="contatti" tabindex="-1" aria-labelledby="contact-title"><h2 class="mm-sr" id="contact-title">Contatti</h2>
        <div class="email-grid">${primary.map(contactCard).join('')}</div><nav class="channels" aria-label="Altri modi per contattarci">${channels.map(contactCard).join('')}</nav>
      </section>
      <section class="location-section content-width" aria-labelledby="location-title"><h2 class="mm-chapter mm-type" data-fit id="location-title"><span class="chapter-phrase"><span>Siamo qui!</span></span></h2>${entrance(data)}
        ${journey()}
      </section>
      ${projectBrief(data, true)}
      <section class="faq-section content-width" id="faq" aria-labelledby="faq-title">
        <h2 class="mm-chapter mm-type" data-fit data-fit-lines="(max-width: 767px) and (min-height: 796px) and (max-aspect-ratio: 47/100)" id="faq-title"><span class="chapter-phrase"><span>Domande</span> <span>frequenti</span></span></h2>
        ${questionsPanel(data.faq, t)}
      </section>
      <div class="start-ending"><nav class="explore-section content-width" aria-label="Esplora Memento"><a class="explore-link mm-type" id="mm-explore" data-mm-ink-block href="${escape(data.hubUrl)}" aria-label="Continua il viaggio"><span class="explore-words"><span class="explore-line">Continua</span> <span class="explore-line">il viaggio</span></span><span class="explore-chevron" aria-hidden="true"></span></a></nav>${footer}</div>
    </main>`;
}
