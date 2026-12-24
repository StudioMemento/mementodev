// Turns a generated Italian page into its English twin and adds the language
// links that both versions share: hreflang, og:locale and the IT/EN switch.
import { isPagePath, toLang } from '../public/js/lang.mjs';

const ORIGIN = 'https://mementostudio.it';
const decode = s => s.replace(/&nbsp;/g, ' ').replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const encodeText = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/ /g, '&nbsp;');
const encodeAttr = s => encodeText(s).replace(/"/g, '&quot;');
const norm = s => s.replace(/\s+/g, ' ').trim();

// Splits the document so that scripts, styles and inline SVG keep their contents untouched.
function eachChunk(html, transform) {
  return html.split(/(<script\b[\s\S]*?<\/script>|<style\b[\s\S]*?<\/style>|<svg\b[\s\S]*?<\/svg>|<pre\b[\s\S]*?<\/pre>)/i)
    .map((chunk, index) => index % 2 ? chunk : transform(chunk)).join('');
}

const TRANSLATED_ATTRIBUTES = /(\s(?:alt|title|aria-label|placeholder|aria-roledescription|data-label)=)"([^"]*)"/g;

export function localizeText(html, t, missing) {
  const tr = raw => {
    const text = norm(decode(raw));
    if (!text || !/[a-zà-ù]/i.test(text)) return null;
    const out = t(text);
    if (out == null) return null;
    if (out === text) { missing?.add(text); return null; }
    return out;
  };
  html = eachChunk(html, chunk => chunk
    .replace(/>([^<>]+)</g, (whole, raw) => {
      const out = tr(raw);
      if (out == null) return whole;
      const lead = raw.match(/^(?:\s|&nbsp;)*/)[0], tail = raw.match(/(?:\s|&nbsp;)*$/)[0];
      return '>' + lead + encodeText(out) + tail + '<';
    })
    .replace(TRANSLATED_ATTRIBUTES, (whole, name, raw) => {
      const out = tr(raw);
      return out == null ? whole : name + '"' + encodeAttr(out) + '"';
    }));
  // Titles and descriptions in <head>: <title> is a text node, the meta tags carry content="".
  html = html.replace(/(<meta\s+(?:name="(?:description|twitter:(?:title|description|image:alt))"|property="og:(?:title|description|image:alt|site_name)")\s+content=)"([^"]*)"/g, (whole, start, raw) => {
    const out = tr(raw);
    return out == null ? whole : start + '"' + encodeAttr(out) + '"';
  });
  return html;
}

// Links between pages point to the English twin; assets keep their shared address.
export function localizeLinks(html, file) {
  const base = html.match(/<base href="([^"]+)"/)?.[1];
  const pageDir = '/' + file.replace(/index\.html$/, '').replace(/[^/]+\.html$/, '');
  // Pages carry full asset addresses (no <base> since DEF5); only page links change language.
  html = html.replace(/(<base)?(\s(?:href|data-destination)=)"([^"]*)"/g, (whole, tag, name, value) => {
    if (tag) return whole;
    const raw = decode(value);
    if (raw.startsWith('#') && base) return name + '"' + encodeAttr(toLang(pageDir + raw, 'en')) + '"';
    if (raw.startsWith(ORIGIN + '/')) {
      const path = raw.slice(ORIGIN.length);
      return isPagePath(path) ? name + '"' + encodeAttr(ORIGIN + toLang(path, 'en')) + '"' : whole;
    }
    return isPagePath(raw) ? name + '"' + encodeAttr(toLang(raw, 'en')) + '"' : whole;
  });
  html = html.replace(/(<meta property="og:url" content=")([^"]*)"/, (whole, start, url) => start + ORIGIN + toLang(url.slice(ORIGIN.length), 'en') + '"');
  html = html.replace(/(<meta http-equiv="refresh" content="0;url=)([^"]*)"/, (whole, start, url) => start + toLang(url, 'en') + '"');
  return html;
}

// JSON-LD: page addresses and text follow the language; the identities (@id of the
// organisation and the website) stay the same in both versions.
export function localizeStructuredData(html, t) {
  return html.replace(/(<script type="application\/ld\+json">)([\s\S]*?)(<\/script>)/g, (whole, open, json, close) => {
    const walk = (value, key) => {
      if (typeof value === 'string') {
        if (key === 'inLanguage') return 'en';
        if (value.startsWith(ORIGIN + '/')) {
          const path = value.slice(ORIGIN.length);
          if (/#(organizzazione|sito)$/.test(path)) return value;
          const [page, hash = ''] = path.split(/(?=#pagina$|#servizio$)/);
          return isPagePath(page) ? ORIGIN + toLang(page, 'en') + hash : value;
        }
        if (/^(https?:|mailto:|tel:|\+)/.test(value) || ['@type', '@context', 'dayOfWeek', 'opens', 'closes'].includes(key)) return value;
        return t(value) ?? value;
      }
      if (Array.isArray(value)) return value.map(item => walk(item, key));
      if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, walk(v, k)]));
      return value;
    };
    const data = walk(JSON.parse(json.replace(/\\u003c/g, '<')), '');
    return open + JSON.stringify(data).replace(/</g, '\\u003c') + close;
  });
}

// hreflang pairs, og:locale and the visible switch.
export function languageLinks(html, lang) {
  const canonical = html.match(/<link rel="canonical" href="([^"]+)">/)?.[1];
  const indexable = canonical && !/<meta name="robots" content="noindex">/.test(html);
  let itPath = '/', enPath = '/en/';
  if (canonical) {
    const path = canonical.slice(ORIGIN.length);
    itPath = lang === 'en' ? (path === '/en/' ? '/' : path.replace(/^\/en(?=\/)/, '')) : path;
    enPath = toLang(itPath, 'en');
  }
  if (indexable) {
    const alternates = `<link rel="alternate" hreflang="it" href="${ORIGIN + itPath}"><link rel="alternate" hreflang="en" href="${ORIGIN + enPath}"><link rel="alternate" hreflang="x-default" href="${ORIGIN + itPath}">`;
    const locale = `<meta property="og:locale" content="${lang === 'en' ? 'en_GB' : 'it_IT'}"><meta property="og:locale:alternate" content="${lang === 'en' ? 'it_IT' : 'en_GB'}">`;
    html = html.replace(/<meta property="og:locale" content="[^"]*">/, '');
    html = html.replace(/(<link rel="canonical" href="[^"]+">)/, `$1${alternates}${locale}`);
  }
  // The home uses one set of titles. Keep hreflang, locales and localized links.
  if (html.includes('data-memento-native="home"')) return html;
  const link = (code, path, label) => `<a class="mm-lang-link" href="${path}" hreflang="${code}" lang="${code}" data-lang-switch="${code}"${code === lang ? ' aria-current="true"' : ''} title="${label}">${code.toUpperCase()}</a>`;
  const toggle = `<nav class="mm-lang" aria-label="${lang === 'en' ? 'Language' : 'Lingua'}">${link('it', itPath, 'Italiano')}<span class="mm-lang-divider" aria-hidden="true"></span>${link('en', enPath, 'English')}</nav>`;
  return html.replace(/(<header class="mm-header">[\s\S]*?<\/header>)/, `$1${toggle}`);
}
