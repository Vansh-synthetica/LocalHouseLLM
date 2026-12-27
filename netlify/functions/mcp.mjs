// The site as an MCP server, so Claude, ChatGPT, Cursor and other AI apps can search and read
// it by connecting to https://localhousellm.com/mcp. Public, read-only, keeps no sessions.
//
// It speaks both eras of the protocol: 2026-07-28, where every request stands alone, and the
// earlier versions, where a client says hello with `initialize` first.
import { CORS, RequestError, clamp, listProducts, products, readPage, releaseNotes, search, siteUrl } from '../lib/site.mjs';

export const config = { path: ['/mcp', '/mcp/server-card'] };

const MODERN = '2026-07-28';
const LEGACY = ['2025-11-25', '2025-06-18', '2025-03-26', '2024-11-05'];
const MAX_BODY = 64 * 1024;
const META_VERSION = 'io.modelcontextprotocol/protocolVersion';

const serverInfo = { name: 'localhousellm', title: 'LocalHouseLLM', version: '1.0.0', websiteUrl: siteUrl };
const capabilities = { tools: {} };
const instructions =
  'Official source for LocalHouseLLM: Anvira (a free local AI agent for Windows), Anvira Notes (a free notes and study app), Anvira Runtime, and the North Star research project. Use search to find something, fetch to read a whole page, list_products for current versions and downloads, and get_release_notes for what changed.';

const readOnly = { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false };
const string = (description) => ({ type: 'string', description });

// `search` and `fetch` keep the names, arguments and result shapes that ChatGPT looks for.
const TOOLS = [
  {
    name: 'search',
    title: 'Search LocalHouseLLM',
    description: 'Search every public page and release note on localhousellm.com. Returns the best matching sections with links.',
    inputSchema: {
      type: 'object',
      properties: { query: string('What to look for, in plain words.'), limit: { type: 'integer', minimum: 1, maximum: 20, description: 'How many results to return. Default 8.' } },
      required: ['query'],
    },
    annotations: readOnly,
    run: ({ query, limit }) => ({ results: search(query, limit) }),
  },
  {
    name: 'fetch',
    title: 'Read a page',
    description: 'Read one page of localhousellm.com in full, as Markdown. Takes the id of a search result, a path such as "/anvira", or a full URL.',
    inputSchema: { type: 'object', properties: { id: string('Search result id, path or URL.') }, required: ['id'] },
    annotations: readOnly,
    run: ({ id }) => {
      const page = readPage(id);
      return { id: page.path, title: page.title, text: page.markdown, url: page.url, metadata: { updated: page.updated, description: page.description } };
    },
  },
  {
    name: 'list_products',
    title: 'List the apps',
    description: 'Every LocalHouseLLM app with what it does, its platforms, current version, release date and download link.',
    inputSchema: { type: 'object', properties: {} },
    annotations: readOnly,
    run: () => ({ products: listProducts() }),
  },
  {
    name: 'get_release_notes',
    title: 'Read release notes',
    description: 'What changed in an app: its newest releases, or one version.',
    inputSchema: {
      type: 'object',
      properties: {
        product: { type: 'string', enum: products.map((p) => p.id), description: 'Which app.' },
        version: string('A version such as "1.0.1", or "latest". Leave out for the newest few.'),
        limit: { type: 'integer', minimum: 1, maximum: 20, description: 'How many releases when no version is given. Default 3.' },
      },
      required: ['product'],
    },
    annotations: readOnly,
    run: ({ product, version, limit }) => ({ releases: releaseNotes(product, version, clamp(limit, 3, 20)) }),
  },
];

class RpcError extends Error {
  constructor(code, message, status = 200, data) {
    super(message);
    Object.assign(this, { code, status, data });
  }
}

const callTool = (params) => {
  const tool = TOOLS.find((t) => t.name === params?.name);
  if (!tool) throw new RpcError(-32602, `Unknown tool: ${params?.name}`);
  try {
    const result = tool.run(params.arguments ?? {});
    return { content: [{ type: 'text', text: JSON.stringify(result) }], structuredContent: result };
  } catch (e) {
    // tell the model what to fix, as a result it can read
    if (e instanceof RequestError) return { content: [{ type: 'text', text: e.message }], isError: true };
    throw e;
  }
};

const cached = { ttlMs: 3_600_000, cacheScope: 'public' };
const methods = {
  initialize: (params) => ({
    protocolVersion: LEGACY.includes(params?.protocolVersion) ? params.protocolVersion : LEGACY[0],
    capabilities,
    serverInfo,
    instructions,
  }),
  ping: () => ({}),
  'server/discover': () => ({ supportedVersions: [MODERN, ...LEGACY], capabilities, instructions, ...cached }),
  'tools/list': () => ({ tools: TOOLS.map(({ run: _run, ...tool }) => tool), ...cached }),
  'tools/call': callTool,
};

