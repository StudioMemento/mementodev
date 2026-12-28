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
// The dock remains legible from the first HTML paint, independently of
// the optional raster finish, mask support and the JavaScript lifecycle.
const frame=[[-1,1-corner],[-1+corner,1],[1,1],[1,-1+corner],[1-corner,-1],[-1,-1]];
const contours=apertures.map(holes=>[frame,...holes].map(ring=>{
  // Omit subpixel samples on straight segments, preserving all the cuts.
  const xy=ring.map(([x,y])=>[Math.round(1600+1565*x)/10,Math.round(1600-1565*y)/10]);
  const points=xy.filter(([x,y],i)=>!i||x!==xy[i-1][0]||y!==xy[i-1][1]);
  return 'M'+points.map(pair=>pair.join(' ')).join(' ')+'Z';
}).join(''));
function dockVector(id,index){
  return `<svg class="mm-plate" shape-rendering="geometricPrecision" viewBox="0 0 320 320" width="38" height="38" aria-hidden="true" focusable="false">
    <defs><linearGradient id="light-${id}" x2=".8" y2="1">
      <stop stop-color="#fff"/><stop offset=".27" stop-color="currentColor"/>
      <stop offset=".55" stop-color="currentColor" stop-opacity=".74"/><stop offset=".82" stop-color="currentColor"/>
      <stop offset="1" stop-color="#fff"/></linearGradient>
      <clipPath id="cut-${id}" clipPathUnits="objectBoundingBox"><use href="#plate-${id}" transform="scale(.003125)" clip-rule="evenodd"/></clipPath></defs>
    <path id="plate-${id}" d="${contours[index]}" fill-rule="evenodd" clip-rule="evenodd" fill="url(#light-${id}) currentColor"/></svg>`;
}
export function glassSymbol(id,map,revision=53,index) {
  const lens = `<svg width="0" height="0" aria-hidden="true" focusable="false"><defs>
      <filter id="glass-${id}" x="0%" y="0%" width="100%" height="100%" color-interpolation-filters="sRGB">
        <feImage href="${map}-flow-${revision}.png" width="100%" height="100%" preserveAspectRatio="none" result="normal"/>
        <feDisplacementMap in="SourceGraphic" in2="normal" scale="8" xChannelSelector="R" yChannelSelector="G"/>
      </filter></defs></svg>`;
  const dock=Number.isInteger(index);
  const props=dock ? `--plate-x:${index*100/(PAGES.length-1)}%;--plate-cut:url(#cut-${id})`
    : `--glass-clear:url('${map}-ice-${revision}.png');--glass-mask:url('${map}-mask-${revision}.png');--glass-selected:url('${map}-amber-${revision}.png')`;
  return `<span class="mm-nav-symbol" style="${props};--refract:url(#glass-${id})" aria-hidden="true">${lens}${dock?dockVector(id,index):'<i class="mm-bevel"></i>'}<i class="mm-lens"></i></span>`;
}

// Sibling of the foreground, including on deep links. Keep the two layers
// independent even before the first script runs.
export const glyphLayer = '<div class="mm-glyph-field" aria-hidden="true"><i class="mm-wall"></i><canvas></canvas></div>';

export function navigation(slug, scrollTarget=pageScrollTargets[slug]) {
  const home=slug==='home', missing=slug==='404';
  const links = PAGES.map(({id, slug: destination, label}, index) => {
    label = home ? labels[index] : navigationLabel(destination, label);
    const tint = home ? ` style="--dock-tint:${palettes[index][1].map(c=>Math.round(c*255)).join(' ')}"` : '';
    const current = destination === slug ? 'page' : home && destination === 'studio' ? 'location' : '';
    const href = `/${destination}/`;
    // Keep an accessible name even when the global dock is icon-only.
    const map = '/navigation/' + id;
    return `<a class="mm-link" data-page="${destination}" href="${href}" aria-label="${label}"${tint}${current ? ` aria-current="${current}"` : ''}>${glassSymbol(id,map,53,index)}</a>`;
  }).join('');
  const surfaces=(home?['dock']:['dock','lang']).map((name,i)=>`<filter id="glass-${name}" x="0%" y="0%" width="100%" height="100%" color-interpolation-filters="sRGB">
    <feImage href="/navigation/${name}-flow-53.png" width="100%" height="100%" preserveAspectRatio="none" result="normal"/>
    <feDisplacementMap in="SourceGraphic" in2="normal" scale="${i?10:21}" xChannelSelector="R" yChannelSelector="G"/>
    </filter>`).join('');
  const dock = `<svg aria-hidden="true" focusable="false" style="position:absolute" width="0" height="0"><defs>${surfaces}</defs></svg><nav class="mm-dock" aria-label="Navigazione principale">${links}</nav>`;
  const cue = scrollTarget ? scrollCue('Scorri la pagina', scrollTarget) : '';
  // The gradual blur under the logotype and over the dock: continuous, cumulative diffusion at both edges.
  const blur = '<i></i>'.repeat(5);
  const bands = home ? '' : `<div class="mm-blur mm-blur-top" aria-hidden="true">${blur}</div><div class="mm-blur mm-blur-bottom" aria-hidden="true">${blur}</div>`;
  return `<div class="mm-site-chrome">${bands}<header class="mm-header"><a class="mm-brand" href="${home||missing||slug==='legal'?'/':'/#'+slug}" aria-label="Memento — torna alla home"><span class="mm-letter-row">${mark}</span></a></header>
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
