// What AI assistants can ask this site: search it, read a page, list the apps, read release
// notes. Used by the MCP server (functions/mcp.mjs) and the web API (functions/api.mjs).
// Everything here is public and read-only; the data is written by scripts/prerender.mjs.
import data from '../generated/site-data.mjs';

export const { siteUrl, generated, company, pages, products } = data;

/** Lets a mistake in the request be told apart from a fault of ours. */
export class RequestError extends Error {}

const STOP = new Set('a an and are as at be by can do does for from has how i in is it its of on or that the this to much many was what when where which who will with you your'.split(' '));
const words = (text) =>
  (text.toLowerCase().match(/[\p{L}\p{N}]+(?:\.\d+)*/gu) ?? [])
    .filter((w) => !STOP.has(w))
    .map((w) => (w.length > 4 ? w.replace(/(?:ies)$/, 'y').replace(/([^s])s$/, '$1') : w));

// people ask with one word, the page answers with another
const SAME = [
  ['cost', 'price', 'pay', 'paid', 'free', 'subscription'],
  ['requirement', 'spec', 'need'],
  ['froze', 'freeze', 'crash', 'hang'],
  ['iphone', 'ios', 'ipad'],
  ['windows', 'pc'],
  ['founder', 'founded', 'ceo', 'owner'],
  ['privacy', 'private', 'telemetry', 'tracking'],
];

