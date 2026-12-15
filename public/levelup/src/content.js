import { photoURL } from '../../js/campaign-images.mjs';
import { isEnglish, translator, localPath } from '../../js/lang.mjs';

// English pages read the same content through the dictionary in strings-en.js.
const { localize, t } = translator(isEnglish ? (await import('./strings-en.js')).dictionary : null);

export const START_URL = localPath('/start/');
export const SERVICES_URL = localPath('/services/');

export const benefits = localize([
  { id: 'web', domain: 'WEB DESIGN', title: ['Un sito che', 'parla di te.'], copy: 'Racconta ciò che fai.\nSemplifica il prossimo passo.', asset: 'domain-web', alt: 'Portatile, tablet e smartphone mostrano Hyper nelle viste responsive del configuratore Knives.' },
  { id: '3d', domain: '3D DESIGN', title: ['Ogni dettaglio,', 'da esplorare.'], copy: 'Dai forma ai tuoi prodotti.\nEsplorali da ogni angolo.', asset: 'domain-3d', alt: 'I componenti di Hyper sul pavimento dello studio, tra la trama del wireframe e le superfici opache del matcap.' },
  { id: 'video', domain: 'VIDEO', title: ['La tua storia,', 'in movimento.'], copy: 'Dai ritmo al tuo messaggio.\nDal primo all’ultimo frame.', asset: 'domain-video', alt: 'Lo spot Memento Food nel player di un monitor di montaggio. Sotto il fotogramma del panino si vedono i tagli delle clip, la testina di riproduzione e le tracce audio.' },
  { id: 'visual', domain: 'VISUAL', title: ['Immagini che', 'parlano per te.'], copy: 'Mostra ciò che ti distingue.\nCon luce e dettagli.', asset: 'domain-visual', alt: 'Lo scatto finale del set Auren. La luce attraversa il flacone ambrato accanto al petalo e al marchio Memento.' },
  { id: 'design', domain: 'DESIGN', title: ['Il tuo messaggio', 'prende forma.'], copy: 'Dai ordine alle tue idee.\nDal digitale alla stampa.', asset: 'domain-design', alt: 'Il menù a spirale di Via Roma aperto sulla doppia pagina Le Audaci, con i nomi delle pizze, gli ingredienti, i prezzi e la fotografia originali.' },
  { id: 'branding', domain: 'BRANDING', title: ['Un’identità', 'che si riconosce.'], copy: 'Il carattere del tuo brand.\nSu carta e schermo.', asset: 'domain-branding', alt: 'Carta intestata, cartellina, biglietti, dispositivi e campioni del coordinato Memento sul piano scuro.' },
]);

export const serviceUrl = item => `${SERVICES_URL}#${item.id}`;

export const visions = localize([
  {
    "id": "auren",
    "project": "Auren",
    "before": "Schizzo a matita",
    "after": "Immagine di campagna",
    "title": "Il tuo prodotto, protagonista.",
    "copy": "Il suo valore, nei materiali e nei dettagli.",
    "alt": "La boccetta Auren in vetro ambrato, in piedi accanto al packaging e a una foglia di bergamotto. Il confronto rivela i contorni a matita bianca e il render finale."
  },
  {
    "id": "viaroma",
    "project": "Pizzeria Via Roma",
    "before": "Griglia di impaginazione",
    "after": "Menù brandizzato",
    "title": "La tua identità, ovunque.",
    "copy": "Un solo stile, dalla carta allo schermo.",
    "alt": "Il menù aperto di Pizzeria Via Roma e la sua versione su smartphone. I riquadri di impaginazione corrispondono alle aree del progetto finito."
  },
  {
    "id": "mmt",
    "project": "MementoSL · Footwear",
    "before": "Matcap",
    "after": "Showroom digitale",
    "title": "La tua collezione, da scoprire.",
    "copy": "Esplora i prodotti prima di averli davanti.",
    "alt": "I tre modelli HYQOS, LVX e MUL4 di Memento SL visti di tre quarti. Il confronto passa dal matcap uniforme ai materiali della collezione."
  }
]);

export const steps = localize([
  {
    "id": "idea",
    "title": "Capiamo il tuo obiettivo.",
    "lead": "Da dove parti, dove vuoi arrivare.\nCominciamo da qui.",
    "alt": "Sottili lastre traslucide sovrappongono le loro incisioni attorno a un punto di vetro ambrato."
  },
  {
    "id": "progetto",
    "title": "Definiamo il progetto.",
    "lead": "Scegliamo insieme cosa realizzare.\nE come farlo funzionare per te.",
    "alt": "Fogli di progetto traslucidi sovrappongono griglia, impaginazione e campione colore."
  },
  {
    "id": "preventivo",
    "title": "Prepariamo l’offerta.",
    "lead": "Attività, tempi e costi.\nTutto chiaro, prima di iniziare.",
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

// The dock crops to the glass edge. The player shows the complete icon photograph.
export function experienceArt(id) {
  const icon = photoURL(id, 'icons');
  const small = photoURL(id + '-640', 'icons');
  const source = photoURL(id + '-1254', 'icons');
  return {icon, source, srcset: `${small} 640w, ${source} 1254w`};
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
