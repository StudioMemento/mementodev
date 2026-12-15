// The language of the current page, shared by the browser and the build.
// Italian is the source; English pages live under /en/ and read the same modules.
const declared = typeof document !== 'undefined'
  ? document.documentElement.lang
  : globalThis.process?.env?.MEMENTO_LANG;

export const lang = /^en\b/i.test(declared || '') ? 'en' : 'it';
export const isEnglish = lang === 'en';
export const prefix = isEnglish ? '/en' : '';

// Internal page addresses (not assets) that exist in both languages.
const PAGE = /^\/(?:(?:studio|levelup|start)\/(?:[?#].*)?|services\/(?:(?:servizio|bundle)\/[^/?#]+\/|richiesta\/)?(?:[?#].*)?|portfolio\/(?:[a-z0-9-]+\/)?(?:[?#].*)?|legal\/(?:[?#].*)?|(?:[?#].*)?)$/;
export const isPagePath = path => typeof path === 'string' && PAGE.test(path);
export const toLang = (path, target = lang) => {
  if (target !== 'en' || !isPagePath(path)) return path;
  return path === '/' ? '/en/' : '/en' + path;
};
export const localPath = path => toLang(path, lang);

// Strings that the dictionaries leave out are kept as they are.
// Labels such as "Auren · Flacone · 3" are translated one segment at a time.
export function translator(dict) {
  const has = key => dict && Object.prototype.hasOwnProperty.call(dict, key);
  function t(text) {
    if (typeof text !== 'string' || !dict) return text;
    if (has(text)) return dict[text];
    if (text.includes(' · ')) {
      return text.split(' · ').map(part => {
        if (has(part)) return dict[part];
        const match = part.match(/^(.*?)(\s+\d+)$/);
        return match && has(match[1]) ? dict[match[1]] + match[2] : part;
      }).join(' · ');
    }
    return text;
  }
  function localize(value, key = '') {
    if (!dict) return value;
    if (typeof value === 'string') return isPagePath(value) ? localPath(value) : t(value);
    if (Array.isArray(value)) {
      if (key === 'title' && value.length > 1 && value.every(item => typeof item === 'string') && has(value.join('\n'))) {
        return dict[value.join('\n')].split('\n');
      }
      return value.map(item => localize(item, key));
    }
    if (value && typeof value === 'object') {
      const copy = {};
      for (const [name, item] of Object.entries(value)) copy[name] = KEEP.has(name) && plain(item) ? item : localize(item, name);
      return copy;
    }
    return value;
  }
  return {t, localize};
}
// Identifiers, file names and addresses that never change with the language
// (only plain values: "services" is also the name of the catalogue's list).
const plain = value => typeof value !== 'object' || value === null || (Array.isArray(value) && value.every(item => typeof item !== 'object'));
const KEEP = new Set(['id','src','small','image','cover','covers','url','embed','asset','kind','medium','layout','type','key','domains','featured','services','email','thumbnail','poster','video','file','icon']);

// Interface strings of the scripts (buttons, labels, status messages).
const interfaceStrings = isEnglish ? (await import('./strings-en.js')).dictionary : null;
export const t = translator(interfaceStrings).t;