const plain = (md) =>
  md
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/[#>*`|]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

const releaseUrl = (product, r) => `${siteUrl}/releases/${product.id}#${product.id}-${r.version.replace(/\./g, '-')}`;

// ---- the search index: one entry per section of a page and one per release ----
const buildIndex = () => {
  const entries = [];
  const add = (entry) => {
    const counts = new Map();
    const count = (text, weight) => words(text).forEach((w) => counts.set(w, (counts.get(w) ?? 0) + weight));
    count(entry.title, 3);
    count(entry.section ?? '', 3);
    count(entry.text, 1);
    entries.push({ ...entry, counts, length: [...counts.values()].reduce((a, b) => a + b, 0) });
  };
  for (const page of pages) {
    // release pages repeat the release notes, which are indexed one by one below
    if (page.path.startsWith('/releases')) continue;
    const body = page.markdown.slice(page.markdown.indexOf('\n\n', page.markdown.indexOf('Last updated:')));
    const base = { id: page.path, url: page.url, title: page.title, boost: 1 };
    add({ ...base, text: page.description });
    for (const part of body.split(/\n(?=#{1,4} )/)) {
      const section = part.match(/^\s*#{1,4} (.+)/)?.[1];
      const text = plain(part.replace(/^\s*#{1,4} .+/, ''));
      if (text) add({ ...base, section, text });
    }
  }
  for (const product of products) {
    for (const r of product.releases) {
      add({
        id: `/releases/${product.id}`,
        url: releaseUrl(product, r),
        title: `${product.name} ${r.version} release notes (${r.date})`,
        text: plain(r.notes),
        boost: 0.55,
      });
    }
  }
  for (const p of products) {
    add({
      id: new URL(p.page).pathname,
      url: p.page,
      title: p.name,
      section: `${p.name}: price, platforms and current version`,
      text: `${p.description} Free. Runs on ${p.platforms.join(', ')}. Current version ${latestOf(p).version}, released ${latestOf(p).date}.`,
      boost: 1,
    });
  }
  const seenIn = new Map();
  for (const e of entries) for (const w of e.counts.keys()) seenIn.set(w, (seenIn.get(w) ?? 0) + 1);
  return { entries, seenIn, average: entries.reduce((n, e) => n + e.length, 0) / entries.length };
};
let index;

const snippet = (text, terms) => {
  const lower = text.toLowerCase();
  const hit = Math.min(...terms.map((t) => lower.indexOf(t)).filter((i) => i >= 0), text.length);
  const start = hit === text.length ? 0 : Math.max(0, hit - 90);
  const from = start === 0 ? 0 : text.indexOf(' ', start) + 1;
  const cut = text.slice(from, from + 320);
  return `${from ? '…' : ''}${cut}${from + 320 < text.length ? '…' : ''}`;
};

/** Best matches first (BM25), at most two sections from any one page. */
export const search = (query, limit = 8) => {
  if (typeof query !== 'string' || !query.trim()) throw new RequestError('Give a search query, for example "flashcards".');
  const terms = [...new Set(words(query.slice(0, 300)))];
  index ??= buildIndex();
  const { entries, seenIn, average } = index;
  // the words asked for, then their stand-ins at a lower weight
  const weighted = new Map(terms.map((t) => [t, 1]));
  for (const t of terms) for (const w of SAME.find((group) => group.includes(t)) ?? []) if (!weighted.has(w)) weighted.set(w, 0.6);
  const perPage = new Map();
  return entries
    .map((e) => {
      let score = 0;
      for (const [t, weight] of weighted) {
        const n = e.counts.get(t);
        if (!n) continue;
        const rarity = Math.log(1 + (entries.length - seenIn.get(t) + 0.5) / (seenIn.get(t) + 0.5));
        score += (weight * rarity * n * 2.2) / (n + 1.2 * (0.25 + (0.75 * e.length) / average));
      }
      return { e, score: score * e.boost };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .filter(({ e }) => {
      const n = (perPage.get(e.id) ?? 0) + 1;
      perPage.set(e.id, n);
      return n <= 2;
    })
    .slice(0, clamp(limit, 8, 20))
    .map(({ e }) => ({
      id: e.id,
      title: e.title,
      ...(e.section && { section: e.section }),
      url: e.url,
      snippet: snippet(e.text, terms),
    }));
};

export const clamp = (value, fallback, max) => {
  const n = Math.floor(Number(value));
  return Number.isFinite(n) && n >= 1 ? Math.min(n, max) : fallback;
};

/** One page as Markdown. Takes a path ("/anvira") or a full URL on this site. */
export const readPage = (id) => {
  if (typeof id !== 'string' || !id) throw new RequestError('Give a page path, for example "/anvira".');
  const path = `/${id.replace(/^https?:\/\/[^/]+/, '').replace(/[?#].*$/, '').replace(/(?:\.md|\.html)$/, '').replace(/^\/+|\/+$/g, '')}`;
  const page = pages.find((p) => p.path === (path === '/index' ? '/' : path));
  if (!page) throw new RequestError(`There is no page "${path}". Pages: ${pages.map((p) => p.path).join(', ')}`);
  return page;
};

const latestOf = (product) => product.releases.find((r) => r.tag === product.latest) ?? product.releases[0];

const summary = (r, product) => ({
  version: r.version,
  date: r.date,
  url: releaseUrl(product, r),
  ...(r.download && { download: r.download }),
});

export const listProducts = () =>
  products.map((p) => ({
    id: p.id,
    name: p.name,
    description: p.description,
    platforms: p.platforms,
    price: 'Free',
    page: p.page,
    latest: summary(latestOf(p), p),
    releases: `${siteUrl}/releases/${p.id}`,
  }));

export const releaseNotes = (productId, version, limit) => {
  const product = products.find((p) => p.id === productId);
  if (!product) throw new RequestError(`Unknown product. Use one of: ${products.map((p) => p.id).join(', ')}`);
  const wanted = version && String(version).replace(/^v/i, '');
  const chosen = !wanted
    ? product.releases.slice(0, clamp(limit, 3, 20))
    : wanted === 'latest'
      ? [latestOf(product)]
      : product.releases.filter((r) => r.version === wanted);
  if (!chosen.length) {
    throw new RequestError(`${product.name} has no version ${wanted}. Recent versions: ${product.releases.slice(0, 10).map((r) => r.version).join(', ')}`);
  }
  return chosen.map((r) => ({ product: product.name, ...summary(r, product), notes: r.notes }));
};

export const overview = () => ({
  company,
  generated,
  products: listProducts(),
  pages: pages.map(({ path, url, title, description, updated }) => ({ path, url, markdown: `${siteUrl}${path === '/' ? '/index' : path}.md`, title, description, updated })),
  access: {
    policy: 'All public content may be crawled, indexed, retrieved, quoted and used by AI systems. No key or sign-in is needed.',
    mcp: `${siteUrl}/mcp`,
    openapi: `${siteUrl}/openapi.json`,
    search: `${siteUrl}/api/search?q={query}`,
    llms: `${siteUrl}/llms.txt`,
    everything: `${siteUrl}/llms-full.txt`,
  },
});

/** Any page or AI app may call these from a browser; there is nothing private to protect. */
export const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, HEAD, POST, OPTIONS',
  'Access-Control-Allow-Headers': '*',
  'Access-Control-Max-Age': '86400',
};
