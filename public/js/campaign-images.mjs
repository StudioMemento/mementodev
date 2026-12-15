// Filenames identify the same photograph across the art-directed exports.
export function photoURL(name, crop = 'desktop') {
  if (name.startsWith('home-')) return `/assets/home/${crop}/${name.slice(5)}.webp?v=67-cinema-glifi`;
  let revision = 74;
  if (crop === 'mobile' && name.startsWith('domain-') && name !== 'domain-video') revision = 80;
  else if (name === 'domain-video') revision = 79;
  else if (name === 'step-idea') revision = 78;
  else if (name === 'domain-design') revision = 77;
  else if (name.startsWith('step-')) revision = 76;
  else if (crop === 'icons' || name.startsWith('domain-')) revision = 75;
  return `/levelup/assets/${crop}/${name}.webp?v=${revision}`;
}
const phone = '(max-width:767px)';
export const homePortraitMedia = '(max-aspect-ratio:25/27)';

export function campaignPicture(name, imageAttributes, deferred = false, pictureClass = 'campaign-photo') {
  const attr = deferred ? 'data-srcset' : 'srcset';
  const home = name?.startsWith('home-');
  const source = (crop, media) => `<source data-crop="${crop}" media="${media}"${name ? ` ${attr}="${photoURL(name,crop)}"` : ''}>`;
  const tablet = home ? source('tablet', `(min-width:600px) and ${homePortraitMedia}`) : '';
  const fallback = name ? ` ${deferred ? 'data-src' : 'src'}="${photoURL(name)}"` : '';
  return `<picture class="${pictureClass}">${tablet}${source('mobile',home ? homePortraitMedia : phone)}<img${fallback} ${imageAttributes}></picture>`;
}

