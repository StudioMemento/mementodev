import http from 'node:http';
import { createReadStream, readFileSync, statSync, watch } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

// Serves what Vercel publishes: dist/ (public/ with hashed script names).
const root = fileURLToPath(new URL('../dist/', import.meta.url)).replace(/[\\/]$/, '');
const project = resolve(root, '..');
const args = process.argv.slice(2);
const portIndex = args.indexOf('--port');
const port = Number(portIndex >= 0 ? args[portIndex + 1] : process.env.PORT || 5173);
const hostIndex = args.indexOf('--host');
const host = hostIndex >= 0 ? args[hostIndex + 1] || '0.0.0.0' : '127.0.0.1';
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs':'text/javascript; charset=utf-8', '.css':'text/css; charset=utf-8', '.json':'application/json', '.woff':'font/woff', '.woff2':'font/woff2', '.gz':'application/gzip', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.gif':'image/gif', '.wasm': 'application/wasm', '.bin': 'application/octet-stream', '.glb': 'model/gltf-binary', '.pdf': 'application/pdf', '.mp3': 'audio/mpeg', '.mp4': 'video/mp4', '.webm': 'video/webm', '.xml': 'application/xml', '.txt': 'text/plain; charset=utf-8' };

if (args.includes('--dev')) {
  const rebuild = () => execFileSync(process.execPath, ['scripts/build.mjs'], { cwd: project, stdio: 'inherit' });
  rebuild();
  let pending;
  for (const dir of ['scripts', 'templates', 'levelup-lab', 'public/levelup/src', 'public/js', 'public/projects', 'public/projects/dati']) {
    watch(resolve(project, dir), () => {
      clearTimeout(pending);
      pending = setTimeout(() => {
        try { rebuild(); } catch { console.error('Controlla i dati e salva di nuovo.'); }
      }, 100);
    });
  }
}

// The headers from vercel.json (security, cache), so they can be tried locally.
// Rules that depend on the host are left out.
function pattern(source) {
  let out = '', depth = 0;
  for (let i = 0; i < source.length; i++) {
    const c = source[i];
    if (depth) { out += c; if (c === '(') depth++; if (c === ')') depth--; continue; }
    if (c === '(') { depth = 1; out += c; }
    else if (c === '\\') { out += c + source[++i]; }
    else if (c === ':') { const name = source.slice(i + 1).match(/^\w+/)[0]; i += name.length; out += '([^/]+)'; }
    else out += /[.+*?^$|[\]{}]/.test(c) ? '\\' + c : c;
  }
  return new RegExp('^' + out + '$');
}
const headerRules = JSON.parse(readFileSync(resolve(project, 'vercel.json'), 'utf8')).headers
  .filter(rule => !rule.has && !rule.missing)
  .map(rule => ({test: pattern(rule.source), headers: rule.headers}));
function vercelHeaders(path) {
  const out = {};
  for (const rule of headerRules) if (rule.test.test(path)) for (const {key, value} of rule.headers) out[key] = value;
  return out;
}

function redirect(res, path, search) {
  res.writeHead(308, { Location: path + search });
  res.end();
}

http.createServer((req, res) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, { Allow: 'GET, HEAD' }).end();
    return;
  }
  let url, path;
  try {
    url = new URL(req.url, 'http://localhost');
    path = decodeURIComponent(url.pathname);
  } catch {
    res.writeHead(400).end();
    return;
  }
  // Same rules as vercel.json: page addresses end with a slash.
  const lang = path.startsWith('/en/') || path === '/en' ? '/en' : '';
  const rest = lang ? path.slice(3) || '/' : path;
  if (/^\/memento\/?$/.test(rest)) return redirect(res, lang + '/studio/', url.search);
  if (/^\/index\/?$/.test(rest)) return redirect(res, lang + '/', url.search);
  if (/^\/projects\/?$/.test(rest)) return redirect(res, lang + '/portfolio/', url.search);
  const old = rest.match(/^\/(?:portfolio|projects)\/progetto\/([a-z0-9-]+)\/?$/);
  if (old) return redirect(res, lang + '/portfolio/' + old[1] + '/', url.search);
  let file = resolve(root, '.' + path);
  if ((file !== root && !file.startsWith(root + sep)) || /[\u0000-\u001F\\]/.test(path) || path.startsWith('//')) {
    res.writeHead(400).end();
    return;
  }
  let status = 200;
  if (statSync(file, { throwIfNoEntry: false })?.isDirectory()) {
    if (!path.endsWith('/')) return redirect(res, url.pathname + '/', url.search);
    file = resolve(file, 'index.html');
  }
  if (!statSync(file, { throwIfNoEntry: false })?.isFile()) {
    file = resolve(root, '404.html');
    status = 404;
  }
  const size = statSync(file).size;
  const extension = extname(file);
  const headers = { ...vercelHeaders(path), 'Content-Type': types[extension] || 'application/octet-stream', 'Content-Length': size };
  let range;
  if (status === 200 && ['.mp4', '.webm', '.pdf', '.glb'].includes(extension)) {
    headers['Accept-Ranges'] = 'bytes';
    const match = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range || '');
    if (match && (match[1] || match[2])) {
      const start = match[1] ? Number(match[1]) : Math.max(0, size - Number(match[2]));
      const end = match[1] && match[2] ? Math.min(Number(match[2]), size - 1) : size - 1;
      if (start > end || start >= size) {
        res.writeHead(416, { 'Content-Range': `bytes */${size}` }).end();
        return;
      }
      range = { start, end };
      status = 206;
      headers['Content-Length'] = end - start + 1;
      headers['Content-Range'] = `bytes ${start}-${end}/${size}`;
    }
  }
  res.writeHead(status, headers);
  if (req.method === 'HEAD') res.end();
  else createReadStream(file, range).on('error', () => res.destroy()).pipe(res);
}).listen(port, host, () => console.log(`Memento su http://${host}:${port}/`));
