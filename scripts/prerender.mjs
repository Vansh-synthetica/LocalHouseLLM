// Build step 3 of 3 (see package.json "build").
// Renders every public route to static HTML so search engines and AI crawlers
// that do not execute JavaScript still get each page's real content, title,
// description, canonical URL and JSON-LD. Also emits 404.html, an app-only
// shell, sitemap.xml and Netlify _redirects — all from src/seo/routes.ts.
import { execSync } from 'node:child_process';
import { htmlToMarkdown } from './html-to-md.mjs';
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const dist = resolve(root, 'dist');
const serverEntry = resolve(root, 'dist-server/entry-server.js');

const { render, ready, pageModulesFor, siteRoutes, appOnlyPaths, legacyRedirects, SITE_URL, northStarUpdates, FORMS_ENDPOINT, netlifyForms, archive, paperText } = await import(
  pathToFileURL(serverEntry).href
);
await ready;

// ---- per-page chunks: each page is code-split (src/pages.ts), so its JS and CSS
// are linked from its HTML. The CSS must be there for the first paint; the JS is
// preloaded so hydration does not wait on a request chain. ----
// Kept in dist-server too (like the template) so this script can be re-run without a fresh build.
const manifestFile = resolve(dist, '.vite/manifest.json');
const manifestCopy = resolve(root, 'dist-server/client-manifest.json');
if (existsSync(manifestFile)) writeFileSync(manifestCopy, readFileSync(manifestFile));
const manifest = JSON.parse(readFileSync(manifestCopy, 'utf8'));
const chunkAssets = (modules) => {
  const js = new Set();
  const css = new Set();
  const visit = (key) => {
    const chunk = manifest[key];
    if (!chunk || chunk.isEntry) return;
    if (js.has(chunk.file)) return;
    js.add(chunk.file);
    for (const c of chunk.css ?? []) css.add(c);
    for (const i of chunk.imports ?? []) visit(i);
  };
  modules.forEach(visit);
  return [
    ...[...css].map((c) => `<link rel="stylesheet" crossorigin href="/${c}">`),
    ...[...js].map((j) => `<link rel="modulepreload" crossorigin href="/${j}">`),
  ].join('\n    ');
};
const pageHead = (path, head) => {
  const assets = chunkAssets(pageModulesFor(path));
  return assets ? `${head}\n    ${assets}` : head;
};

// Keep a pristine copy of the client template so this script can be re-run
// without a fresh `vite build` (it overwrites dist/index.html with the homepage).
const hasSlots = (t) => t.includes('<!--app-head-->') && t.includes('<!--app-html-->');
const templateCopy = resolve(root, 'dist-server/template.html');
let template = readFileSync(resolve(dist, 'index.html'), 'utf8');
if (hasSlots(template)) writeFileSync(templateCopy, template);
else template = readFileSync(templateCopy, 'utf8');
if (!hasSlots(template)) throw new Error('index.html template is missing <!--app-head--> / <!--app-html-->');

const fill = (head, html) =>
  template.replace('<!--app-head-->', head).replace('<!--app-html-->', html);

const write = (file, contents) => {
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, contents);
};

const pageFile = (path) => (path === '/' ? resolve(dist, 'index.html') : resolve(dist, `_pages${path}.html`));
// Markdown twin of each page for AI assistants: /anvira -> /anvira.md, / -> /index.md
const mdPath = (path) => (path === '/' ? '/index.md' : `${path}.md`);
const pageUrl = (path) => (path === '/' ? '/index.html' : `/_pages${path}.html`);

// ---- lastmod from git (falls back to the route's declared date) ----
let gitUsable = false;
try {
  gitUsable = execSync('git rev-parse --is-shallow-repository', { cwd: root }).toString().trim() === 'false';
} catch {
  gitUsable = false;
}
const lastmodFor = (route) => {
  if (!gitUsable) return route.fallbackLastmod;
  try {
    const out = execSync(`git log -1 --format=%cs -- ${route.sources.map((s) => `"${s}"`).join(' ')}`, { cwd: root })
      .toString()
      .trim();
    return out || route.fallbackLastmod;
  } catch {
    return route.fallbackLastmod;
  }
};

