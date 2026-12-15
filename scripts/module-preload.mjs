// Lists every module a page will import, so the browser fetches the whole graph at once
// instead of discovering it one level at a time (Home had six levels).
import { readFileSync, existsSync } from 'node:fs';
import { posix } from 'node:path';

const cache = new Map();
// Static imports and re-exports. In English pages the dictionaries loaded with
// `await import('./strings-en.js')` are needed before the first paint as well.
function importsOf(publicDir, path, english) {
  const key = path + (english ? '#en' : '');
  if (cache.has(key)) return cache.get(key);
  const file = publicDir + path.slice(1);
  const found = [];
  if (existsSync(file)) {
    const code = readFileSync(file, 'utf8');
    const specs = [
      ...code.matchAll(/(?:^|[;\n}])\s*import\s*(?:[\w*{}\s,$]+\s*from\s*)?["']([^"']+)["']/g),
      ...code.matchAll(/(?:^|[;\n}])\s*export\s*(?:\*|\{[^}]*\})\s*from\s*["']([^"']+)["']/g),
      ...(english ? code.matchAll(/import\(\s*["'](\.\/strings-en\.js)["']\s*\)/g) : []),
    ].map(match => match[1]);
    for (const spec of specs) {
      if (!/^(?:\.{1,2}\/|\/)/.test(spec)) continue;
      found.push(spec.startsWith('/') ? posix.normalize(spec) : posix.join(posix.dirname(path), spec));
    }
  }
  cache.set(key, found);
  return found;
}

export function modulePreloads(html, file, publicDir) {
  const english = /<html\b[^>]*\blang="en"/.test(html);
  const base = html.match(/<base href="([^"]+)"/)?.[1] || '/' + posix.dirname(file.replace(/^en\//, '')) + '/';
  const resolve = src => src.startsWith('/') ? posix.normalize(src) : posix.join(base.replace(/\/?$/, '/'), src);
  const entries = [...html.matchAll(/<script type="module" src="([^"]+)"/g)].map(match => resolve(match[1]));
  if (!entries.length) return html;
  const already = new Set([...entries, ...[...html.matchAll(/<link rel="modulepreload" href="([^"]+)"/g)].map(match => resolve(match[1]))]);
  const graph = new Set();
  const visit = path => {
    for (const next of importsOf(publicDir, path, english)) {
      if (graph.has(next)) continue;
      graph.add(next);
      visit(next);
    }
  };
  entries.forEach(visit);
  const links = [...graph].filter(path => !already.has(path)).map(path => `<link rel="modulepreload" href="${path}">`).join('');
  if (!links) return html;
  // Right after the stylesheets, before the first module script.
  return html.replace(/<script type="module"/, links + '<script type="module"');
}
