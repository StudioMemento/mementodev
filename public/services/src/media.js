// Landscape art for carousel covers and detail boards.
export function media(name) {
  if (name.startsWith('details/')) {
    const widths = name.endsWith('/cosa-facciamo') ? [768, 1536, 1920] : [768, 1536];
    const variant = width => `assets/${name}-${width}.webp`;
    return {
      src: variant(1536),
      preview: variant(widths[0]),
      srcset: widths.map(width => `${variant(width)} ${width}w`).join(', '),
      width: 1536,
      height: 864,
    };
  }
  const board = name.includes('/');
  const widths = !board || name.endsWith('/hero') ? [320, 640, 1536] : [768, 1536];
  const variant = (width) =>
    board
      ? `assets/${name}-${width}.webp`
      : width === 1536
        ? `assets/${name}.webp`
        : `assets/responsive/${name}-${width}.webp`;
  return {
    src: variant(1536),
    preview: variant(widths[0]),
    srcset: widths.map((width) => `${variant(width)} ${width}w`).join(', '),
    width: 1536,
    height: 1024,
  };
}

export function serviceThumbnail(id) {
  const base = `assets/thumbnails/${id}`;
  const src = `${base}-thumbnail.webp`;
  return {
    src,
    srcset: `${base}-320.webp 320w, ${base}-640.webp 640w, ${src} 1254w`,
    width: 1254,
    height: 1254,
  };
}
