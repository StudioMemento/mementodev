import { sharedLegal } from '../templates/legal.mjs';
import { readFile, writeFile, mkdir, readdir } from 'node:fs/promises';
import { navigation, scrollCue, glyphLayer, glyphField, glyphAtlas, navigationLabel } from '../templates/navigation.mjs';
import { PAGES } from '../templates/home-config.mjs';
import { contactEnding } from '../templates/ready-card.mjs';
import { startPage } from '../templates/start.mjs';
import { catalogue } from '../public/services/src/content.js';
import { boards, dots, grid } from '../public/services/src/render.js';
import { sharpChevron } from '../public/js/interface-icons.mjs';
import { openingArt, stageMarkup } from '../templates/levelup-arrival.mjs';
import { benefitMarkup } from '../public/levelup/src/benefit-markup.js';
import { benefits, experiences, experienceArt } from '../public/levelup/src/content.js';
import { projectBrief } from '../templates/percorso.mjs';
import { sharingMeta, sharingImage } from '../templates/sharing.mjs';
import { projectPage, projectPath } from '../templates/project-page.mjs';
import { campaignPicture, photoURL } from '../public/js/campaign-images.mjs';

import { facetTexture } from '../templates/facet-texture.mjs';
import { isEnglish, translator } from '../public/js/lang.mjs';
import { modulePreloads } from './module-preload.mjs';
import { absoluteURLs } from './absolute-urls.mjs';
import { localizeText, localizeLinks, localizeStructuredData, languageLinks } from './page-i18n.mjs';
import { organization, website, breadcrumbs, webPage, faq, jsonLd } from '../templates/structured-data.mjs';
import { servicePage, servicePath } from '../templates/service-page.mjs';
import { filtersMarkup, portfolioMarkup } from '../templates/portfolio-cards.mjs';
import { domains as portfolioDomains } from '../public/projects/catalogue.js';