/** 2026-07-28 repeats the version, method and tool name in headers, and they must agree with the body. */
const checkModern = (req, { method, params }) => {
  const asked = params?._meta?.[META_VERSION];
  const mismatch = (header, expected) => {
    if (req.headers.get(header) !== expected) throw new RpcError(-32020, `The ${header} header must be "${expected}".`, 400);
  };
  if (asked !== MODERN) {
    throw new RpcError(-32022, 'Unsupported protocol version.', 400, { supported: [MODERN, ...LEGACY], requested: asked ?? null });
  }
  mismatch('MCP-Protocol-Version', asked);
  mismatch('Mcp-Method', method);
  if (method === 'tools/call') mismatch('Mcp-Name', params?.name);
};

const handle = (req, message) => {
  const id = message?.id ?? null;
  try {
    if (message?.jsonrpc !== '2.0' || typeof message.method !== 'string') throw new RpcError(-32600, 'Invalid request.', 400);
    const headerVersion = req.headers.get('MCP-Protocol-Version');
    const metaVersion = message.params?._meta?.[META_VERSION];
    const modern = metaVersion !== undefined || (headerVersion !== null && !LEGACY.includes(headerVersion));
    if (modern) {
      if (metaVersion === undefined && headerVersion !== MODERN) {
        throw new RpcError(-32022, 'Unsupported protocol version.', 400, { supported: [MODERN, ...LEGACY], requested: headerVersion });
      }
      if (metaVersion === undefined) throw new RpcError(-32602, `params._meta["${META_VERSION}"] is missing.`, 400);
      checkModern(req, message);
    }
    const method = Object.hasOwn(methods, message.method) ? methods[message.method] : null;
    if (!method) throw new RpcError(-32601, `Method not found: ${message.method}`, modern ? 404 : 200);
    const result = method(message.params);
    const full = modern ? { resultType: 'complete', ...result, _meta: { 'io.modelcontextprotocol/serverInfo': serverInfo } } : result;
    return { status: 200, body: { jsonrpc: '2.0', id, result: full } };
  } catch (e) {
    if (!(e instanceof RpcError)) console.error(e);
    const { code = -32603, message: text, status = 500, data } = e instanceof RpcError ? e : { message: 'Something went wrong on our side.' };
    return { status, body: { jsonrpc: '2.0', id, error: { code, message: text, ...(data && { data }) } } };
  }
};

const json = (body, status = 200, extra = {}) =>
  new Response(JSON.stringify(body), { status, headers: { ...CORS, 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...extra } });

/** Lets apps find this server from the domain alone (see /.well-known/ai-catalog.json). */
const serverCard = () =>
  json(
    {
      $schema: 'https://static.modelcontextprotocol.io/schemas/v1/server-card.schema.json',
      name: 'com.localhousellm/site',
      title: serverInfo.title,
      version: serverInfo.version,
      description: 'Search and read everything public about LocalHouseLLM, Anvira and Anvira Notes.',
      websiteUrl: siteUrl,
      icons: [{ src: `${siteUrl}/icon-512.png`, mimeType: 'image/png', sizes: ['512x512'] }],
      remotes: [{ type: 'streamable-http', url: `${siteUrl}/mcp`, supportedProtocolVersions: [MODERN, ...LEGACY] }],
    },
    200,
    { 'Content-Type': 'application/mcp-server-card+json', 'Cache-Control': 'public, max-age=3600' },
  );

const isRequest = (m) => m && typeof m === 'object' && 'method' in m && m.id !== undefined;
const isNotice = (m) => m && typeof m === 'object' && m.jsonrpc === '2.0' && m.id === undefined && typeof m.method === 'string';
const isReply = (m) => m && typeof m === 'object' && m.jsonrpc === '2.0' && ('result' in m || 'error' in m);

export default async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });
  if (new URL(req.url).pathname.replace(/\/+$/, '').endsWith('/server-card')) return serverCard();
  if (req.method !== 'POST') {
    const help = `This is an MCP server. Add ${siteUrl}/mcp to your AI app as a remote (Streamable HTTP) server; no sign-in is needed. About the site: ${siteUrl}/llms.txt`;
    return json({ jsonrpc: '2.0', id: null, error: { code: -32600, message: help } }, 405, { Allow: 'POST, OPTIONS' });
  }
  const text = await req.text();
  if (text.length > MAX_BODY) return json({ jsonrpc: '2.0', id: null, error: { code: -32600, message: 'Request too large.' } }, 413);
  let body;
  try {
    body = JSON.parse(text);
  } catch {
    return json({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Parse error.' } }, 400);
  }

  // older versions may send several messages at once
  if (Array.isArray(body)) {
    if (!body.length || body.length > 20) return json({ jsonrpc: '2.0', id: null, error: { code: -32600, message: 'Send between 1 and 20 messages.' } }, 400);
    const replies = body.filter((m) => !isNotice(m) && !isReply(m)).map((m) => handle(req, m).body);
    return replies.length ? json(replies) : new Response(null, { status: 202, headers: CORS });
  }
  if (!isRequest(body) && (isNotice(body) || isReply(body))) return new Response(null, { status: 202, headers: CORS });
  const reply = handle(req, body);
  return json(reply.body, reply.status);
};
