import { legalFooter, homeFiscal } from '../templates/legal.mjs';
import { servicesLegal } from '../templates/services-legal.mjs';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { navigation, scrollCue, glyphField, glyphAtlas } from '../templates/navigation.mjs';
import { PAGES } from '../templates/home-config.mjs';
import { readyCard } from '../public/js/ready-card.mjs';
import { startPage } from '../templates/start.mjs';
import { catalogue } from '../public/services/src/content.js';
import { cover, dots, categories, grid } from '../public/services/src/render.js';
import { benefitMarkup, domainSources, domainSizes } from '../public/levelup/src/benefit-markup.js';
import { setManifest } from '../public/projects/media.js';
import { aliases, validateProjects } from '../public/projects/catalogue.js';
import { filtersMarkup, tileMarkup } from '../public/projects/catalogue-markup.js';

import { facetTexture } from '../templates/facet-texture.mjs';

const root=new URL('../',import.meta.url);
const read=file=>readFile(new URL(file,root),'utf8');
const readJSON=async file=>JSON.parse(await read(file));
async function output(file,html) {
  const target=new URL('public/'+file,root);
  await mkdir(new URL('./',target),{recursive:true});
  if (['services/index.html','start/index.html','levelup/index.html'].includes(file)) html=html.replace('<head>','<head><base href="/'+file.split('/')[0]+'/">');
  if (['start/index.html','portfolio.html','levelup/index.html','404.html'].includes(file)) html=html.replace('</body>',legalFooter()+'</body>');
  if (file==='index.html' && homeFiscal) html=html.replace('</main>','</main><small class="home-fiscal">'+homeFiscal+'</small>');
  await writeFile(target,html.trim()+'\n');
}
const site=await readJSON('templates/site.json');
const escape=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const meta=(slug)=>site.sections.find(page=>page.slug===slug)||site.home;
const canonical=slug=>site.origin+(slug==='home'?'/':slug==='portfolio'?'/portfolio':'/'+slug+'/');
const favicon='<link rel="icon" href="/favicon.svg?v=32" type="image/svg+xml">';
const documentInput='<script src="/js/document-input.js"></script>';
// Opening a page, the surfaces appear as one front of glyphs reaches them. Set to false to open them at once.
const INTRO=true;
const introOf=slug=>INTRO && ['home','services','projects','levelup','start'].includes(slug) ? ' data-mm-intro' : '';
function sharedHead(slug) {
  const key=slug==='projects'?'portfolio':slug;
  const url=canonical(key),page=meta(key);
  return `<link rel="canonical" href="${url}"><meta property="og:type" content="website"><meta property="og:site_name" content="Memento Design Studio">
  <meta property="og:title" content="${escape(page.title)}"><meta property="og:description" content="${escape(page.description)}"><meta property="og:url" content="${url}">
  <meta property="og:image" content="${escape(site.sharingImage)}"><meta name="twitter:card" content="summary_large_image">
  ${favicon}<link rel="preload" as="font" type="font/woff2" crossorigin href="/assets/fonts/InterVariable.woff2">
  ${documentInput}<link rel="stylesheet" href="/site.css"><link rel="stylesheet" href="/visuals.css"><script type="module" src="/js/site.mjs"></script>`;
}
function frame(slug,body,css,js,head='') {
  const page=meta(slug);
  return `<!doctype html><html lang="it" data-memento-native="${slug}"${introOf(slug)}><head>
  <meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><meta name="theme-color" content="${slug==='home'?'#090909':'#000000'}">
  <title>${escape(page.title)}</title><meta name="description" content="${escape(page.description)}">
  ${head}<link rel="stylesheet" href="${css}">${sharedHead(slug)}<script type="module" src="${js}"></script></head><body>${navigation(slug)}${body}</body></html>`;
}
function homeCard(page,i) {
  const base='/assets/home-r53/'+page.slug, small=base+'-768.webp', full=base+'.webp';
  const srcset=small+' 768w, '+full+' 1760w';
  const letters=Array.from(page.title,letter=>'<span>'+escape(letter)+'</span>').join('');
  return `<a class="home-card mm-tab" href="/${page.slug}${page.slug==='portfolio'?'':'/'}" draggable="false" aria-label="Apri ${page.label}" data-page="${page.slug}"${i?' hidden':''}>
  <span class="mm-slide-face" style="--glyph-art:url('${base}-light.webp')"><img data-slider-art data-preview="${small}" data-src="${full}" data-srcset="${srcset}" ${i?'':`src="${full}" srcset="${srcset}" sizes="(max-width:767px) 100vw, 60vw" fetchpriority="high"`} alt="${escape(page.alt)}" width="1760" height="880" decoding="async" draggable="false">
  <span class="home-projection" aria-hidden="true"></span><span class="mm-slide-blur" aria-hidden="true"><span class="home-contact"></span></span></span><h2 class="mm-type" aria-hidden="true">${letters}</h2></a>`;
}
function arrow(id,label,path) {
  return `<button type="button" class="home-arrow" data-no-swipe id="${id}" aria-label="${label}" hidden><svg viewBox="0 0 64 32" aria-hidden="true" focusable="false"><path d="${path}"/></svg></button>`;
}
await output('navigation/glyph-field.svg',glyphField());
await output('navigation/glyph-atlas.svg',glyphAtlas());
await output('navigation/home-glyph-field.svg',glyphField(.80));
await output('navigation/home-glyph-atlas.svg',glyphAtlas(.80));
await output('navigation/type-facets.svg',facetTexture());
await output('index.html',frame('home',`<main id="hub" aria-label="Esplora Memento" aria-roledescription="carosello" tabindex="-1"><h1 class="mm-sr">${escape(site.home.heading)}</h1>
<div id="home-viewport"><div id="scene">${PAGES.map(homeCard).join('\n')}</div></div>${arrow('previous','Sezione precedente','M0 32 32 0 64 32 54 26.5 32 6.5 10 26.5Z')}${arrow('next','Sezione successiva','M0 0 32 32 64 0 54 5.5 32 25.5 10 5.5Z')}
<p id="home-status" class="mm-sr" aria-live="polite" aria-atomic="true"></p></main>`,'/home.css','/js/home.mjs'));
// The supplied V7 build resolves its models, workers and WASM relative to its hashed JS modules.
const studioEntry = (await read('templates/studio.html')).replaceAll('./assets/', '/studio/app/assets/');
const studioBody = studioEntry.match(/<main\b[\s\S]*?<\/main>/)[0];
const studioStyle = studioEntry.match(/rel="stylesheet"[^>]*href="([^"]+)"/)[1];
const studioScript = studioEntry.match(/type="module"[^>]*src="([^"]+)"/)[1];
await output('studio/index.html',frame('studio',studioBody,studioStyle,studioScript));
const contact = await readJSON('templates/start.json');
await output('start/index.html',frame('start',startPage(contact),'./styles.css','./start.js'));
const cta = (section,id,href) => `<section class="mm-ready-section" id="${section}">${readyCard({id,href})}</section>`;
function populate(html,id,content) {
  const slot = new RegExp('(<(?:div|nav)\\b[^>]*\\bid="'+id+'"[^>]*>)(\\s*</(?:div|nav)>)');
  if(!slot.test(html))throw Error('Missing slot '+id);
  return html.replace(slot,(_,open,close)=>open+content+close);
}
const portfolioImages=await readJSON('public/projects/images.json');
setManifest(portfolioImages);
const projects=validateProjects(await readJSON('public/projects/projects.json'));
// Keep the first view proportional to the catalogue, even when a project has dozens of renders.
function manifestFor(sources) {
  const images={}, aliases={};
  for (const src of sources) {
    const key=portfolioImages.aliases?.[src] || src;
    if (key !== src) aliases[src]=key;
    if (portfolioImages.images[key]) images[key]=portfolioImages.images[key];
  }
  return {images,aliases};
}
const summaries=projects.map(({id,title,variant,category,format,cover,layout,domains})=>({id,title,variant,category,format,cover,layout,domains}));
await output('projects/dati/catalogo.json',JSON.stringify({projects:summaries,manifest:manifestFor(summaries.map(p=>p.cover))}));
for (const project of projects) {
  const sources=new Set();
  JSON.stringify(project,(_key,value)=>{if(typeof value==='string' && value.startsWith('/portfolio/assets/'))sources.add(value);return value;});
  await output('projects/dati/'+project.id+'.json',JSON.stringify({project,manifest:manifestFor(sources)}));
}
for(const slug of ['services','projects','levelup']) {
  let html=(await read('templates/'+slug+'.html')).replace('<!--global-head-->',sharedHead(slug)).replace('<!--navigation-->',navigation(slug==='projects'?'portfolio':slug))
    .replace(`data-memento-native="${slug}">`,`data-memento-native="${slug}"${introOf(slug)}>`);
  if(slug==='services'){
    const legal = servicesLegal(contact);
    html=html.replace('<!--detail-scroll-cue-->',scrollCue('Scorri il dettaglio','service-detail'))
      .replace('<!--services-start-url-->',escape(catalogue.config.startUrl))
      .replace('<!--services-legal-footer-->',legal.footer)
      .replace('<!--services-legal-dialog-->',legal.dialog);
    for(const [id,body] of Object.entries({
      'bundle-boards':'<div class="carousel-stage">'+catalogue.bundles.map(cover).join('')+'</div>',
      'bundle-controls':dots(catalogue.bundles.map(item=>item.title)),
      'category-sections':categories(), 'catalogue-groups':grid('digital').html+grid('physical').html
    }))html=populate(html,id,body);
  }
  if(slug==='projects'){
    html=populate(html,'filters',filtersMarkup());
    html=populate(html,'project-grid',projects.map((p,i)=>tileMarkup(p,i<4)).join(''));
    html=html.replace('<!--project-scroll-cue-->',scrollCue('Scorri il progetto','project-view')).replace('id="project-grid"','id="project-grid" data-initial-catalogue').replace('<!--projects-cta-->',cta('projects-contact','projects-start','/start/'));
  }
  if(slug==='levelup'){
    html=html.replace('<!--domain-sources-->',domainSources('assets/r48/web.webp')).replace('<!--domain-sizes-->',domainSizes)
      .replace('<div class="carousel-stage"></div>','<div class="carousel-stage">'+benefitMarkup()+'</div>')
      .replace('<!--levelup-cta-->',cta('contatto','contact-link','/start/?from=levelup'));
  }
  await output(slug==='projects'?'portfolio.html':slug+'/index.html',html);
}
function historicDestination(path) {
  const [section,type,id]=path.split('/');
  if(section==='projects')return '/portfolio#progetto/'+(aliases[id] || id);
  if(type==='richiesta')return '/services/#levelup';
  return '/services/#'+type+'/'+id;
}
const oldPaths=[
  ...catalogue.services.map(item=>'services/servizio/'+item.id),
  ...catalogue.bundles.map(item=>'services/bundle/'+item.id),
  'services/richiesta', ...[...projects.map(item=>item.id), ...Object.keys(aliases)].map(id=>'projects/progetto/'+id)
];
for(const path of oldPaths) {
  const dest=historicDestination(path);
  await output(path+'/index.html',`<!doctype html><html lang="it"><head><meta charset="utf-8"><title>Memento</title>${favicon}<link rel="canonical" href="${site.origin+dest}"><meta name="robots" content="noindex"><meta http-equiv="refresh" content="0;url=${dest}">${documentInput}<script src="/js/redirect.js" data-destination="${dest}"></script></head><body><a href="${dest}">Apri la pagina</a></body></html>`);
}
await output('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+['home',...PAGES.map(p=>p.slug)].map(s=>'<url><loc>'+canonical(s)+'</loc></url>').join('')+'</urlset>');
await output('robots.txt','User-agent: *\nAllow: /\nSitemap: '+site.origin+'/sitemap.xml');
// The 404: the number written by the wall of glyphs, and a card with the way back to every section.
const exits=[{slug:'',label:'Home'},...PAGES].map(page=>`<a href="/${page.slug?page.slug+(page.slug==='portfolio'?'':'/'):''}">${escape(page.label)}</a>`).join('');
await output('404.html',`<!doctype html><html lang="it" data-memento-native="404"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><meta name="theme-color" content="#000000"><meta name="robots" content="noindex"><title>Pagina non trovata — Memento</title>
  ${favicon}<link rel="preload" as="font" type="font/woff2" crossorigin href="/assets/fonts/InterVariable.woff2">${documentInput}<link rel="stylesheet" href="/site.css"><link rel="stylesheet" href="/visuals.css"><script type="module" src="/js/site.mjs"></script><script type="module" src="/js/missing.mjs"></script></head><body>${navigation('404')}
  <main class="mm-missing" id="main"><h1 class="mm-sr">Pagina non trovata (errore 404)</h1><canvas class="mm-missing-code" aria-hidden="true"></canvas>
  <section class="mm-missing-card mm-tab" aria-labelledby="missing-title"><h2 class="mm-type" id="missing-title">Questa pagina non esiste.</h2>
  <p>Forse si è spostata, o il link non è più valido. Riparti da qui:</p><nav class="mm-missing-links" aria-label="Sezioni del sito">${exits}</nav></section></main></body></html>`);
const revision = (await readJSON('package.json')).version.split('.')[0];
console.log(`Memento R${revision} · Home + ${PAGES.length} sezioni · ${catalogue.services.length} servizi, ${catalogue.bundles.length} bundle, ${projects.length} progetti.`);
