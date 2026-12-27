import { photoURL, levelUpCover } from '../../js/campaign-images.mjs';
import { isEnglish, translator, localPath } from '../../js/lang.mjs';

// English pages read the same content through the dictionary in strings-en.js.
const { localize, t } = translator(isEnglish ? (await import('./strings-en.js')).dictionary : null);

export const START_URL = localPath('/start/');
export const SERVICES_URL = localPath('/services/');

export const benefits = localize([
  { id: 'web', domain: 'WEB DESIGN', title: ['Un sito che', 'parla di te!'], copy: 'Chi ti cerca scopre cosa fai.\nE sa subito come contattarti.', asset: levelUpCover, alt: 'Interfacce in vetro si adattano a tre schermi.' },
  { id: '3d', domain: '3D DESIGN', title: ['Ogni dettaglio,', 'da esplorare!'], copy: 'Il tuo prodotto in 3D.\nDa girare, provare, personalizzare.', asset: 'domain-3d-28', alt: 'Una sneaker passa dalla rete di poligoni al materiale finito.' },
  { id: 'video', domain: 'VIDEO', title: ['La tua storia,', 'in movimento!'], copy: 'Scegliamo il ritmo e le immagini.\nDalla prima scena al montaggio.', asset: 'domain-video-28', alt: 'Fotogrammi in vetro attraversati da un’onda di luce.' },
  { id: 'visual', domain: 'VISUAL', title: ['Immagini che', 'parlano per te!'], copy: 'Scegliamo la luce e il punto di vista.\nTu scegli cosa raccontare.', asset: 'domain-visual-28', alt: 'Le lenti di un obiettivo scompongono la luce.' },
  { id: 'design', domain: 'DESIGN', title: ['Il tuo messaggio', 'prende forma!'], copy: 'Uniamo colori, caratteri e immagini.\nDal manifesto alla confezione.', asset: 'domain-design-28', alt: 'Il simbolo Memento scomposto in griglia, tracciati e metallo.' },
  { id: 'branding', domain: 'BRANDING', title: ['Un’identità,', 'che si riconosce!'], copy: 'Sviluppiamo il carattere del tuo brand.\nDal cartaceo al digitale.', asset: 'domain-branding-28', alt: 'Il simbolo Memento su un coordinato di carte e lastre traslucide.' },
]);

export const serviceUrl = item => `${SERVICES_URL}#${item.id}`;

// Public production aliases. No preview deployment URLs or legacy Memento routes.
export const experiences = localize([
  { id: 'viaroma', title: 'ViaRoma', categories: ['Menù interattivo', 'Vetrina digitale'], url: 'https://pizzeriaviaroma.vercel.app/' },
  { id: 'knives', title: 'Knives', categories: ['Showroom digitale', 'Configuratore 3D'], url: 'https://knives.vercel.app/' },
  { id: 'auren', title: 'Auren', categories: ['Esperienza digitale', 'Landing page'], url: 'https://mementoauren.vercel.app/' },
  { id: 'food', title: 'Food', categories: ['Vetrina digitale', 'Menù interattivo'], url: 'https://mementofood.vercel.app/' },
  { id: 'gamma', title: 'Metaverse', categories: ['Vetrina digitale', 'Showroom digitale'], url: 'https://mementosl.vercel.app/' },
  { id: 'elite', title: 'Elite', categories: ['Vetrina digitale', 'Landing page'], url: 'https://mementoelite.vercel.app/' },
  { id: 'fashion', title: 'Fashion', categories: ['Ecommerce', 'Vetrina digitale'], url: 'https://mementofashion.vercel.app/' },
  { id: 'productvis', title: 'ProductVis', categories: ['Player 3D', 'Configuratore 3D'], url: 'https://productvis.vercel.app/' },
]);

// Actual viewport captures. The player chooses the crop using the panel aspect.
export function experienceArt(id) {
  return {
    icon: '/levelup/assets/icons/' + id + '.webp?v=29',
    source: photoURL(id + '-wide','preview'),
    desk: photoURL(id + '-desk','preview'),
    phone: photoURL(id + '-phone','preview'),
    mid: photoURL(id + '-mid','preview'),
    srcset: photoURL(id + '-tall','preview')
  };
}

export function contactUrl(experience) {
  const url = new URL(START_URL,(!location.origin||location.origin==='null')?'https://mementostudio.it':location.origin);
  url.searchParams.set('from', 'levelup');
  if (experience) {
    url.searchParams.set('experience', experience.id);
    url.searchParams.set('idea', isEnglish ? `I'm interested in an experience like ${experience.title}.` : `Mi interessa un’esperienza come ${experience.title}.`);
  }
  return url.href;
}
