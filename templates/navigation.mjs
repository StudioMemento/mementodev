import { apertures, corner, labels, palettes } from '../public/js/seta-forms.mjs';
import { readFile } from 'node:fs/promises';
import { PAGES } from './home-config.mjs';
import { tile, TILE_COLS, TILE_ROWS, TILE_PITCH } from '../public/js/effects/glyph-tile.mjs';

// The same traced alpha-vector shapes supply the masthead and the decorative margin pattern.
const source = await readFile(new URL('./glyphs.svg',import.meta.url),'utf8');
const symbols = [...source.matchAll(/<symbol id="letter-(\w)" viewBox="([^"]+)">([\s\S]*?)<\/symbol>/g)];
const glyphs = new Map(symbols.map(([,letter,box,shape]) => [letter,{box,shape}]));
const letters = [...'MEMENTO'];
const mark = letters.map(letter => {
  const {box,shape}=glyphs.get(letter);
  const [, ,w,h]=box.split(' ').map(Number);
  return `<svg class="mm-glyph" viewBox="${box}" style="--glyph-aspect:${(w/h).toFixed(7)}" aria-hidden="true" focusable="false">${shape}</svg>`;
}).join('');

export const pageScrollTargets = {services:'memento-catalogo', portfolio:'main', levelup:'levelup', start:'start', legal:'informazioni-legali', '404':'main'};

export function scrollCue(label, target, hidden=false) {
  return `<div class="mm-scrollbar" role="scrollbar" tabindex="0" aria-label="${label}" aria-controls="${target}" aria-orientation="vertical" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"${hidden?' hidden':''}><span class="mm-scrollbar-thumb" aria-hidden="true"></span></div>`;
}

// Dock names in the page language (the English pages translate them); the section
// brands Studio, Portfolio and LevelUp stay as they are.
const DOCK_NAMES = {services:'Servizi', start:'START'};
export function navigationLabel(slug, label) { return DOCK_NAMES[slug] || label; }
// The critical portfolio glyph is visible even on connections that filter
// /navigation/projects-*.png. Trace it from the exact same cuts as the glass.
const frame=[[-1,1-corner],[-1+corner,1],[1,1],[1,-1+corner],[1-corner,-1],[-1,-1]];
const folder=[frame,...apertures[2]].map(ring=>'M'+ring.map(([x,y])=>
  (16+x*15.65).toFixed(2)+' '+(16-y*15.65).toFixed(2)).join('L')+'Z').join('');
const folderIcon=(clear,highlight)=>`<svg class="mm-folder" data-ice="${clear}" data-amber="${highlight}" viewBox="0 0 32 32" aria-hidden="true" focusable="false">
  <defs><linearGradient id="mm-folio-light" x2=".8" y2="1">
    <stop stop-color="#fff"/><stop offset=".29" stop-color="currentColor" stop-opacity=".46"/>
    <stop offset=".67" stop-color="currentColor" stop-opacity=".88"/><stop offset=".91" stop-color="currentColor" stop-opacity=".43"/>
    <stop offset="1" stop-color="#fff"/></linearGradient></defs>
  <path d="${folder}" fill-rule="evenodd" fill="url(#mm-folio-light)" stroke="currentColor" stroke-width=".58"/></svg>`;
export function glassSymbol(id,map,revision=53,home=false) {
  const lens = `<svg width="0" height="0" aria-hidden="true" focusable="false"><defs>
      <filter id="glass-${id}" x="0%" y="0%" width="100%" height="100%" color-interpolation-filters="sRGB">
        <feImage href="${map}-flow-${revision}.png" width="100%" height="100%" preserveAspectRatio="none" result="normal"/>
        <feDisplacementMap in="SourceGraphic" in2="normal" scale="8" xChannelSelector="R" yChannelSelector="G"/>
      </filter></defs></svg>`;
  const clear=home?`${map}-tint-57.png`:`${map}-ice-${revision}.png`;
  const highlight=home?clear:`${map}-amber-53.png`;
  const warm=revision===53?`;--glass-warm:${home?'var(--glass-clear)':"url('"+highlight+"')"}`:'';
  const glass =
      `class="mm-nav-symbol" style="--glass-clear:url('${clear}')${warm};--refract:url(#glass-${id})"`;
  return `<span ${glass} aria-hidden="true">${lens}${id==='projects'&&revision===53?folderIcon(clear,highlight):''}<i class="mm-bevel"></i><i class="mm-lens"></i></span>`;
}

