import { readyChevron } from '../public/js/interface-icons.mjs';
const escape = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const bannerPhoto = 'src="/assets/ready/graphite-amber.webp" srcset="/assets/ready/graphite-amber-800.webp 800w, /assets/ready/graphite-amber-1280.webp 1280w, /assets/ready/graphite-amber.webp 1942w" sizes="(max-width:767px) 80vw, (max-width:1279px) 70vw, (min-width:1600px) and (min-aspect-ratio:21/10) 40vw, 60vw" width="1942" height="809" alt="" loading="lazy" decoding="async"';
const bannerArt = `<span class="mm-ready-media" aria-hidden="true"><img class="mm-ready-art" ${bannerPhoto}></span><canvas class="mm-ready-sweep" aria-hidden="true"></canvas>`;
const electric = '<canvas class="mm-ready-electric" aria-hidden="true"></canvas>';
const bannerChevron = readyChevron();

export function contactEnding({section, id, href, footer}) {
  return `<div class="mm-ending">
    <section class="mm-ready-section" id="${escape(section)}" aria-label="Contatti">
      <a class="mm-ready mm-tab" id="${escape(id)}" href="${escape(href)}">
        <div class="mm-ready-face">${bannerArt}<span class="mm-ready-label mm-type">READY TO START?</span></div>${electric}${bannerChevron}
      </a>
    </section>
    ${footer}
  </div>`;
}

export function readyCard({href, id}) {
  const action = '<span class="mm-ready-action"><span class="mm-type"><span>READY TO</span> <span>START?</span></span></span>';
  return `<a class="mm-ready mm-tab" id="${escape(id)}" href="${escape(href)}"><div class="mm-ready-face">${bannerArt}${action}</div>${electric}${bannerChevron}</a>`;
}
