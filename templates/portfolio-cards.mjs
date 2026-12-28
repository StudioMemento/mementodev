import {domains} from '../public/projects/catalogue.js';
import {escapeHTML, coverPicture} from '../public/projects/media.js';
import {chevronMark} from '../public/js/interface-icons.mjs';

import { glassSymbol } from './navigation.mjs';
import { filterRevision } from '../scripts/category-glass.mjs';
import { catalogueLayout } from '../public/projects/grid.js';

export function filtersMarkup() {
  const caption = label => label === '3D' ? label : label[0] + label.slice(1).toLowerCase();
  return [['all','Tutti'], ...Object.entries(domains)].map(([id,label]) => `<button type="button" class="filter-chip" data-domain="${id}" aria-controls="project-grid" aria-pressed="${id === 'all'}">${glassSymbol('filter-'+id,'/navigation/filter-'+id,filterRevision(id))}<span class="mm-nav-label">${caption(label)}</span></button>`).join('');
}

export function tileMarkup(project, eager, spans) {
  const {id,title,layout,domains:tags} = project;
  return `<a class="project-tile ${layout}${project.mobileWide ? ' mobile-wide' : ''} mm-tab" id="tile-${id}" style="--s2:${spans[0]};--s3:${spans[1]};--s4:${spans[2]}" href="/portfolio/${id}/" data-action="open-project" data-id="${id}" ${project.pairNext?`data-pair="${project.pairNext}" `:''}${project.panorama?'data-panorama ':''}data-domains="${tags.join(' ')}" aria-label="Apri progetto ${escapeHTML(title)}" aria-haspopup="dialog" aria-controls="project-view">
    <span class="tile-frame"><span class="tile-visual">${coverPicture(project,eager,spans)}</span></span>
    ${chevronMark('diagonal','tile-arrow')}
    <span class="tile-caption"><span class="tile-name">${escapeHTML(title)}</span></span></a>`;
}

export function portfolioMarkup(projects) {
  const layout=catalogueLayout(projects);
  return projects.map((project,i)=>tileMarkup(project,i<4,layout[i])).join('');
}
