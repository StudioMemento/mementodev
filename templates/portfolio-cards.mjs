import {domains} from '../public/projects/catalogue.js';
import {escapeHTML, coverPicture} from '../public/projects/media.js';
import {chevronMark,icon} from '../public/js/interface-icons.mjs';

const filterIcons = {all:'grid', web:'web', '3d':'cube', video:'film', visual:'aperture', design:'pen', branding:'brand'};

export function filtersMarkup() {
  return [['all','Tutti'], ...Object.entries(domains)].map(([id,label]) => `<button type="button" class="filter-chip" data-domain="${id}" aria-controls="project-grid" aria-pressed="${id === 'all'}">${icon(filterIcons[id])}<span>${label}</span></button>`).join('');
}

export function tileMarkup(project, eager) {
  const {id,title,layout,domains:tags} = project;
  return `<a class="project-tile ${layout}${project.mobileWide ? ' mobile-wide' : ''} mm-tab" id="tile-${id}" href="/portfolio/${id}/" data-action="open-project" data-id="${id}" data-domains="${tags.join(' ')}" aria-label="Apri progetto ${escapeHTML(title)}" aria-describedby="domain-${id}" aria-haspopup="dialog" aria-controls="project-view">
    <span class="tile-frame"><span class="tile-visual">${coverPicture(project,eager)}</span></span>
    ${chevronMark('diagonal','tile-arrow')}
    <span class="tile-caption"><span class="tile-domains" id="domain-${id}">${tags.map(key=>domains[key]).join(' · ')}</span><span class="tile-name mm-type">${escapeHTML(title)}</span></span></a>`;
}

// Keep consecutive editions of a series on one row, even in a filtered grid.
export function portfolioMarkup(projects) {
  const tiles = [];
  for (let i=0; i<projects.length; i++) {
    const current=projects[i], next=projects[i+1];
    const tile=tileMarkup(current,i<4);
    if (!current.pairNext) { tiles.push(tile); continue; }
    if (next?.id !== current.pairNext || current.layout!=='square' || next.layout!=='square'
        || current.domains.join(' ')!==next.domains.join(' ')) throw Error('Coppia Portfolio non valida per '+current.id);
    tiles.push(`<div class="project-pair">${tile}${tileMarkup(next,i+1<4)}</div>`);
    i++;
  }
  return tiles.join('');
}
