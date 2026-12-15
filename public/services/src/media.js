export function media(name) {
  const bundle = name.startsWith('bundles/');
  const widths = bundle ? [320, 640, 1536] : name.endsWith('/cosa-facciamo') ? [768, 1536, 1920] : [768, 1536];
  const variant = width => `/services/assets/${name}-${width}.webp`;
  return {
    src: variant(1536),
    preview: variant(widths[0]),
    srcset: widths.map(width => `${variant(width)} ${width}w`).join(', '),
    width: 1536,
    height: bundle ? 1024 : 864,
  };
}

export function serviceThumbnail(id) {
  const base = `/services/assets/details/${id}/thumb`;
  return {
    src: `${base}-1254.webp`,
    srcset: [320, 640, 1254].map(width => `${base}-${width}.webp ${width}w`).join(', '),
    width: 1254,
    height: 1254,
  };
}