export function navigation(slug) {
  const home=slug==='home', missing=slug==='404';
  const links = PAGES.map(({id, slug: destination, label}, index) => {
    label = home ? labels[index] : navigationLabel(destination, label);
    const tint = home ? ` style="--dock-tint:${palettes[index][1].map(c=>Math.round(c*255)).join(' ')}"` : '';
    const current = destination === slug ? 'page' : home && destination === 'studio' ? 'location' : '';
    const href = `/${destination}/`;
    // Keep an accessible name even when the global dock is icon-only.
    const map = '/navigation/' + id;
    return `<a class="mm-link" data-page="${destination}" href="${href}" aria-label="${label}"${tint}${current ? ` aria-current="${current}"` : ''}>${glassSymbol(id,map,53,home)}</a>`;
  }).join('');
  const surfaces=(home?['dock']:['dock','lang']).map((name,i)=>`<filter id="glass-${name}" x="0%" y="0%" width="100%" height="100%" color-interpolation-filters="sRGB">
    <feImage href="/navigation/${name}-flow-53.png" width="100%" height="100%" preserveAspectRatio="none" result="normal"/>
    <feDisplacementMap in="SourceGraphic" in2="normal" scale="${i?10:21}" xChannelSelector="R" yChannelSelector="G"/>
    </filter>`).join('');
  const dock = `<svg aria-hidden="true" focusable="false" style="position:absolute" width="0" height="0"><defs>${surfaces}</defs></svg><nav class="mm-dock" aria-label="Navigazione principale">${links}</nav>`;
  const cue = pageScrollTargets[slug] ? scrollCue('Scorri la pagina', pageScrollTargets[slug]) : '';
  // The gradual blur under the logotype and over the dock: continuous, cumulative diffusion at both edges.
  const blur = '<i></i>'.repeat(5);
  const bands = home ? '' : `<div class="mm-blur mm-blur-top" aria-hidden="true">${blur}</div><div class="mm-blur mm-blur-bottom" aria-hidden="true">${blur}</div>`;
  const field = home || slug === 'studio' ? '' : '<div class="mm-glyph-field" aria-hidden="true"><canvas></canvas></div>';
  return `${field}<div class="mm-site-chrome">${bands}<header class="mm-header"><a class="mm-brand" href="${home||missing||slug==='legal'?'/':'/#'+slug}" aria-label="Memento — torna alla home"><span class="mm-letter-row">${mark}</span></a></header>
  ${dock}</div>${cue}`;
}

// The wall at rest: the tile of glyph-tile.mjs, in grey. The live field lights the same letters.
export function glyphField(fill=2/3) {
  const inset=(1-fill)*TILE_PITCH/2, size=TILE_PITCH*fill;
  const uses=tile.chars.map(({col,row,char,opacity})=>`<use href="#letter-${char}" x="${col*TILE_PITCH+inset}" y="${row*TILE_PITCH+inset}" width="${size}" height="${size}" opacity="${opacity.toFixed(3)}"/>`);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${TILE_COLS*TILE_PITCH}" height="${TILE_ROWS*TILE_PITCH}" viewBox="0 0 ${TILE_COLS*TILE_PITCH} ${TILE_ROWS*TILE_PITCH}"><defs>${symbols.map(m=>m[0]).join('')}</defs><g fill="#b9b2a8">${uses.join('')}</g></svg>`;
}

// Five reusable vectors in four inks, rasterized once by the field at device resolution:
// two warm rows for what the pointer touches, two greys for the wall on its own.
export function glyphAtlas(coverage=2/3) {
  const size=12*coverage, inset=(12-size)/2;
  const rows = ['#ff8210', '#ffa05f', '#9c958c', '#ebe6de'].map((fill, row) => {
    const shapes = [...glyphs.keys()].map((key, index) => `<use href="#letter-${key}" x="${index*12+inset}" y="${row*12+inset}" width="${size}" height="${size}"/>`);
    return `<g fill="${fill}">${shapes.join('')}</g>`;
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="384" viewBox="0 0 60 48"><defs>${symbols.map(match=>match[0]).join('')}</defs>${rows.join('')}</svg>`;
}