// ---- render pages ----
rmSync(resolve(dist, '_pages'), { recursive: true, force: true });
const problems = [];
const rendered = [];
const markdown = [];
const decodeHead = (s) =>
  s.replace(/&quot;/g, '"').replace(/&#x27;|&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');

for (const route of siteRoutes) {
  const { html, head } = render(route.path);
  if (!html || html.length < 500) problems.push(`${route.path}: rendered body is empty`);
  if (!/<title[^>]*>[^<]+<\/title>/.test(head)) problems.push(`${route.path}: no <title>`);
  if (!head.includes(`rel="canonical" href="${SITE_URL}${route.path === '/' ? '/' : route.path}"`)) {
    problems.push(`${route.path}: canonical does not match its own URL`);
  }
  if (/noindex/.test(head)) problems.push(`${route.path}: marked noindex but listed as indexable`);
  const mdLink = `\n    <link rel="alternate" type="text/markdown" href="${mdPath(route.path)}" title="This page as Markdown" />`;
  write(pageFile(route.path), fill(pageHead(route.path, head) + mdLink, html));

  const title = decodeHead(head.match(/<title[^>]*>([^<]+)<\/title>/)?.[1] ?? route.path);
  const description = decodeHead(head.match(/<meta[^>]+name="description"[^>]+content="([^"]*)"/)?.[1] ?? '');
  const url = SITE_URL + (route.path === '/' ? '/' : route.path);
  const md = `# ${title}\n\n> ${description}\n\nURL: ${url}\nLast updated: ${lastmodFor(route)}\n\n${htmlToMarkdown(html, SITE_URL)}`;
  write(resolve(dist, mdPath(route.path).slice(1)), md);
  markdown.push({ path: route.path, url, title, description, updated: lastmodFor(route), md });

  // Every picture the page shows, plus its share image.
  const shareImage = head.match(/property="og:image" content="https:\/\/localhousellm\.com([^"]+)"/)?.[1];
  const shown = [...html.matchAll(/<img[^>]+src="(\/(?:assets|images)\/[^"]+\.(?:png|jpe?g|webp|svg))"/g)].map((m) => m[1]);
  const images = [...new Set([...shown, ...(shareImage ? [shareImage] : [])])];
  for (const src of images) if (!existsSync(resolve(dist, src.slice(1)))) problems.push(`${route.path}: picture ${src} does not exist`);
  rendered.push({ route, images, lastmod: lastmodFor(route) });
}

const notFound = render('/__not-found__');
write(resolve(dist, '404.html'), fill(notFound.head, notFound.html));

write(
  resolve(dist, 'app.html'),
  fill('<title>LocalHouseLLM</title>\n    <meta name="robots" content="noindex, nofollow" />', ''),
);

if (problems.length) {
  console.error('Prerender checks failed:\n  ' + problems.join('\n  '));
  process.exit(1);
}

// ---- sitemap.xml (with an entry for every picture each page shows) ----
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${rendered
  .map(
    ({ route, images, lastmod }) => `  <url>
    <loc>${esc(SITE_URL + (route.path === '/' ? '/' : route.path))}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>${route.changefreq}</changefreq>
    <priority>${route.priority.toFixed(2)}</priority>${images
      .slice(0, 20)
      .map((src) => `\n    <image:image><image:loc>${esc(SITE_URL + src)}</image:loc></image:image>`)
      .join('')}
  </url>`,
  )
  .join('\n')}
</urlset>
`;
write(resolve(dist, 'sitemap.xml'), sitemap);

// ---- releases.xml: an Atom feed of every app release (feed readers, and a freshness signal for crawlers) ----
const { products } = JSON.parse(readFileSync(resolve(root, 'src/data/releases.json'), 'utf8'));
const entries = products
  .flatMap((p) => p.releases.map((r) => ({ p, r })))
  .sort((a, b) => b.r.date.localeCompare(a.r.date))
  .slice(0, 50);
const anchor = (p, r) => `${p.id}-${r.version.replace(/\./g, '-')}`;
const feed = `<?xml version="1.0" encoding="utf-8"?>
<feed xmlns="http://www.w3.org/2005/Atom">
  <title>LocalHouseLLM release notes</title>
  <subtitle>New versions of Anvira, Anvira Notes and Anvira Runtime.</subtitle>
  <id>${SITE_URL}/releases</id>
  <link rel="alternate" type="text/html" href="${SITE_URL}/releases"/>
  <link rel="self" type="application/atom+xml" href="${SITE_URL}/releases.xml"/>
  <updated>${entries[0]?.r.date ?? new Date().toISOString()}</updated>
  <author><name>LocalHouseLLM</name><uri>${SITE_URL}/</uri></author>
