import { readyChevron } from '../public/js/interface-icons.mjs';
const escape = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const bannerPhoto = 'src="/assets/ready/ignition.webp" srcset="/assets/ready/ignition-800.webp 800w, /assets/ready/ignition-1280.webp 1280w, /assets/ready/ignition.webp 1962w" sizes="(max-width:767px) 80vw, (max-width:1279px) 70vw, (min-width:1600px) and (min-aspect-ratio:21/10) 40vw, 60vw" width="1962" height="801" alt="" loading="lazy" decoding="async"';
const bannerArt = `<span class="mm-ready-media" aria-hidden="true"><img class="mm-ready-art" ${bannerPhoto}></span><canvas class="mm-ready-sweep" aria-hidden="true"></canvas>`;
const electric = '<canvas class="mm-ready-electric" aria-hidden="true"></canvas>';
const bannerChevron = readyChevron();

export function contactEnding({section, id, href, footer}) {
  return `<div class="mm-ending">
    <section class="mm-ready-section" id="${escape(section)}" aria-label="Contatti">
      <a class="mm-ready mm-tab" id="${escape(id)}" lang="en" aria-label="Ready to start?" href="${escape(href)}">
        <div class="mm-ready-face">${bannerArt}<span class="mm-ready-label" aria-hidden="true">
          <span class="mm-ready-line mm-type">Ready to</span>
          <span class="mm-ready-line mm-type">start ?</span>
        </span></div>${electric}${bannerChevron}
      </a>
    </section>
    ${footer}
  </div>`;
}
