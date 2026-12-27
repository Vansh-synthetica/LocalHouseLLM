// The site as a small web API for AI assistants and scripts. Described by /openapi.json.
import { CORS, RequestError, listProducts, overview, readPage, releaseNotes, search } from '../lib/site.mjs';

export const config = { path: ['/api', '/api/*'] };

const answer = (body, status = 200) =>
  new Response(JSON.stringify(body, null, 2), {
    status,
    headers: {
      ...CORS,
      'Content-Type': 'application/json; charset=utf-8',
      // the answers only change when the site is rebuilt
      'Cache-Control': status === 200 ? 'public, max-age=600' : 'no-store',
      'Netlify-Vary': 'query',
    },
  });

const routes = {
  '/api': () => overview(),
  '/api/search': (q) => ({ query: q.get('q'), results: search(q.get('q'), q.get('limit')) }),
  '/api/page': (q) => readPage(q.get('path')),
  '/api/products': () => ({ products: listProducts() }),
  '/api/releases': (q) => ({ releases: releaseNotes(q.get('product'), q.get('version'), q.get('limit')) }),
};

export default async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });
  if (req.method !== 'GET' && req.method !== 'HEAD') return answer({ error: 'This API is read-only. Use GET.' }, 405);
  const url = new URL(req.url);
  const route = routes[url.pathname.replace(/\/+$/, '')];
  if (!route) return answer({ error: 'Not found.', endpoints: Object.keys(routes) }, 404);
  try {
    return answer(route(url.searchParams));
  } catch (e) {
    if (e instanceof RequestError) return answer({ error: e.message }, 400);
    console.error(e);
    return answer({ error: 'Something went wrong on our side.' }, 500);
  }
};
