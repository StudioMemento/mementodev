// Structured data (schema.org JSON-LD) shared by every indexable page.
// Facts come from templates/start.json and templates/dati-legali.json, so the
// markup stays aligned with what Start and Legal show.
import { readFile } from 'node:fs/promises';

const read = file => readFile(new URL(file, import.meta.url), 'utf8').then(JSON.parse);
const contact = await read('./start.json');
const legal = await read('./dati-legali.json');
const site = await read('./site.json');

export const ORIGIN = site.origin;
export const ORG_ID = ORIGIN + '/#organizzazione';
export const SITE_ID = ORIGIN + '/#sito';

const [postalCode, ...cityParts] = contact.addressCity.split(' ');
const city = cityParts.join(' ').replace(/\s*\(.*\)/, '');
const province = (contact.addressCity.match(/\(([^)]+)\)/) || [])[1];
const mapsPoint = contact.mapsUrl.match(/!3d(-?[\d.]+)!4d(-?[\d.]+)/);

const people = legal.professionisti.map(({nome}) => {
  const [familyName, ...given] = nome.split(' ');
  return {'@type':'Person', name:given.join(' ')+' '+familyName, givenName:given.join(' '), familyName};
});

export function organization({full = false} = {}) {
  const base = {
    '@type': ['ProfessionalService', 'Organization'],
    '@id': ORG_ID,
    name: 'Memento Design Studio',
    alternateName: 'Memento',
    url: ORIGIN + '/',
    logo: {'@type':'ImageObject', url: ORIGIN + '/navigation/memento-facet.webp', width:128, height:128},
    image: ORIGIN + '/start/assets/ingresso/vetrina-1535.webp',
    description: 'Studio di design a Maniago (PN): identità visive, siti web, esperienze 3D, fotografia, video e grafica per la stampa.',
    email: contact.email,
    telephone: contact.phone,
    address: {
      '@type': 'PostalAddress',
      streetAddress: contact.addressLine,
      postalCode,
      addressLocality: city,
      addressRegion: province,
      addressCountry: 'IT',
    },
    sameAs: [contact.facebookUrl, contact.instagramUrl, contact.fiverrUrl],
  };
  if (!full) return base;
  return {
    ...base,
    ...(mapsPoint ? {geo:{'@type':'GeoCoordinates', latitude:Number(mapsPoint[1]), longitude:Number(mapsPoint[2])}} : {}),
    hasMap: contact.mapsUrl,
    openingHoursSpecification: [{
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: ['Monday','Tuesday','Wednesday','Thursday','Friday'],
      opens: '14:00',
      closes: '18:00',
    }],
    areaServed: [
      {'@type':'City', name:'Maniago'},
      {'@type':'AdministrativeArea', name:'Friuli Venezia Giulia'},
      {'@type':'Country', name:'Italia'},
    ],
    knowsAbout: ['Identità visiva','Branding','Siti web','E-commerce','Menù digitale','Modellazione 3D','Render 3D','Realtà aumentata','Fotografia di prodotto','Video','Grafica pubblicitaria','Packaging'],
    member: people,
    contactPoint: [{'@type':'ContactPoint', contactType:'customer service', email:contact.email, telephone:contact.phone, availableLanguage:['it']}],
  };
}

export function website() {
  return {
    '@type': 'WebSite',
    '@id': SITE_ID,
    url: ORIGIN + '/',
    name: 'Memento Design Studio',
    inLanguage: 'it-IT',
    publisher: {'@id': ORG_ID},
  };
}

// trail: [[name, path], ...] starting after Home.
export function breadcrumbs(trail) {
  const items = [['Home','/'], ...trail];
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map(([name, path], index) => ({
      '@type': 'ListItem', position: index + 1, name, item: ORIGIN + path,
    })),
  };
}

export function webPage({url, name, description, type = 'WebPage'}) {
  return {
    '@type': type,
    '@id': url + '#pagina',
    url, name, description,
    inLanguage: 'it-IT',
    isPartOf: {'@id': SITE_ID},
    about: {'@id': ORG_ID},
  };
}

export function faq(questions) {
  return {
    '@type': 'FAQPage',
    mainEntity: questions.map(({q, a}) => ({
      '@type': 'Question', name: q,
      acceptedAnswer: {'@type':'Answer', text: a},
    })),
  };
}

// One <script> per page; "<" is escaped so no text can close the element.
export function jsonLd(...nodes) {
  const graph = {'@context':'https://schema.org', '@graph': nodes.filter(Boolean)};
  return '<script type="application/ld+json">' + JSON.stringify(graph).replace(/</g, '\\u003c') + '</script>';
}
