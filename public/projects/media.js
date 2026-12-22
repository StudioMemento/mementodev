export const escapeHTML = value => String(value ?? '').replace(/[&<>"']/g, char => ({
  '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'
})[char]);

export const gallerySizes = '(max-width:767px) 80vw, (max-width:1279px) 70vw, (min-width:1600px) and (min-aspect-ratio:21/10) 40vw, 60vw';
const tileSizes = '(max-width:767px) 40vw, (max-width:1100px) 24vw, 16vw';
const wideSizes = '(max-width:1100px) 47vw, (max-width:1279px) 35vw, 30vw';

function srcset(image) {
  return image.small
    ? escapeHTML(image.small) + ' ' + image.smallWidth + 'w, ' + escapeHTML(image.src) + ' ' + image.width + 'w'
    : escapeHTML(image.src) + ' ' + image.width + 'w';
}

export function photo(image, {gallery = false, eager = false, alt = '', className = '', sizes = gallerySizes} = {}) {
  const attr = gallery ? 'data-' : '';
  // Assign the final responsive candidate once, before the slide enters the frame.
  const preview = gallery ? ' data-slider-art' : '';
  return `<img class="${className}" ${attr}src="${escapeHTML(image.src)}" ${attr}srcset="${srcset(image)}" sizes="${sizes}"
    width="${image.width}" height="${image.height}" alt="${escapeHTML(alt)}" loading="${eager ? 'eager' : 'lazy'}" decoding="async" draggable="false"${preview}>`;
}

export function coverPicture(project, eager) {
  const {cover} = project;
  const wide = cover.wide ? `<source media="${project.mobileWide ? 'all' : '(min-width:768px)'}" srcset="${srcset(cover.wide)}" sizes="${project.mobileWide ? '(max-width:767px) 80vw, ' : ''}${wideSizes}">` : '';
  return `<picture>${wide}${photo(cover, {eager, sizes:tileSizes,className:'mm-true-colour'})}</picture>`;
}
