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

// The same project can have a different footprint in each category.
// Let <picture> switch compositions without a resize listener.
const layouts=['(max-width:767px)','(min-width:768px) and (max-width:1100px)','(min-width:1101px)'];
export function coverMedia(spans,axis) {
  return layouts.filter((_,i)=>spans[i][axis]===2).join(', ') || 'not all';
}
export function coverPicture(project, eager, spans) {
  const {cover} = project;
  function source(image,axis,sizes) {
    if (!image) return '';
    const media=spans ? coverMedia(spans,axis) : 'not all';
    return `<source data-axis="${axis}" media="${media}" srcset="${srcset(image)}" sizes="${sizes}">`;
  }
  const wide=source(cover.wide,'cols','(max-width:767px) 80vw, '+wideSizes);
  const tall=source(cover.tall,'rows',tileSizes);
  return `<picture>${tall}${wide}${photo(cover, {eager, sizes:tileSizes,className:'mm-true-colour'})}</picture>`;
}
