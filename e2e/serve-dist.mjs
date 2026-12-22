// Serves `dist/` with the Cloudflare Pages headers shipped in `dist/_headers`.
// `vite preview` does not apply the _headers file, so a smoke suite run behind it would miss
// production CSP failures (for example, a blocked Web Worker makes every craft stop computing).
// Read the generated file rather than restating its values here, so the browser tests exercise the
// exact header rules that Cloudflare Pages will receive.

import { createReadStream, existsSync, readFileSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize } from 'node:path';

const ROOT = new URL('../dist/', import.meta.url).pathname;
const PORT = Number(process.env.PORT ?? 4173);
const headerFile = join(ROOT, '_headers');

if (!existsSync(headerFile)) {
  throw new Error('dist/_headers is missing; Cloudflare Pages headers were not copied into the build');
}

/** Parse Cloudflare Pages _headers syntax: a route line followed by indented Header: value lines. */
const rules = [];
let current = null;
for (const rawLine of readFileSync(headerFile, 'utf8').split(/\\r?\\n/)) {
  if (!rawLine.trim() || rawLine.trimStart().startsWith('#')) continue;
  if (/^\\s/.test(rawLine)) {
    if (!current) throw new Error(`Header directive without a route: ${rawLine}`);
    const separator = rawLine.indexOf(':');
    if (separator < 1) throw new Error(`Invalid Cloudflare header directive: ${rawLine}`);
    current.headers.push([rawLine.slice(0, separator).trim(), rawLine.slice(separator + 1).trim()]);
  } else {
    current = { pattern: rawLine.trim(), headers: [] };
    rules.push(current);
  }
}

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\\]\\\\]/g, '\\\\$&');
const matches = (pattern, path) => new RegExp(`^${pattern.split('*').map(escapeRegex).join('.*')}$`).test(path);

const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.ico': 'image/x-icon',
  '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
  '.woff2': 'font/woff2', '.map': 'application/json; charset=utf-8',
};

const server = createServer((req, res) => {
  const path = decodeURIComponent(new URL(req.url, 'http://x').pathname);

  // The original app's optional Vercel Analytics script is platform-served and is not part of dist/.
  // Return a harmless local stub so the smoke suite can keep its no-console-errors assertion.
  if (path.startsWith('/_vercel/insights/')) {
    if (path.endsWith('.js')) {
      res.writeHead(200, { 'Content-Type': 'text/javascript; charset=utf-8' });
      res.end('/* analytics stub: the real script is platform-served */\\n');
    } else {
      res.writeHead(204).end();
    }
    return;
  }

  // Cloudflare applies every matching _headers rule; later rules can override earlier ones.
  for (const rule of rules) {
    if (matches(rule.pattern, path)) {
      for (const [name, value] of rule.headers) res.setHeader(name, value);
    }
  }

  const rel = normalize(path === '/' ? '/index.html' : path).replace(/^(\\.\\.[/\\\\])+/, '');
  let file = join(ROOT, rel);
  const missing = !existsSync(file) || statSync(file).isDirectory();

  // SPA fallback only for extensionless routes. Missing assets must remain real 404s.
  if (missing && extname(rel)) { res.writeHead(404).end('not found'); return; }
  if (missing) file = join(ROOT, 'index.html');
  if (!file.startsWith(ROOT)) { res.writeHead(403).end('forbidden'); return; }

  res.setHeader('Content-Type', TYPES[extname(file)] ?? 'application/octet-stream');
  res.writeHead(200);
  createReadStream(file).pipe(res);
});

server.listen(PORT, () => console.log(`serving dist/ with Cloudflare Pages _headers on http://localhost:${PORT}`));