${entries
  .map(({ p, r }) => {
    const html = r.notes.map((n) => (n.title ? `<h3>${esc(n.title)}</h3>` : '') + n.html).join('');
    return `  <entry>
    <title>${esc(r.name)}</title>
    <id>${SITE_URL}/releases/${p.id}#${anchor(p, r)}</id>
    <link rel="alternate" type="text/html" href="${SITE_URL}/releases/${p.id}#${anchor(p, r)}"/>
    <published>${r.date}</published>
    <updated>${r.date}</updated>
    <category term="${esc(p.name)}"/>
    <summary>${esc(r.summary || r.name)}</summary>
    <content type="html">${esc(html)}</content>
  </entry>`;
  })
  .join('\n')}
</feed>
`;
write(resolve(dist, 'releases.xml'), feed);

// ---- north-star.xml: an Atom feed of North Star research updates (src/data/northStar.ts) ----
const nsUrl = `${SITE_URL}/north-star`;
const nsDate = (u) => `${u.date}T00:00:00Z`;
const northStarFeed = `<?xml version="1.0" encoding="utf-8"?>
<feed xmlns="http://www.w3.org/2005/Atom">
  <title>The North Star Project: updates</title>
  <subtitle>Progress, results and failed experiments from LocalHouseLLM's research programme.</subtitle>
  <id>${nsUrl}</id>
  <link rel="alternate" type="text/html" href="${nsUrl}"/>
  <link rel="self" type="application/atom+xml" href="${SITE_URL}/north-star.xml"/>
  <updated>${northStarUpdates[0] ? nsDate(northStarUpdates[0]) : new Date().toISOString()}</updated>
  <author><name>LocalHouseLLM</name><uri>${SITE_URL}/</uri></author>
${northStarUpdates
  .map(
    (u) => `  <entry>
    <title>${esc(u.title)}</title>
    <id>${nsUrl}#${u.id}</id>
    <link rel="alternate" type="text/html" href="${nsUrl}#${u.id}"/>
    <published>${nsDate(u)}</published>
    <updated>${nsDate(u)}</updated>
    <category term="${esc(u.kind)}"/>
    <content type="html">${esc(u.body.map((p) => `<p>${esc(p)}</p>`).join(''))}</content>
  </entry>`,
  )
  .join('\n')}
</feed>
`;
write(resolve(dist, 'north-star.xml'), northStarFeed);

// ---- the forms file: how Netlify Forms learns which forms exist (src/data/northStarForms.ts). Pages post to it. ----
const formInput = ({ name, type }) => (type === 'textarea' ? `<textarea name="${name}"></textarea>` : `<input type="${type === 'email' ? 'email' : 'text'}" name="${name}">`);
write(
  resolve(dist, FORMS_ENDPOINT.slice(1)),
  `<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8"><meta name="robots" content="noindex"><title>Form definitions</title></head>
<body>
${netlifyForms
  .map(
    (f) => `<form name="${f.name}" method="POST" data-netlify="true" netlify-honeypot="bot-field" hidden>
<input type="hidden" name="form-name" value="${f.name}"><input name="bot-field">
${f.fields.map(formInput).join('\n')}
</form>`,
  )
  .join('\n')}
</body>
</html>
`,
);

// ---- llms.txt: fill in current versions, dates and installer links from the release data ----
const latestOf = (id) => {
  const p = products.find((x) => x.id === id);
  return p.releases.find((r) => r.tag === p.latest) ?? p.releases[0];
};
const llms = readFileSync(resolve(root, 'public/llms.txt'), 'utf8').replace(
  /\{\{(version|date|installer):([a-z-]+)\}\}/g,
  (_, field, id) => {
    const r = latestOf(id);
    if (field === 'version') return r.version;
    if (field === 'date') return r.date.slice(0, 10);
    return r.installer?.url ?? `https://github.com/${products.find((x) => x.id === id).repo}/releases/latest`;
  },
);
const mdIndex = markdown.map((m) => `- [${m.title}](${SITE_URL}${mdPath(m.path)}): ${m.description}`).join('\n');
write(
  resolve(dist, 'llms.txt'),
  `${llms.trimEnd()}\n\n## Every page as Markdown\n\nEach public page is also served as clean Markdown at the same URL plus .md. Everything in one file: ${SITE_URL}/llms-full.txt\n\n${mdIndex}\n`,
);

