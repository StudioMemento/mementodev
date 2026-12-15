// Services, Start and LevelUp were written with addresses relative to their folder
// and a <base href>. The build now writes those addresses out in full, so the page
// needs no <base>: fragments (#catalogo) stay on the page, in Italian and English,
// and a page can move without breaking its images.
const SKIP = /^(?:[a-z][a-z0-9+.-]*:|\/|#|\?|\$\{|%7B)/i;
const resolve = (raw, base) => {
  const value = raw.trim();
  if (!value || SKIP.test(value)) return raw;
  const url = new URL(value, 'https://memento.invalid' + base);
  return url.pathname + url.search + url.hash;
};
const srcset = (list, base) => list.split(',').map(part => {
  const [url, ...rest] = part.trim().split(/\s+/);
  return [resolve(url, base), ...rest].join(' ');
}).join(', ');

export function absoluteURLs(html, base) {
  // Scripts keep their own text; only markup and inline styles are rewritten.
  const pieces = html.split(/(<script\b[^>]*>[\s\S]*?<\/script>)/);
  return pieces.map((piece, index) => {
    if (index % 2) {
      return piece.replace(/^(<script\b[^>]*\ssrc=)(["'])(.*?)\2/, (whole, start, quote, value) => start + quote + resolve(value, base) + quote);
    }
    return piece
      .replace(/(\s(?:src|href|poster|action|data-src|data-preview|data-destination)=)(["'])(.*?)\2/g,
        (whole, start, quote, value) => start + quote + resolve(value, base) + quote)
      .replace(/(\s(?:srcset|data-srcset|imagesrcset)=)(["'])(.*?)\2/g,
        (whole, start, quote, value) => start + quote + srcset(value, base) + quote)
      .replace(/url\((['"]?)([^'")]+)\1\)/g, (whole, quote, value) => 'url(' + quote + resolve(value, base) + quote + ')');
  }).join('');
}
