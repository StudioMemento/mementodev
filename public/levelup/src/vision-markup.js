import { sharpChevron } from '../../js/interface-icons.mjs';
import { visions } from './content.js';
import { escape } from './benefit-markup.js';
import { t } from '../../js/lang.mjs';

function plate(id, state, description) {
  const alt = description ? ` role="img" aria-label="${escape(description)}"` : '';
  return `<div class="vision-render"${alt} style="--shot:url('/levelup/assets/vision-creative22/${id}-${state}.webp')"></div>`;
}

export function visionMarkup() {
  return visions.map(({id, project, title, copy, alt, before, after}) => `
    <article class="vision-card cut-frame mm-tab" data-project="${id}" aria-labelledby="vision-${id}-title">
      <div class="comparison" style="--split:56%" data-before="${escape(before)}" data-after="${escape(after)}">
        <div class="comparison-after">${plate(id, 'after', alt)}</div>
        <div class="comparison-before" aria-hidden="true">${plate(id, 'before')}</div>
        <div class="comparison-control">
          <div class="comparison-divider" aria-hidden="true"><span class="comparison-grip">${sharpChevron('left', 'grip-chevron')}${sharpChevron('right', 'grip-chevron')}</span></div>
          <label class="sr-only" for="range-${id}">${escape(project)}. ${t('Confronta')} ${escape(before)} ${t('e')} ${escape(after)}.</label>
          <input id="range-${id}" type="range" min="0" max="100" value="56" aria-valuetext="56% ${escape(before)}, 44% ${escape(after)}">
        </div>
      </div>
      <div class="vision-copy">
        <h3 class="gradient-text" id="vision-${id}-title">${escape(title)}</h3>
        <p>${escape(copy)}</p>
      </div>
    </article>`).join('');
}