// ---- llms-full.txt: the whole public site plus every release note, as one Markdown file ----
const releaseLog = products
  .map((p) => {
    const rows = p.releases.map((r) => {
      const notes = (r.notes ?? [])
        .map((n) => (n.title ? `#### ${n.title}\n\n` : '') + htmlToMarkdown(n.html, SITE_URL))
        .join('\n');
      const dl = r.installer
        ? `Download: ${r.installer.url}${r.installer.sha256 ? ` (SHA-256 ${r.installer.sha256})` : ''}\n\n`
        : '';
      return `### ${p.name} ${r.version} (${r.date.slice(0, 10)})\n\n${dl}${notes}`;
    });
    return `## ${p.name} release history\n\nAll releases: ${p.releasesUrl}\n\n${rows.join('\n')}`;
  })
  .join('\n\n');
const fullHeader = `# LocalHouseLLM: full site content\n\n> Every public page of ${SITE_URL} as Markdown, then the complete release history of Anvira, Anvira Notes, Anvira Notes for Android, Anvira Notes for iPhone & iPad and Anvira Runtime. Generated at build time on ${new Date().toISOString().slice(0, 10)}. Index: ${SITE_URL}/llms.txt\n`;
write(
  resolve(dist, 'llms-full.txt'),
  `${fullHeader}\n${markdown.map((m) => `---\n\n${m.md}`).join('\n')}\n---\n\n# Release history\n\n${releaseLog}\n`,
);

// ---- the data behind /mcp and /api (netlify/functions), bundled with them after this build step ----
const PRODUCT_INFO = {
  'anvira-notes': ['Notes and study app. Turns your own notes, slides and recordings into flashcards, quizzes and mock exams, with AI that runs on your PC.', ['Windows 10', 'Windows 11']],
  'anvira-notes-ios': ['Anvira Notes for iPhone and iPad, as a web app or an installable .ipa.', ['iOS 26', 'iPadOS 26']],
  'anvira-notes-android': ['Anvira Notes for Android phones, as a signed .apk with AI that runs on the phone.', ['Android 7.0+ (64-bit ARM)']],
  anvira: ['AI agent and chat app that runs on your own PC. Works in a project folder, works offline, and every change can be undone.', ['Windows 10', 'Windows 11']],
  'anvira-runtime': ['The local AI engine Anvira and Anvira Notes share: runs GGUF models and offers a local API, a command line and Python and TypeScript SDKs.', ['Windows 10', 'Windows 11']],
};
const notesMarkdown = (r) => (r.notes ?? []).map((n) => (n.title ? `#### ${n.title}\n\n` : '') + htmlToMarkdown(n.html, SITE_URL)).join('\n').trim();
const siteData = {
  siteUrl: SITE_URL,
  generated: new Date().toISOString().slice(0, 10),
  company: {
    name: 'LocalHouseLLM',
    description: llms.match(/^> (.+)$/m)[1],
    url: `${SITE_URL}/`,
    founder: 'Vansh Bukkarwal',
    contact: 'contact@localhousellm.com',
    github: 'https://github.com/LocalHouseLLM',
  },
  pages: markdown.map(({ path, url, title, description, updated, md }) => ({ path, url, title, description, updated, markdown: md })),
  products: products.map((p) => {
    if (!PRODUCT_INFO[p.id]) throw new Error(`Describe the product "${p.id}" in PRODUCT_INFO (scripts/prerender.mjs).`);
    const [description, platforms] = PRODUCT_INFO[p.id];
    return {
      id: p.id,
      name: p.name,
      description,
      platforms,
      page: SITE_URL + p.page,
      latest: p.latest,
      releases: p.releases.map((r) => ({
        tag: r.tag,
        version: r.version,
        date: r.date.slice(0, 10),
        ...(r.installer && { download: { url: r.installer.url, bytes: r.installer.size, ...(r.installer.sha256 && { sha256: r.installer.sha256 }) } }),
        notes: notesMarkdown(r),
      })),
    };
  }),
};
write(resolve(root, 'netlify/generated/site-data.mjs'), `// Generated by scripts/prerender.mjs.\nexport default ${JSON.stringify(siteData)};\n`);

