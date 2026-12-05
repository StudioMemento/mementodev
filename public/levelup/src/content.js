export const START_URL = '/start/';
export const SERVICES_URL = '/services/';

export const benefits = [
  { id: 'web', domain: 'WEB DESIGN', title: ['Un sito che parla di te.'], copy: 'Racconta ciò che fai.\nRendi semplice il prossimo passo.', asset: 'assets/r48/web.webp', alt: 'Postazione web illuminata sul banco dello studio' },
  { id: '3d', domain: '3D DESIGN', title: ['Ogni dettaglio, da esplorare.'], copy: 'Dai forma ai tuoi prodotti.\nLasciali scoprire, ruotare, personalizzare.', asset: 'assets/r48/3d.webp', alt: 'Materiali e geometrie su un piano di lavoro' },
  { id: 'video', domain: 'VIDEO', title: ['La tua storia, in movimento.'], copy: 'Dai ritmo al tuo messaggio.\nDal primo sguardo all’ultimo frame.', asset: 'assets/r48/video.webp', alt: 'Cinepresa e ciak nella luce di un set' },
  { id: 'visual', domain: 'VISUAL', title: ['Immagini che parlano per te.'], copy: 'Mostra ciò che ti distingue.\nCon luce, atmosfera e dettagli.', asset: 'assets/r48/visual.webp', alt: 'Set fotografico con luce radente su materiali e oggetti' },
  { id: 'design', domain: 'DESIGN', title: ['Il tuo messaggio prende forma.'], copy: 'Dai ordine alle tue idee.\nGrafiche chiare, dal digitale alla stampa.', asset: 'assets/r48/design.webp', alt: 'Tavole impaginate, carta e campioni sul banco' },
  { id: 'branding', domain: 'BRANDING', title: ['Un’identità che si riconosce.'], copy: 'Esprimi il carattere del tuo brand.\nCon coerenza, in ogni incontro.', asset: 'assets/r48/branding.webp', alt: 'Confezioni e materiali coordinati in studio' },
];

export const serviceUrl = item => `${SERVICES_URL}#${item.id}`;

export const visions = [
  { id: 'product', title: ['Il tuo prodotto, protagonista.'], copy: 'Il suo valore, nei materiali e nei dettagli.', alt: 'Cuffie premium con materiali e dettagli di prodotto', before: 'assets/r48/product-before.webp', after: 'assets/r48/product-after.webp' },
  { id: 'brand', title: ['La tua identità, ovunque.'], copy: 'Un solo stile, dal packaging allo schermo.', alt: 'Packaging per caffetteria e pagina mobile con la stessa composizione grafica', before: 'assets/r48/brand-before.webp', after: 'assets/r48/brand-after.webp' },
  { id: 'collection', title: ['La tua collezione, da scoprire.'], copy: 'Esplora i prodotti prima di averli davanti.', alt: 'Poltrona, lampada e catalogo digitale della collezione', before: 'assets/r48/collection-before.webp', after: 'assets/r48/collection-after.webp' },
];

export const steps = [
  { number: '01', title: ['Capiamo', 'il tuo obiettivo.'], copy: 'Da dove parti, dove vuoi arrivare.\nCominciamo da qui.', asset: 'assets/matrix/v09/step-idea.webp' },
  { number: '02', title: ['Definiamo', 'il progetto.'], copy: 'Scegliamo insieme cosa realizzare.\nE come farlo funzionare per te.', asset: 'assets/matrix/v09/step-project.webp' },
  { number: '03', title: ['Prepariamo', 'l’offerta.'], copy: 'Attività, tempi e costi.\nTutto chiaro, prima di iniziare.', asset: 'assets/matrix/v09/step-offer.webp' },
];

// Public production aliases. No preview deployment URLs or legacy Memento routes.
export const experiences = [
  { id: 'food', title: 'Memento Food', categories: ['Vetrina digitale', 'Menù interattivo'], asset: 'assets/matrix/heroes/food.webp', url: 'https://mementofood.vercel.app/' },
  { id: 'viaroma', title: 'Pizzeria Via Roma', categories: ['Menù interattivo', 'Vetrina digitale'], asset: 'assets/matrix/heroes/viaroma.webp', url: 'https://pizzeriaviaroma.vercel.app/' },
  { id: 'elite', title: 'Memento Elite', categories: ['Vetrina digitale', 'Landing page'], asset: 'assets/matrix/heroes/elite.webp', url: 'https://mementoelite.vercel.app/' },
  { id: 'icecream', title: 'IceCream', categories: ['Vetrina digitale', 'Showroom digitale'], asset: 'assets/matrix/heroes/icecream.webp', url: 'https://mementoicecream.vercel.app/' },
  { id: 'auren', title: 'Auren', categories: ['Esperienza digitale', 'Landing page'], asset: 'assets/matrix/heroes/auren.webp', url: 'https://mementoauren.vercel.app/' },
  { id: 'fashion', title: 'Fashion', categories: ['Ecommerce', 'Vetrina digitale'], asset: 'assets/matrix/heroes/fashion.webp', url: 'https://mementofashion.vercel.app/' },
  { id: 'gamma', title: 'MementoSL', categories: ['Vetrina digitale', 'Showroom digitale'], asset: 'assets/matrix/heroes/gamma.webp', url: 'https://mementosl.vercel.app/' },
  { id: 'knives', title: 'Knives', categories: ['Showroom digitale', 'Configuratore 3D'], asset: 'assets/matrix/heroes/knives.webp', url: 'https://knives.vercel.app/' },
  { id: 'productvis', title: 'ProductVis', categories: ['Player 3D', 'Configuratore 3D'], asset: 'assets/matrix/heroes/productvis.webp', url: 'https://productvis.vercel.app/' },
  { id: 'visualref', title: 'VisualRef', categories: ['Editor 3D', 'DCC'], asset: 'assets/matrix/heroes/visualref.webp', url: 'https://visualref.vercel.app/' },
  { id: 'techref', title: 'TechRef', categories: ['Comparatore', 'Vetrina digitale'], asset: 'assets/matrix/heroes/techref.webp', url: 'https://techref.vercel.app/' },
];

export function contactUrl(experience) {
  const url = new URL(START_URL,location.origin);
  url.searchParams.set('from', 'levelup');
  if (experience) {
    url.searchParams.set('experience', experience.id);
    url.searchParams.set('idea', `Mi interessa un’esperienza come ${experience.title}.`);
  }
  return url.href;
}
