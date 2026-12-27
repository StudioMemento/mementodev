import { t } from '../../js/lang.mjs';
import { benefits, serviceUrl } from './content.js';
import { chevronMark } from '../../js/interface-icons.mjs';
import { campaignPicture, photoURL } from '../../js/campaign-images.mjs';
export const escape = value => String(value).replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c]));
export const lines = items => items.map(text => `<span>${escape(text)}</span>`).join(' ');
function domainImage(item, eager, wing) {
  const attributes = `class="card-art" data-slider-art alt="${escape(item.alt)}" width="1344" height="576" loading="${eager || wing ? 'eager' : 'lazy'}" decoding="async" fetchpriority="${eager ? 'high' : 'low'}" draggable="false"`;
  return campaignPicture(item.asset, attributes);
}

const openChevron = chevronMark('diagonal', 'open-chevron');
export function benefitMarkup(previews = {}) {
  return benefits.map((item, index) => {
    return `<a class="showcase-card cut-frame mm-tab" data-slide="${index}" href="${serviceUrl(item)}" target="_top" draggable="false" tabindex="${index === 0 ? 0 : -1}" aria-label="${escape(item.domain)}. ${escape(item.title.join(' '))} ${t('Esplora i servizi.')}">
      <div class="mm-slide-face" style="${previews[item.asset]||''}--domain-wide:url('${photoURL(item.asset)}');--domain-phone:url('${photoURL(item.asset,'mobile')}')">
        ${domainImage(item, index === 0, index === 1 || index === benefits.length - 1)}
        <span class="caption-diffusion" aria-hidden="true"></span>
        <span class="benefit-domain mm-type">${escape(item.domain)}</span>${openChevron}
        <div class="benefit-copy"><h2 class="gradient-text mm-type">${lines(item.title)}</h2><p>${lines(item.copy.split('\n'))}</p></div>
      </div><span class="lu-halo" aria-hidden="true"></span></a>`;
  }).join('');
}

export function benefitArrows() {
  return [[-1, 'left', t('precedente')], [1, 'right', t('successivo')]].map(([step, side, label]) =>
    `<button class="rail-arrow" type="button" data-step="${step}" data-no-swipe aria-controls="benefits" aria-label="${t('Dominio')} ${label}">${chevronMark(side, 'rail-chevron')}</button>`
  ).join('');
}