// ---- where AI apps look first: an API description and two discovery files ----
const query = (name, description, required = false, schema = { type: 'string' }) => ({ name, in: 'query', required, description, schema });
const get = (operationId, summary, parameters = []) => ({
  get: {
    operationId,
    summary,
    parameters,
    responses: {
      200: { description: 'OK', content: { 'application/json': { schema: { type: 'object' } } } },
      ...(parameters.length && { 400: { description: 'The request is missing something; the error says what.' } }),
    },
  },
});
const writeJson = (path, body) => write(resolve(dist, path), `${JSON.stringify(body, null, 2)}\n`);
writeJson('openapi.json', {
  openapi: '3.1.0',
  info: {
    title: 'LocalHouseLLM site API',
    version: '1.0.0',
    description: `Search and read everything public on ${SITE_URL}. Free, read-only, no key. The same tools are available over MCP at ${SITE_URL}/mcp.`,
    contact: { email: siteData.company.contact },
  },
  servers: [{ url: SITE_URL }],
  paths: {
    '/api': get('getOverview', 'The company, its apps with current versions, and every page.'),
    '/api/search': get('searchSite', 'Search every page and release note.', [query('q', 'What to look for.', true), query('limit', 'How many results, 1 to 20.', false, { type: 'integer', minimum: 1, maximum: 20, default: 8 })]),
    '/api/page': get('readPage', 'One page in full, as Markdown.', [query('path', 'The page path, for example /anvira.', true)]),
    '/api/products': get('listProducts', 'Every app with its current version, platforms and download link.'),
    '/api/releases': get('getReleaseNotes', 'What changed in an app.', [
      query('product', 'Which app.', true, { type: 'string', enum: siteData.products.map((p) => p.id) }),
      query('version', 'A version such as 1.0.1, or "latest". Leave out for the newest few.'),
      query('limit', 'How many releases when no version is given, 1 to 20.', false, { type: 'integer', minimum: 1, maximum: 20, default: 3 }),
    ]),
  },
});
writeJson('.well-known/ai-catalog.json', {
  specVersion: '1.0',
  entries: [{ identifier: 'urn:air:localhousellm.com:mcp:site', type: 'application/mcp-server-card+json', url: `${SITE_URL}/mcp/server-card` }],
});
writeJson('.well-known/api-catalog', {
  linkset: [
    {
      anchor: `${SITE_URL}/api`,
      'service-desc': [{ href: `${SITE_URL}/openapi.json`, type: 'application/json' }],
      'service-doc': [{ href: `${SITE_URL}/llms.txt`, type: 'text/plain' }],
    },
  ],
});

// ---- _headers: each Markdown copy, and each report PDF whose text is on its page, names
// that page as the original, so search engines list the page ----
const headers = readFileSync(resolve(root, 'public/_headers'), 'utf8').trimEnd();
write(
  resolve(dist, '_headers'),
  `${headers}\n\n# Generated by scripts/prerender.mjs\n${markdown.map((m) => `${mdPath(m.path)}\n  Link: <${m.url}>; rel="canonical"`).join('\n')}\n${archive
    .filter((e) => e.pdfUrl && paperText[e.slug])
    .map((e) => `${e.pdfUrl}\n  Link: <${SITE_URL}/archive/${e.slug}>; rel="canonical"\n`)
    .join('')}`,
);

// The manifest was only needed to link page chunks above; don't publish it.
rmSync(resolve(dist, '.vite'), { recursive: true, force: true });

// ---- Netlify _redirects. First match wins; no catch-all, so unknown URLs get 404.html with a real 404. ----
const lines = ['# Generated by scripts/prerender.mjs — edit src/seo/routes.ts instead.', ''];
// No trailing-slash redirects: Netlify treats a trailing slash as optional when
// matching rules, so "/page/ -> /page" also matches "/page" and loops. "/page/" is
// served by the rewrite below instead, and its canonical tag points to "/page".
lines.push('# Prerendered pages (also match the same path with a trailing slash)');
for (const { path } of siteRoutes) if (path !== '/') lines.push(`${path}  ${pageUrl(path)}  200`);
lines.push('', '# Legacy URLs (permanent)');
for (const [from, to] of legacyRedirects) lines.push(`${from}  ${to}  301`);
lines.push('', '# Tools that ask for the old icon address', '/favicon.ico  /favicon.png  200');
lines.push('', '# Browser-only app routes (auth + dashboard) use a noindex shell');
for (const p of appOnlyPaths) lines.push(`${p}  /app.html  200`);
write(resolve(dist, '_redirects'), lines.join('\n') + '\n');

console.log(
  `Prerendered ${rendered.length} pages + 404 + app shell. lastmod from ${gitUsable ? 'git history' : 'declared fallbacks'}.`,
);
process.exit(0);
