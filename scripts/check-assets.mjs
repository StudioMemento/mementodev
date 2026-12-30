import {atlasFiles} from '../public/start/atlas/media.mjs';
import {reelScreens, reelAtlas, reelPoster, youtubeReel} from '../public/studio/v30/studio-reels.mjs';
import { readFile, readdir } from 'node:fs/promises';
import { posix } from 'node:path';
import { slugs, labels } from '../public/js/seta-forms.mjs';
import { menu } from '../levelup-lab/food-index.js';
import { photoURL, levelUpCover } from '../public/js/campaign-images.mjs';
import { labAssets } from '../levelup-lab/media.js';
import { detailMarkup, playerMarkup } from '../public/projects/project-layout.js';
import { detail } from '../public/services/src/render.js';
import { catalogue } from '../public/services/src/content.js';
import { benefits, experiences, experienceArt } from '../public/levelup/src/content.js';

// Start from the published routes. The two views built after interaction are
// rendered by the same functions used on the site, including every srcset.
export async function checkAssets(root, routes, origin, portfolio, renamed = new Map()) {
  const original = new Map([...renamed].map(([from, to]) => [to, from]));
  const files = new Set(await listFiles(root));
  const visuals=await readFile(new URL(renamed.get('visuals.css'),root),'utf8');
  const embedded=visuals.match(/data:image\/svg\+xml;base64,([A-Za-z0-9+/=]+)/g)||[];
  if(!embedded.some(uri=>Buffer.from(uri.split(',')[1],'base64').toString().includes('id="letter-M"')) || visuals.includes('/navigation/glyph-field.svg'))
    throw Error('Trama dei glifi assente dal foglio di stile condiviso');
  const required = new Set(routes);
  const missing = new Set();
  const extensions = /\.(?:avif|bin|css|gif|glb(?:\.gz)?|gltf|html|ico|jpe?g|js|json|ktx2|mjs|mp[34]|ogg|otf|pdf|png|svg|ttf|txt|wasm|webm|webp|woff2?|xml)$/i;
  const notices = {
    'assets/fonts/InterVariable-61fb6b13d8.woff2': 'assets/fonts/Inter-OFL.txt',
    'projects/vendor/model-viewer.min.js': 'projects/vendor/model-viewer.LICENSE',
    'studio/v30/engine30-chibi.js': 'studio/v30/THIRD-PARTY-LICENSES.txt',
  };
  // Hashed names (dist/) are looked up by the name they have in public/.
  const named = file => original.get(file) || file;
  function add(raw, from) {
    if (!raw || raw.startsWith('#') || raw.includes('${')) return;
    const url = new URL(raw, new URL(from, origin));
    if (url.origin !== origin) return;
    const pathname = decodeURIComponent(url.pathname.slice(1));
    const file = pathname.endsWith('/') ? pathname+'index.html' : pathname;
    if (files.has(file)) required.add(file);
    else if (extensions.test(url.pathname)) missing.add(file + '  ←  ' + from);
  }
  function sources(srcset, from) {
    for (const candidate of srcset.split(',')) add(candidate.trim().split(/\s+/)[0], from);
  }
  function cssURLs(text, from) {
    for (const [,value] of text.matchAll(/url\(\s*["']?([^)"'\s]+)["']?\s*\)/gi)) add(value, from);
    for (const [,value] of text.matchAll(/@import\s+["']([^"']+)["']/gi)) add(value, from);
  }
  function markup(text, from) {
    for (const [,attr,,value] of text.matchAll(/\s((?:data-)?(?:srcset|src|preview|oven)|href|poster)=(["'])(.*?)\2/gs)) {
      if (attr.endsWith('srcset')) sources(value, from);
      else add(value, from);
    }
    for (const [,value] of text.matchAll(/property="og:image"\s+content="([^"]+)"/g)) add(value, from);
    // The Organization logo is also referenced independently of the dock.
    if(text.includes('/navigation/memento-facet.webp')) add('/navigation/memento-facet.webp',from);
    cssURLs(text, from);
  }
  function interactiveViews(html, from) {
    if (html.includes('id="project-grid"')) {
      const tiles=html.match(/<a class="project-tile [\s\S]*?<\/a>/g)||[];
      if(tiles.length!==portfolio.length || tiles.some(t=>/tile-arrow|data-chevron/.test(t) ||
        !t.includes('class="tile-caption"') || !t.includes('class="tile-visual"')))
        throw Error('Verifica delle copertine non superata in '+from);
    }
    if (html.includes('class="mm-scrollbar"')) {
      for (const [,id] of html.matchAll(/class="mm-scrollbar" [^>]+aria-controls="([^"]+)"/g)) {
        if(!html.includes('id="'+id+'"'))throw Error('Destinazione della barra di scorrimento assente in '+from+' → '+id);
      }
      if(!html.includes('/js/scroll-cue.'))throw Error('Barra di scorrimento senza script in '+from);
    }
    if (html.includes('class="mm-dock"')) {
      const studio=html.includes('data-memento-native="studio"');
      const wall='<div class="mm-glyph-field" aria-hidden="true"><i class="mm-wall"></i><canvas></canvas></div>';
      if(!html.includes('<body>'+(studio?'':wall)+'<div class="mm-page">') ||
         !html.includes('href="/'+renamed.get('visuals.css')+'"') ||
         (html.match(/class="mm-glyph-field"/g)||[]).length!==(studio?0:1))
        throw Error('Separazione sfondo e contenuto assente in '+from);
      for(const icon of ['cursor','cursor-link']){
        if(!html.includes('href="/navigation/'+icon+'.svg?v=71"'))throw Error('Cursore non precaricato in '+from);
      }
      if(!html.includes('@view-transition{navigation:auto}'))throw Error('Transizione assente in '+from);
      if (/\sdata-fit[ >]|class="legal-page-head"/.test(html)) {
        const gate=html.indexOf("dataset.mmArrival='prepare'");
        const type=html.indexOf('<script type="module" src="/'+renamed.get('js/chapter-titles.mjs')+'"');
        const site=html.indexOf('src="/'+renamed.get('js/site.mjs')+'"');
        if (gate<0 || type<=gate || site<=type || site>html.indexOf('</head>') ||
            type!==html.indexOf('<script type="module"'))
          throw Error('Avvio dei titoli fuori sequenza in '+from);
      }
      const rail=html.split('class="mm-dock"')[1].split('</nav>')[0];
      if(rail.includes('class="mm-nav-label"') || [...rail.matchAll(/<a class="mm-link" [^>]+aria-label="[^"]+"/g)].length!==slugs.length)
        throw Error('Nomi accessibili del dock mancanti in '+from);
      const atlas='/navigation/dock-64.png';
      if(!html.includes('as="image" href="'+atlas+'"'))throw Error('Precaricamento icone mancante in '+from);
      add(atlas,from);
      const tiles=rail.match(/<a class="mm-link" [\s\S]*?<\/a>/g)||[];
      const prefix=/<html[^>]* lang="en"/.test(html)?'/en/':'/';
      const ids=['memento','services','projects','levelup','start'];
      for(const [i,slug] of slugs.entries()){
        const link=tiles[i], id=ids[i];
        if(!link?.includes('data-page="'+slug+'" href="'+prefix+slug+'/"') ||
           !link.includes('--plate-x:'+i*25+'%') || !link.includes('class="mm-plate"') ||
           !link.includes('id="plate-'+id+'" d="M') || !link.includes('id="cut-'+id+'"') ||
           !link.includes('/navigation/'+id+'-flow-53.png')) throw Error('Icona o link del dock non valido in '+from+' → '+slug);
      }
      for (const name of (html.includes('id="seta-stage"') ? ['dock'] : ['dock','lang'])) {
        const path='/navigation/'+name+'-flow-53.png';
        if(!html.includes(path))throw Error('Mappa di rifrazione assente in '+from+' → '+path);
        add(path,from);
      }
    }
    // The full-screen link follows the five addresses actually served in the dock.
    if (html.includes('id="seta-stage"')) {
      const controls=[...html.matchAll(/data-step="([^"]+)"/g)];
      if(controls.length!==1 || controls[0][1]!=='1' || html.includes('data-lang-switch') || html.includes('seta-up'))
        throw Error('Controlli della home non validi in '+from);
      const names=[...html.matchAll(/<a class="mm-link" [^>]+aria-label="([^"]+)"/g)].map(m=>m[1]);
      if(names.join('|')!==labels.join('|'))throw Error('Nomi della home non allineati in '+from);
      const prefix = /<html[^>]* lang="en"/.test(html) ? '/en/' : '/';
      const links = [...html.matchAll(/<a class="mm-link" data-page="([^"]+)" href="([^"]+)"/g)];
      if (links.length !== slugs.length) throw Error('Numero di destinazioni errato in ' + from);
      slugs.forEach((slug, index) => {
        const path = prefix + slug + '/';
        if (links[index][1] !== slug || links[index][2] !== path || !files.has(path.slice(1)+'index.html')) {
          throw Error('Destinazione non valida in ' + from + ' → ' + path);
        }
        add(path, from);
      });
    }
    if (html.includes('id="project-view"')) {
      for (const project of portfolio) {
        add('/projects/dati/' + project.id + '.json', from);
        for (const art of [project.cover,project.cover.wide,project.cover.tall]) {
          if (art?.src) add(art.src,from);
          if (art?.small) add(art.small,from);
        }
        markup(detailMarkup(project), from);
        for (const [index, player] of project.players.entries()) {
          markup(playerMarkup(project,index), from);
          if (player.embed) add(player.embed,from);
          for (const [,src] of player.previews || []) add(src,from);
          if (player.type === 'model') {
            const {directory,frames}=player.turntable;
            if(!player.model.startsWith('/projects/assets/models/') ||
               !directory.startsWith('/projects/assets/models/') || !Number.isInteger(frames) || frames<2)
              throw Error('Modello o sequenza locale assente per '+project.id);
            add(player.model,from);
            for(let i=0;i<frames;i++)add(directory+'/'+String(i).padStart(2,'0')+'.webp',from);
          }
          if (player.type === 'pdf') {
            for (const page of player.pages) {
              add(page.src,from);
              if (page.small) add(page.small,from);
            }
          }
        }
      }
    }
    if (html.includes('id="service-detail"')) {
      if (/category-sections|service-carousel|class="category-section"/.test(html)
        || (html.match(/class="carousel /g)||[]).length!==1
        || !html.includes('id="bundle-boards"') || !html.includes('id="group-digital"') || !html.includes('id="group-physical"')
        || catalogue.categories.some(c=>!html.includes('id="'+c.id+'"'))
        || catalogue.services.some(s=>!html.includes('data-service="'+s.id+'"')))
        throw Error('Servizi · verifica bundle e cataloghi in '+from);
      for (const item of [...catalogue.services, ...catalogue.bundles]) markup(detail(item), from);
    }
    if (/(?:^|\/)start\/index\.html$/.test(from)) {
      const blocks = ['mm-map-link','atlante','progetto','memento-percorso','faq','faq-title'].map(id => html.indexOf('id="'+id+'"'));
      if (blocks.some((offset,i) => offset < 0 || (i && offset <= blocks[i-1])) ||
          !html.includes('class="location-photo"') || !html.includes('class="location-details"') ||
          !/<\/article>\s*<div class="faq-tabs"/.test(html))
        throw Error('Start · posizione della scheda, del viaggio o delle FAQ errata in '+from);
      for (const name of atlasFiles) add(name,from);
    }
    if (/(?:^|\/)(?:start|levelup)\/index\.html$/.test(from)) {
      if ((html.match(/id="memento-percorso"/g)||[]).length!==1 || (html.match(/class="lead-slot"/g)||[]).length!==3
        || !/id="progetto" data-wa="\d+" data-mail="[^"]+@[^"]+"/.test(html))
        throw Error('Percorso di contatto incompleto in '+from);
      for(const image of ['orb','threads','silk'])add('/levelup/assets/brief/'+image+'.webp',from);
    }
    if (html.includes('id="lu-mount"')) {
      if(benefits[0].asset!==levelUpCover)throw Error('Home and LevelUp must preload the same cover');
      for(const crop of ['desktop','mobile'])for(const item of benefits)add(photoURL(item.asset,crop),from);
      const photos=[...html.matchAll(/<img [^>]*class="card-art"[^>]*>/g)].map(m=>m[0]);
      if(photos.length!==benefits.length||photos.some(tag=>!tag.includes(' src="')||tag.includes('data-src='))||
         !html.includes('data-opening-deck')||!html.includes('--tiny-wide:url(')||!html.includes('--tiny-phone:url('))
        throw Error('LevelUp first paint check failed in '+from);
      for (const asset of [...labAssets,...menu.map(d=>d.photo)]) add(asset,from);
      add('/levelup/food/catalog.json',from);
      add('/levelup/food/config.json',from);
      add('/levelup/food/fx/LICENSE.md',from);
    }
    if (html.includes('id="demo-panel"')) {
      for (const id of ['stop-demo','link-demo','expand-demo']) {
        if (!html.includes('id="'+id+'"')) throw Error('Comando del player assente in '+from+' → '+id);
      }
      if (!html.includes('id="link-demo" href="'+experiences[0].url+'"')) throw Error('Link iniziale errato in '+from);
      for (const {id} of experiences) {
        const art = experienceArt(id);
        add(art.icon, from);
        add(art.source, from);
        add(art.phone, from);
        add(art.desk, from);
        add(art.mid, from);
        sources(art.srcset, from);
      }
    }
  }
  for (const file of required) {
    if (notices[named(file)]) add('/'+notices[named(file)], file);
    if (file==='levelup/food/catalog.json') {
      const catalogue=JSON.parse(await readFile(new URL(file,root),'utf8'));
      for(const row of catalogue.items) for(const key of ['image','reveal','thumbnail','cardImage','cardReveal']) if(row[key])add(row[key],file);
      for(const category of catalogue.categories)add('assets/categories/'+category.id+'.webp',file);
    }
    if(named(file)==='levelup/food/venue.js') {
      for(const [,path] of (await readFile(new URL(file,root),'utf8')).matchAll(/'(venue\/[\w/-]+)'/g))add('assets/'+path+'.webp',file);
    }
    if (!/\.(?:html|svg|css|js|mjs|json)$/i.test(file)) continue;
    const text = await readFile(new URL(file, root),'utf8');
    if (/\.(?:html|svg)$/i.test(file)) {
      // Relative addresses follow <base href>, as in the browser.
      const base = text.match(/<base href="\/([^"]*)"/)?.[1];
      markup(text,base !== undefined ? base+'index.html' : file);
      if (file.endsWith('.html')) interactiveViews(text,base !== undefined ? base+'index.html' : file);
    }
    else if (file.endsWith('.css')) cssURLs(text,file);
    else {
      // Walk imports, root-relative paths, workers and URL constructors. A
      // filename painted on the studio's virtual monitors is ordinary text.
      for (const [,value] of text.matchAll(/["'`]((?:\/(?!\/)|(?:\.\.?\/)+)[\w./%+@-]+(?:[?#][\w&%=./-]+)?)["'`]/gi)) add(value,file);
      for (const [,value] of text.matchAll(/\b(?:new URL|new Worker|fetch|import|importScripts)\(\s*["'`]([^"'`$\n]+)["'`]/g)) add(value,file);
      if (named(file) === 'studio/v30/engine30-chibi.js') {
        add('./seta-idle.webp',file);
        // Art, video fallbacks and the same five IDs on every language version.
        for(const actor of ['nuru','gian'])add('./'+actor+'-cast.webp',file);
        for(const filePath of [reelAtlas,reelPoster]) add(filePath,file);
        for(const screen of reelScreens) {
          const item=portfolio.find(p=>p.id===screen.project);
          const clip=item?.players.find(m=>m.type==='reel' && m.url.endsWith('/'+screen.id));
          const embed=new URL(youtubeReel(screen));
          if(!clip || embed.origin!=='https://www.youtube-nocookie.com' ||
            embed.pathname!==new URL(clip.embed).pathname || embed.searchParams.get('autoplay')!=='1' ||
            embed.searchParams.get('mute')!=='1') throw Error('Reel Studio non valido '+screen.title);
          add(embed.href,file);
        }
        // V30 streams both resolutions and chooses actor files and LOD at runtime.
        for (const [,name] of text.matchAll(/"(surface-[a-f0-9]+(?:-2048)?\.webp|pocket\.png|preludes\.png)"/g)) add(name,file);
        const dir = text.match(/"(\.\/chibi-[a-f0-9]+\/)"/)?.[1];
        if (!dir) throw Error('Cartella personaggi di Studio V30 non trovata');
        for (const name of ['gian','nuru']) for(const ext of ['.webp','.rig.gz']) add(dir+name+ext,file);
        for (const name of ['studio','motion']) add(dir+name+'-lod.bin.gz',file);
      }
    }
  }
  const orphaned = [...files].filter(file => !required.has(file)).map(file => 'public/'+file);
  const photos = new URL('../foto/',root);
  try { orphaned.push(...(await listFiles(photos)).map(file => 'foto/'+file)); }
  catch (error) { if (error.code !== 'ENOENT') throw error; }
  const issues = [];
  if (missing.size) issues.push('Risorse mancanti:\n' + [...missing].sort().join('\n'));
  if (orphaned.length) issues.push('File estranei alla distribuzione:\n' + orphaned.sort().join('\n'));
  if (issues.length) throw Error(issues.join('\n\n'));
  return required.size;
}

async function listFiles(root, directory='') {
  const result = [];
  for (const entry of await readdir(new URL(directory || '.',root), {withFileTypes:true})) {
    const path = posix.join(directory,entry.name);
    if (entry.isDirectory()) result.push(...await listFiles(root,path+'/'));
    else result.push(path);
  }
  return result;
}
