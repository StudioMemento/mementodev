import { steps } from '../public/levelup/src/content.js';
import { campaignPicture } from '../public/js/campaign-images.mjs';
import { escape } from '../public/levelup/src/benefit-markup.js';

export function stepMarkup() {
  return steps.map((step,index) => `<li class="step-slot" style="--step:${index}"><article class="step-card cut-frame mm-tab" aria-labelledby="fase-${step.id}">
    ${campaignPicture('step-'+step.id,`class="step-photo" width="1890" height="810" loading="lazy" decoding="async" alt="${escape(step.alt)}"`)}
    <span class="step-number" aria-hidden="true">${String(index+1).padStart(2,'0')}</span>
    <div class="step-copy"><h3 class="gradient-text mm-type" id="fase-${step.id}">${escape(step.title)}</h3><p>${escape(step.lead)}</p></div>
  </article></li>`).join('');
}
