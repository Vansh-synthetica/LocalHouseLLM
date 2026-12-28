// Local stand-in for Netlify, for testing the prerendered build:
//   node scripts/serve-dist.mjs [port]
// Applies dist/_redirects (200 rewrites, 301 redirects, /* splats), serves
// static files, runs netlify/functions, and falls back to dist/404.html with a real 404 status.
import { createServer } from 'node:http';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { dirname, extname, resolve } from 'node:path';
import { Readable } from 'node:stream';
import { fileURLToPath } from 'node:url';
import * as api from '../netlify/functions/api.mjs';
import * as mcp from '../netlify/functions/mcp.mjs';

const dist = resolve(dirname(fileURLToPath(import.meta.url)), '../dist');
const port = Number(process.argv[2] || 4173);
const types = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png',
  '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.json': 'application/json', '.xml': 'application/xml',
  '.txt': 'text/plain; charset=utf-8', '.pdf': 'application/pdf', '.woff2': 'font/woff2', '.woff': 'font/woff',
};

const rules = readFileSync(resolve(dist, '_redirects'), 'utf8')
  .split('\n')
  .map((l) => l.trim())
  .filter((l) => l && !l.startsWith('#'))
  .map((l) => {
    const [from, to, status] = l.split(/\s+/);
    return { from, to, status: Number(status) };
  });

const fileAt = (p) => {
  const f = resolve(dist, '.' + decodeURIComponent(p));
  return f.startsWith(dist) && existsSync(f) && statSync(f).isFile() ? f : null;
};

const send = (res, status, file, extra = {}) => {
  res.writeHead(status, { 'Content-Type': types[extname(file)] || 'application/octet-stream', ...extra });
  res.end(readFileSync(file));
};

const functionFor = (path) =>
  [api, mcp].find((f) => f.config.path.some((p) => (p.endsWith('/*') ? path.startsWith(p.slice(0, -1)) : path === p)));

createServer(async (req, res) => {
  const url = new URL(req.url, `http://localhost:${port}`);
  const path = url.pathname;

  // Netlify runs a matching function before it looks at files or redirects.
  const fn = functionFor(path);
  if (fn) {
    const hasBody = req.method !== 'GET' && req.method !== 'HEAD';
    const reply = await fn.default(
      new Request(url, { method: req.method, headers: req.headers, ...(hasBody && { body: Readable.toWeb(req), duplex: 'half' }) }),
    );
    res.writeHead(reply.status, Object.fromEntries(reply.headers));
    return res.end(Buffer.from(await reply.arrayBuffer()));
  }

  // Netlify Forms: a post is stored only if a deployed page declares a form with that name; otherwise 404.
  // Here it is only printed. FORMS=off acts like a site where form detection was never turned on.
  if (req.method === 'POST') {
    const chunks = [];
    for await (const chunk of req) chunks.push(chunk);
    const sent = Object.fromEntries(new URLSearchParams(Buffer.concat(chunks).toString()));
    const forms = process.env.FORMS === 'off' ? '' : readFileSync(resolve(dist, '__forms.html'), 'utf8');
    const known = forms.includes(`<form name="${sent['form-name']}"`);
    console.log(known ? 'form received' : 'form refused', JSON.stringify(sent));
    return send(res, known ? 200 : 404, resolve(dist, known ? '__forms.html' : '404.html'));
  }

  const direct = path === '/' ? resolve(dist, 'index.html') : fileAt(path);
  if (direct) return send(res, 200, direct);

  // Netlify matches rules with the trailing slash optional ("/a" and "/a/" are the same).
  const bare = (x) => (x.length > 1 ? x.replace(/\/+$/, '') : x);
  for (const r of rules) {
    const splat = r.from.endsWith('/*') && path.startsWith(r.from.slice(0, -1));
    if (bare(r.from) !== bare(path) && !splat) continue;
    if (r.status === 301) {
      res.writeHead(301, { Location: r.to });
      return res.end();
    }
    const target = fileAt(r.to.split('#')[0]);
    if (target) return send(res, r.status, target);
  }
  return send(res, 404, resolve(dist, '404.html'));
}).listen(port, () => console.log(`dist served like Netlify on http://localhost:${port}`));