const root=new URL('../',import.meta.url);
const lang=isEnglish?'en':'it';
const OUT=isEnglish?'public/en/':'public/';
// Fixed texts of the pages (templates, legal notes, labels) and of the scripts.
// The pages reuse the catalogue, Level Up and portfolio texts, so every dictionary applies.
const dictionaryFile=name=>readFile(new URL('i18n/en/'+name+'.json',root),'utf8').then(JSON.parse);
const pageDictionary=isEnglish?Object.assign({},...await Promise.all(['projects','levelup','services','ui','pages'].map(dictionaryFile))):null;
const {t:translatePage}=translator(pageDictionary);
// Text that is already English (a translated value) or a proper name needs nothing.
const settled=new Set(pageDictionary?Object.values(pageDictionary).flatMap(value=>[value,...String(value).split('\n')]).map(value=>value.replace(/\s+/g,' ').trim()):[]);
// Proper names (project titles, brands) stay as they are unless a dictionary says otherwise.
const properNames=new Set(isEnglish?JSON.parse(await readFile(new URL('i18n/en/names.json',root),'utf8')):[]);
// Words of the English texts: a sentence made only of them is already English.
const englishWords=new Set([...settled,...properNames].flatMap(value=>value.toLowerCase().match(/[a-zà-ÿ’'&-]+/g)||[]));
const italianOnly=/[àèéìòù]|\b(?:il|lo|la|gli|le|di|del|della|dei|delle|che|per|con|una|uno|sono|nel|nella|ai|alle|al|dal|dalla|tuo|tua|tuoi|non|più|anche|ogni|questo|questa)\b/i;
const english=text=>!italianOnly.test(text)&&(text.toLowerCase().match(/[a-zà-ÿ’'&-]+/g)||[]).every(word=>word.length<3||englishWords.has(word));
const known=text=>/^[\w.-]+\.[a-z]{2,}$/.test(text)||settled.has(text)||properNames.has(text)||!/[a-zà-ù]{2}/i.test(text)||english(text);
// Composed labels: the variable part is translated (or kept) on its own.
const patterns=isEnglish?JSON.parse(await readFile(new URL('i18n/en/patterns.json',root),'utf8')):[];
const pageText=text=>{
  const out=translateText(text);
  return out===text?null:out;
};
function translateText(text){
  if(known(text)) return null;
  if(Object.hasOwn(pageDictionary,text)) return pageDictionary[text];
  for(const [source,target] of patterns){
    const match=text.match(new RegExp('^'+source+'$','s'));
    if(match) return target.replace(/\$(\d)/g,(_,index)=>translateText(match[index])??match[index]);
  }
  if(text.includes(' · ')) {
    const parts=text.split(' · ').map(part=>translateText(part)??part);
    const out=parts.join(' · ');
    return out===text?null:out;
  }
  missingText.add(text);
  return null;
}
const projectText=translator(isEnglish?JSON.parse(await readFile(new URL('i18n/en/projects.json',root),'utf8')):null);
const missingText=new Set();
const read=file=>readFile(new URL(file,root),'utf8');
const readJSON=async file=>JSON.parse(await read(file));
const contact = await readJSON('templates/start.json');
const projectDir = 'public/projects/dati/';
const projectFiles = (await readdir(new URL(projectDir,root))).filter(name => name.endsWith('.json'));
const portfolio = await Promise.all(projectFiles.map(async name => {
  const project = await readJSON(projectDir + name);
  if (name !== project.id + '.json' || !project.title || !project.gallery.length || !project.cover?.src ||
      !project.domains.length || project.domains.some(domain => !Object.hasOwn(portfolioDomains,domain)) ||
      !project.gallery[project.vision.index]) throw Error('Scheda Portfolio non valida: ' + name);
  if (project.sharingIndex != null && !project.gallery[project.sharingIndex]) throw Error('Anteprima di condivisione non valida per '+project.id);
  const localized=projectText.localize(project);
  const lines=localized.vision.copy.split('\n');
  if (lines.length !== 2 || lines.some(line => !line.trim()) || !/[.!?]$/u.test(lines[1].trim())) {
    throw Error('Vision richiede due righe di testo per '+lang+'/'+project.id);
  }
  for (const player of project.players) {
    if (player.posterIndex != null && !project.gallery[player.posterIndex]) throw Error('Poster non disponibile per '+project.id);
  }
  if (project.layout === 'wide' && !project.cover.wide) throw Error('Manca la copertina orizzontale per '+project.id);
  if (project.layout === 'tall' && !project.cover.tall) throw Error('Manca la copertina verticale per '+project.id);
  return localized;
}));
portfolio.sort((a,b) => a.order - b.order || a.id.localeCompare(b.id));

const generalLegal = sharedLegal(contact);
const entryFiles = new Set();
// Template slots (<!--name-->) and anchors must exist: a template edited by hand
// that loses one stops the build instead of publishing a page without that part.
function fill(html, slots, where = '') {
  for (const [name, value] of Object.entries(slots)) {
    const tag = '<!--' + name + '-->';
    if (!html.includes(tag)) throw Error(`Slot ${tag} mancante${where ? ' in ' + where : ''}`);
    html = html.split(tag).join(value);
  }
  return html;
}
function insert(html, anchor, markup, where = '', after = false) {
  const at = html.indexOf(anchor);
  if (at < 0) throw Error(`Punto di inserimento ${anchor} mancante${where ? ' in ' + where : ''}`);
  const cut = after ? at + anchor.length : at;
  return html.slice(0, cut) + markup + html.slice(cut);
}
// Inlined on the five pages with fitted display type. Without JS the CSS
// defaults to visible. A stalled module, input or history traversal must
// never leave an invisible page or replay the entrance.
function prepareArrival() {
  const root=document.documentElement;
  const clear=()=>root.removeAttribute('data-mm-arrival');
  let queued=false;
  const enter=()=>{
    if (root.dataset.mmArrival!=='prepare') return;
    root.dataset.mmArrival='enter';
    document.dispatchEvent(new Event('memento:arrival'));
    setTimeout(clear,950);
  };
  const show=()=>{
    if (queued || root.dataset.mmArrival!=='prepare') return;
    queued=true;
    if (matchMedia('(prefers-reduced-motion:reduce),(forced-colors:active)').matches) return enter();
    // Let the fitted layout paint before starting the visible entrance.
    // Do not spend the fade while blocking modules still own the first frame.
    requestAnimationFrame(()=>requestAnimationFrame(enter));
    setTimeout(enter,200);
  };
  document.addEventListener('memento:type-ready',show,{once:true});
  addEventListener('pagehide',clear,{once:true});
  addEventListener('pageshow',e=>{if(e.persisted)clear()});
  for (const name of ['keydown','pointerdown','wheel','focusin'])
    addEventListener(name,show,{once:true,passive:true,capture:true});
  setTimeout(show,850);
  root.dataset.mmArrival='prepare';
}
async function output(file,html) {
  // Shared assets are written once, by the Italian build.
  if (isEnglish && (!file.endsWith('.html') || file === '404.html')) return;
  const target=new URL(OUT+file,root);
  await mkdir(new URL('./',target),{recursive:true});
  // Bind the page rail wherever it was rendered, including direct detail URLs.
  if (file.endsWith('.html') && html.includes('class="mm-scrollbar"')) {
    html = insert(html, '<html ', 'data-mm-scroll-cue ', file, true);
    html = insert(html, '</head>', '<script type="module" src="/js/scroll-cue.js"></script>', file);
  }
  // Pages written with folder-relative addresses get them in full (no <base>).
  if (['services/index.html','start/index.html','levelup/index.html'].includes(file)) html=absoluteURLs(html,'/'+file.split('/')[0]+'/');
  if (file === '404.html') html=insert(html,'</body>',generalLegal.footer,file);
  if (html.includes('class="mm-ready-sweep"')) {
    html=insert(html,'</head>','<script type="module" src="/js/effects/ready-light.mjs"></script>',file);
  }
  if (file.endsWith('.html')) {
    if (isEnglish) {
      html=html.replace(/(<html\b[^>]*\blang=")it"/,'$1en"');
      html=localizeText(html,pageText,missingText);
      html=localizeStructuredData(html,pageText);
      html=localizeLinks(html,file);
    }
    html=languageLinks(html,lang);
    // Opt in before any asynchronous modules run, including an uncached arrival.
    if(html.includes('data-memento-native=')){
      html=html.replace('<head>', '<head><style>@media(prefers-reduced-motion:no-preference) and (forced-colors:none){@view-transition{navigation:auto}}</style>');
    }
    if (/\sdata-fit[ >]|class="legal-page-head"/.test(html)) {
      // Some templates already contain app scripts before the shared head.
      // Discover Inter first and let the heading module run before any app.
      html=insert(html.replace(fontPreload,''),'</title>',fontPreload+
        '<link rel="preload" as="image" href="/navigation/type-facets.svg" media="(pointer:coarse)" fetchpriority="low">',file,true);
      html=insert(html,'<script type="module"',
        '<script>('+prepareArrival.toString().replaceAll('\r\n','\n')+')()</script><script type="module" src="/js/chapter-titles.mjs"></script>',file);
    } else if (html.includes('class="mm-dock"')) {
      // Studio and the detail pages have no fitted heading to signal readiness.
      html=html.replace('<html ','<html data-mm-plain ');
    }
    if(html.includes('class="mm-dock"')){
      // Fixed backdrop and page content are siblings. Group the bands with
      // the content they filter, without introducing a second scrollport.
      const backdrop=html.includes('data-memento-native="studio"') ? '' : glyphLayer;
      html=insert(html,'<body>',backdrop+'<div class="mm-page">',file,true);
      html=insert(html,'</body>','</div>',file);
      html=insert(html,'<script src="/js/document-input.js"',cursors,file);
      html=html.replace('<link rel="stylesheet" href="/visuals.css">', tag =>
        tag+'<link rel="preload" as="image" href="/navigation/dock-64.png">');
    }
  }
  if (file.endsWith('.html')) html=modulePreloads(html,(isEnglish?'en/':'')+file,new URL('public/',root).pathname);
  await writeFile(target,html.trim()+'\n');
  if (file.endsWith('.html')) entryFiles.add((isEnglish?'en/':'')+file);
}
const site=await readJSON('templates/site.json');
const escape=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const meta=(slug)=>site.sections.find(page=>page.slug===slug)||site.home;
// Every page address ends with a slash (vercel.json: trailingSlash true).
const canonical=slug=>site.origin+(slug==='home'?'/':'/'+slug+'/');
const favicon='<link rel="icon" href="/favicon.svg" type="image/svg+xml">';
// The intro flag must be set before the first paint; the rest of document-input.js can wait.
const introFlag='<script>try{var r=document.documentElement;if(r.hasAttribute("data-mm-intro")){if(sessionStorage.getItem("mm-intro-seen"))r.setAttribute("data-mm-intro","done");else sessionStorage.setItem("mm-intro-seen","1")}}catch(e){}</script>';
const cursors=['cursor.svg?v=71','cursor-link.svg?v=71'].map(icon =>
  '<link rel="preload" as="image" type="image/svg+xml" media="(any-hover:hover) and (any-pointer:fine)" href="/navigation/'+icon+'">').join('');
const documentInput=introFlag+'<script src="/js/document-input.js" defer></script>';
const fontPreload='<link rel="preload" as="font" type="font/woff2" crossorigin href="/assets/fonts/InterVariable-61fb6b13d8.woff2">';
// Shared by every page: icon, font, input script, global styles and the site module.
const commonHead=`${favicon}${fontPreload}${documentInput}`;
// Opening a page, the surfaces appear as one front of glyphs reaches them. Set to false to open them at once.
const INTRO=true;
const introOf=slug=>INTRO && ['services','projects','levelup','start'].includes(slug) ? ' data-mm-intro' : '';
// schema.org for each section: who Memento is, where it is and how the pages relate.
function structuredData(slug,url,page) {
  const name = page.heading || page.title, description = page.description;
  const crumb = label => breadcrumbs([[label, new URL(url).pathname]]);
  switch (slug) {
    case 'home': return jsonLd(website(), organization({full:true}), webPage({url,name:page.title,description}));
    case 'services': return jsonLd(webPage({url,name,description,type:'CollectionPage'}), organization(), crumb('Servizi'), {
      '@type':'ItemList', name:'Servizi e bundle Memento',
      itemListElement:[...catalogue.bundles, ...catalogue.categories.flatMap(c=>c.services).map(id=>catalogue.services.find(s=>s.id===id))]
        .filter(Boolean).map((item,i)=>({'@type':'ListItem', position:i+1, name:item.title, url:site.origin+servicePath(item)}))
    });
    case 'projects': return jsonLd(webPage({url,name:page.title,description,type:'CollectionPage'}), organization(), crumb('Portfolio'));
    case 'start': return jsonLd(webPage({url,name:page.title,description,type:'ContactPage'}), organization({full:true}), faq(contact.faq.flatMap(group => group.questions)), crumb('Contatti'));
    case 'studio': return jsonLd(webPage({url,name:page.heading,description}), organization(), crumb('Studio'));
    case 'levelup': return jsonLd(webPage({url,name:page.title,description}), organization(), crumb('LevelUp'));
    case 'legal': return jsonLd(webPage({url,name:page.title,description}), organization(), crumb('Informazioni legali'));
    default: return '';
  }
}
function sharedHead(slug) {
  const key=slug==='projects'?'portfolio':slug;
  const url=canonical(key),page=meta(key);
  return `${structuredData(slug,url,page)}<link rel="canonical" href="${url}"><meta property="og:type" content="website"><meta property="og:site_name" content="Memento Design Studio">
  <meta property="og:title" content="${escape(page.title)}"><meta property="og:description" content="${escape(page.description)}"><meta property="og:url" content="${url}">
  ${sharingMeta(key,{title:page.title,description:page.description,alt:page.heading||page.title})}
  ${commonHead}<link rel="stylesheet" href="/site.css"><link rel="stylesheet" href="/visuals.css"><script type="module" src="/js/site.mjs"></script>`;
}
function frame(slug,body,css,js,head='') {
  const page=meta(slug);
  return `<!doctype html><html lang="it" data-memento-native="${slug}"${introOf(slug)}><head>
  <meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><meta name="theme-color" content="#090909">
  <title>${escape(page.title)}</title><meta name="description" content="${escape(page.description)}">
  ${head}<link rel="stylesheet" href="${css}">${sharedHead(slug)}${js ? `<script type="module" src="${js}"></script>` : ''}</head><body>${navigation(slug)}${body}</body></html>`;
}
await output('navigation/glyph-field.svg',glyphField());
await output('navigation/glyph-atlas.svg',glyphAtlas());
await output('navigation/type-facets.svg',facetTexture());
await output('index.html',frame('home',`<main id="hub" aria-label="Esplora Memento" tabindex="-1">
  <h1 class="mm-sr">${escape(site.home.heading)}</h1>
  <div id="seta-stage" aria-hidden="true"></div>
  <a id="open-section" href="/studio/" draggable="false" aria-label="Apri Studio">
    <h2 class="home-fallback"></h2><noscript><span class="home-fallback">Studio</span></noscript>
  </a>
  <button type="button" class="seta-arrow seta-down" aria-label="Sezione successiva" aria-controls="open-section" data-step="1">${sharpChevron('down')}</button>
  <p id="home-status" class="mm-sr" aria-live="polite" aria-atomic="true"></p>
</main>`,'/home.css','/js/home.mjs'));
const studioAssets = '/studio/v30';
// A photograph of the studio stands in while the model loads (or until a phone asks for it).
const studioPoster = campaignPicture('home-studio','class="studio-poster-img" alt="" decoding="async" fetchpriority="low"','','studio-poster');
const studioBody = fill(await read('templates/studio.html'),{'studio-poster':studioPoster},'studio.html');
// The engine imports the same module. A fetch preload was issuing two
// complete transfers of the 4.86 MB room in WebKit.
const studioPreload = `<script type="module" src="${studioAssets}/studio-room.mjs" async fetchpriority="high"></script>`;
await output('studio/index.html',frame('studio',studioBody,studioAssets+'/studio.css',studioAssets+'/engine30-chibi.js',studioPreload));
for (const [file,direction] of [['uscita','diagonal'],['giu','down'],['destra','right'],['sinistra','left']]) {
  await output(`start/icons/chevron-${file}.svg`,sharpChevron(direction,'').replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" '));
}
await output('start/index.html',frame('start',startPage(contact, generalLegal.footer, translatePage),'./styles.css','./start.js',
  '<link rel="stylesheet" href="/levelup/percorso.css">'));
await output('legal/index.html',frame('legal',generalLegal.page,'/legal.css','/js/legal-heading.mjs'));
function populate(html,id,content) {
  const slot = new RegExp('(<(?:div|nav)\\b[^>]*\\bid="'+id+'"[^>]*>)(\\s*</(?:div|nav)>)');
  if(!slot.test(html))throw Error('Missing slot '+id);
  return html.replace(slot,(_,open,close)=>open+content+close);
}
for(const slug of ['services','projects','levelup']) {
  const own=meta(slug==='projects'?'portfolio':slug);
  let html=(await read('templates/'+slug+'.html')).replace(/<title>[\s\S]*?<\/title>/,'<title>'+escape(own.title)+'</title>')
    .replace(/<meta\s+name="description"\s+content="[^"]*"\s*\/?>/,'<meta name="description" content="'+escape(own.description)+'">')
    .replace(`data-memento-native="${slug}">`,`data-memento-native="${slug}"${introOf(slug)}>`);
  html=fill(html,{'global-head':sharedHead(slug),'navigation':navigation(slug==='projects'?'portfolio':slug)},slug+'.html');
  if(slug==='services'){
    html=fill(html,{'detail-scroll-cue':scrollCue('Scorri il dettaglio','service-detail',true),
      'services-ending':contactEnding({section:'finale',id:'start-link',href:catalogue.config.startUrl,footer:generalLegal.footer})},'services.html');
    for(const [id,body] of Object.entries({
      'bundle-boards':boards(catalogue.bundles,'bundle-boards'),
      'bundle-controls':dots(catalogue.bundles.map(item=>item.title)),
      'catalogue-groups':grid('digital').html+grid('physical').html
    }))html=populate(html,id,body);
  }
  if(slug==='projects'){
    html=populate(html,'filters',filtersMarkup());
    html=populate(html,'project-grid',portfolioMarkup(portfolio));
    html=fill(html,{'project-scroll-cue':scrollCue('Scorri il progetto','project-view',true),'projects-cta':contactEnding({section:'projects-contact',id:'projects-start',href:'/start/',footer:generalLegal.footer})},'projects.html');
  }
  if(slug==='levelup'){
    const poster=experienceArt(experiences[0].id);
    const {thumbs,hero,demo}=await openingArt(benefits,poster);
    html=fill(html,{'lab-thumbnails':thumbs,'demo-preview':demo,'domain-desktop':photoURL(benefits[0].asset),'domain-mobile':photoURL(benefits[0].asset,'mobile'),
      'rotation-angle':escape(translatePage('a 360!')),'demo-url':escape(experiences[0].url),'demo-title':escape(experiences[0].title),'demo-photo':poster.source,'demo-srcset':poster.srcset,
      'levelup-steps':projectBrief(contact),
      'levelup-cta':contactEnding({section:'contatto',id:'contact-link',href:'/start/?from=levelup',footer:generalLegal.footer})},'levelup.html');
    html=insert(html,'<div class="carousel-stage"></div>','',slug);
    html=html.replace('<div class="carousel-stage"></div>','<div class="carousel-stage">'+benefitMarkup(hero)+'</div>');
    html=html.replace(/(<div class="lu-stage" data-lab="([^"]+)">)<\/div>/g,
      (_,open,key)=>open+stageMarkup(key)+'</div>');
  }
  await output((slug==='projects'?'portfolio':slug)+'/index.html',html);
}
function historicDestination(path) {
  const [,type,id]=path.split('/');
  if(type==='richiesta')return '/services/#levelup';
  return '/services/#'+type+'/'+id;
}
// Every service and bundle answers at its own address with complete HTML.
const serviceItems=[...catalogue.services,...catalogue.bundles];
for(const item of serviceItems) {
  await output(servicePath(item).slice(1)+'index.html',servicePage(item,{
    navigation:navigation('services','servizio'),
    footer:generalLegal.footer
  }));
}
// Every Portfolio project has its own page as well (the popup stays on /portfolio/).
for(const project of portfolio) {
  await output(projectPath(project).slice(1)+'index.html',projectPage(project,{
    navigation:navigation('portfolio','progetto'),
    footer:generalLegal.footer,
    og:{url:sharingImage('project:'+project.id)},
    head:sharingMeta('project:'+project.id,{title:project.title+' · Memento',description:project.vision?.copy.replace(/\s+/g,' ')||project.title,alt:project.title+' · Memento Design Studio'})
      +commonHead+'<link rel="stylesheet" href="/site.css"><link rel="stylesheet" href="/visuals.css"><script type="module" src="/js/site.mjs"></script>'
  }));
}
const oldPaths=['services/richiesta'];
for(const path of oldPaths) {
  const dest=historicDestination(path);
  await output(path+'/index.html',`<!doctype html><html lang="it" data-memento-native="redirect"><head><meta charset="utf-8"><meta name="theme-color" content="#090909"><link rel="stylesheet" href="/site.css"><title>Memento</title>${favicon}<link rel="canonical" href="${site.origin+dest}"><meta name="robots" content="noindex"><meta http-equiv="refresh" content="0;url=${dest}">${documentInput}<script src="/js/redirect.js" data-destination="${dest}"></script></head><body><a href="${dest}">Apri la pagina</a></body></html>`);
}
// The 404: the number written by the wall of glyphs, and a card with the way back to every section.
const exits=[{slug:'',label:'Home'},...PAGES].map(page=>`<a href="/${page.slug?page.slug+'/':''}">${escape(navigationLabel(page.slug,page.label))}</a>`).join('');
await output('404.html',`<!doctype html><html lang="it" data-memento-native="404"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><meta name="theme-color" content="#090909"><meta name="robots" content="noindex"><title>Pagina non trovata — Memento</title>
  ${favicon}<link rel="preload" as="font" type="font/woff2" crossorigin href="/assets/fonts/InterVariable-61fb6b13d8.woff2">${documentInput}<link rel="stylesheet" href="/site.css"><link rel="stylesheet" href="/visuals.css"><script type="module" src="/js/site.mjs"></script><script type="module" src="/js/missing.mjs"></script></head><body>${navigation('404')}
  <main class="mm-missing" id="main"><h1 class="mm-sr">Pagina non trovata (errore 404)</h1><canvas class="mm-missing-code" aria-hidden="true"></canvas>
  <section class="mm-missing-card mm-tab" aria-labelledby="missing-title"><h2 class="mm-type" id="missing-title">Questa pagina non esiste.</h2>
  <p>Forse si è spostata, o il link non è più valido. Riparti da qui:</p><nav class="mm-missing-links" aria-label="Sezioni del sito">${exits}</nav></section></main></body></html>`);
// The list of pages goes to scripts/finish.mjs, which writes the sitemap and checks every reference.
await mkdir(new URL('.build/',root),{recursive:true});
await writeFile(new URL('.build/routes-'+lang+'.json',root),JSON.stringify({routes:[...entryFiles],services:serviceItems.map(item=>servicePath(item)),portfolio:portfolio.length,missing:[...missingText].sort()},null,1));
console.log(`Memento · ${lang.toUpperCase()} · ${entryFiles.size} pagine · ${catalogue.services.length} servizi, ${catalogue.bundles.length} bundle · ${portfolio.length} progetti`+(missingText.size?` · ${missingText.size} testi da tradurre`:''));
