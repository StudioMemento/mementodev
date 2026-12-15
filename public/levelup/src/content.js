import { photoURL } from '../../js/campaign-images.mjs';
import { isEnglish, translator, localPath } from '../../js/lang.mjs';

// English pages read the same content through the dictionary in strings-en.js.
const { localize, t } = translator(isEnglish ? (await import('./strings-en.js')).dictionary : null);

export const START_URL = localPath('/start/');
export const SERVICES_URL = localPath('/services/');

export const benefits = localize([
  { id: 'web', domain: 'WEB DESIGN', title: ['Un sito che', 'parla di te.'], copy: 'Racconta ciò che fai.\nSemplifica il prossimo passo.', asset: 'domain-web-0063a6333', alt: 'Il sito FORM su laptop, tablet e smartphone.' },
  { id: '3d', domain: '3D DESIGN', title: ['Ogni dettaglio,', 'da esplorare.'], copy: 'Dai forma ai tuoi prodotti.\nEsplorali da ogni angolo.', asset: 'domain-3d-0f0f80d93', alt: 'Tomaia, sottopiede e suola della sneaker FORM in vista esplosa.' },
  { id: 'video', domain: 'VIDEO', title: ['La tua storia,', 'in movimento.'], copy: 'Dai ritmo al tuo messaggio.\nDal primo all’ultimo frame.', asset: 'domain-video-9306f153c', alt: 'Lo spot di un burger sulla timeline di montaggio.' },
  { id: 'visual', domain: 'VISUAL', title: ['Immagini che', 'parlano per te.'], copy: 'Mostra ciò che ti distingue.\nCon luce e dettagli.', asset: 'domain-visual-fcbb6f8e0', alt: 'Auren, vetro ambrato e iris viola su roccia vulcanica.' },
  { id: 'design', domain: 'DESIGN', title: ['Il tuo messaggio', 'prende forma.'], copy: 'Dai ordine alle tue idee.\nDal digitale alla stampa.', asset: 'domain-design-9f94c269d', alt: 'Menù stampato su carta nera con dettagli in oro.' },
  { id: 'branding', domain: 'BRANDING', title: ['Un’identità', 'che si riconosce.'], copy: 'Il carattere del tuo brand.\nSu carta e schermo.', asset: 'domain-branding-492ccb507', alt: 'Identità coordinata su carta intestata, cartellina e biglietti.' },
]);

export const serviceUrl = item => `${SERVICES_URL}#${item.id}`;

export const visions = localize([
  {
    "id": "auren",
    "project": "Auren",
    "before": "Schizzo a matita",
    "after": "Immagine di campagna",
    "title": "Dal disegno al lancio.",
    "copy": "Un’unica direzione per confezione e campagna.",
    "alt": "Dallo schizzo a matita al lancio di Auren tra vetro e riflessi dorati."
  },
  {
    "id": "food",
    "project": "Memento Food",
    "before": "Griglia di impaginazione",
    "after": "Menù brandizzato",
    "title": "Porta il menù in tasca.",
    "copy": "Lo stesso piatto sulla carta e sul telefono.",
    "alt": "Il menù di Memento Food passa dalla carta al telefono."
  },
  {
    "id": "mmt",
    "project": "MementoSL · Footwear",
    "before": "Matcap",
    "after": "Showroom digitale",
    "title": "Lancia la collezione.",
    "copy": "Da un modello 3D a un catalogo di varianti.",
    "alt": "Dai modelli in argilla digitale alla campagna della collezione di scarpe."
  }
]);

export const steps = localize([
  {
    "id": "idea",
    "title": "Cosa vuoi ottenere?",
    "lead": "Su quale risultato vuoi concentrare il prossimo investimento?",
    "alt": "Sottili lastre traslucide sovrappongono le loro incisioni attorno a un punto di vetro ambrato."
  },
  {
    "id": "progetto",
    "title": "Quando vuoi partire?",
    "lead": "Qual è la prima data importante per la tua attività?",
    "alt": "Fogli di progetto traslucidi sovrappongono griglia, impaginazione e campione colore."
  },
  {
    "id": "preventivo",
    "title": "Quanto vuoi investire?",
    "lead": "Scegli una fascia, anche indicativa.",
    "alt": "Una cartellina su misura raccoglie le prove di campagna Auren, il prospetto dell’offerta e i campioni dei materiali."
  }
]);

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
    icon: '/levelup/assets/icons/' + id + '.svg?v=23',
    source: photoURL(id + '-wide','preview'),
    desk: photoURL(id + '-desk','preview'),
    phone: photoURL(id + '-phone','preview'),
    mid: photoURL(id + '-mid','preview'),
    srcset: photoURL(id + '-tall','preview')
  };
}

export function contactUrl(experience) {
  const url = new URL(START_URL,location.origin);
  url.searchParams.set('from', 'levelup');
  if (experience) {
    url.searchParams.set('experience', experience.id);
    url.searchParams.set('idea', isEnglish ? `I'm interested in an experience like ${experience.title}.` : `Mi interessa un’esperienza come ${experience.title}.`);
  }
  return url.href;
}
