// Cloudflare Worker entrypoint for dash.krims-code.net
// Toggle MAINTENANCE_MODE to false when maintenance is complete.
const MAINTENANCE_MODE = false;

const BYPASS_PREFIXES = ['/fonts/', '/assets/', '/kpb-vault', '/maintenance'];
const BYPASS_EXACT = new Set(['/logo.png', '/favicon.ico']);

const CORS_HEADERS: Record<string, string> = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, HEAD, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};

function withCors(response: Response): Response {
  const headers = new Headers(response.headers);
  for (const [k, v] of Object.entries(CORS_HEADERS)) {
    headers.set(k, v);
  }
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

const PROBE_TARGETS = [
  { name: 'Krims Main Portal', url: 'https://www.krims-code.net/' },
  { name: 'Krims Telemetry API', url: 'https://www.krims-code.net/api/status' },
  { name: 'Krims Custom Bot Spawner', url: 'https://www.krims-code.net/custombot' },
  { name: 'Krims Rewards Engine', url: 'https://www.krims-code.net/rewards' },
  { name: 'Skybase YouTube Verifier', url: 'https://www.krims-code.net/skybase' },
  { name: 'Krylo Bio & Ecosystem Hub', url: 'https://www.krims-code.net/krylo' },
  { name: 'Krims Wiki & Docs', url: 'https://www.krims-code.net/wiki' },
];

export default {
  async fetch(request: Request, env: { ASSETS: { fetch: typeof fetch } }): Promise<Response> {
    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: CORS_HEADERS });
    }

    const url = new URL(request.url);
    const isAssetPath =
      url.pathname.startsWith('/assets/') ||
      url.pathname.startsWith('/fonts/') ||
      url.pathname.startsWith('/audio/') ||
      /\.(png|jpe?g|gif|webp|svg|ico|css|js|mp3|ttf|woff2?)$/i.test(url.pathname);

    // api.krims-code.net: dedicated Developer API Keys & Docs portal
    if (url.hostname === 'api.krims-code.net') {
      if (url.pathname === '/' || url.pathname === '') {
        const apiUrl = new URL('/api-portal', url.origin);
        const res = withCors(await env.ASSETS.fetch(new Request(apiUrl.toString(), request)));
        res.headers.set('Cache-Control', 'no-store');
        return res;
      }
      if (!url.pathname.startsWith('/api/') && !isAssetPath) {
        return Response.redirect(`https://www.krims-code.net${url.pathname}${url.search}`, 302);
      }
    }

    // status.krims-code.net: keep root status page, /api/*, and static assets; redirect all other pages to www.krims-code.net
    if (url.hostname === 'status.krims-code.net') {
      const keepOnStatus =
        url.pathname === '/' ||
        url.pathname === '' ||
        url.pathname === '/status' ||
        url.pathname.startsWith('/api/') ||
        isAssetPath;
      if (!keepOnStatus) {
        return Response.redirect(`https://www.krims-code.net${url.pathname}${url.search}`, 302);
      }
    }

    // dash.krims-code.net: keep Control Room & dashboard tools; redirect public/info pages (wiki, pricing, updates, krylo, etc.) to www.krims-code.net
    if (url.hostname === 'dash.krims-code.net') {
      const DASH_PATHS = new Set([
        '/',
        '',
        '/pro',
        '/premium',
        '/custombot',
        '/server-builder',
        '/rewards',
        '/devcustombot',
        '/linked-roles',
        '/maintenance',
      ]);
      const keepOnDash =
        DASH_PATHS.has(url.pathname) ||
        url.pathname.startsWith('/api/') ||
        url.pathname.startsWith('/transcript/') ||
        isAssetPath;
      if (!keepOnDash) {
        return Response.redirect(`https://www.krims-code.net${url.pathname}${url.search}`, 302);
      }
    }

    // Real live edge probe for cross-origin portal endpoints
    if (url.pathname === '/api/probe') {
      const results = await Promise.all(
        PROBE_TARGETS.map(async (target) => {
          const t0 = Date.now();
          try {
            const res = await fetch(target.url, {
              method: 'GET',
              headers: { 'Cache-Control': 'no-cache' },
            });
            const latencyMs = Date.now() - t0;
            return {
              name: target.name,
              url: target.url,
              status: res.status,
              ok: res.status >= 200 && res.status < 400,
              latencyMs,
            };
          } catch {
            return {
              name: target.name,
              url: target.url,
              status: 0,
              ok: false,
              latencyMs: Date.now() - t0,
            };
          }
        })
      );
      return new Response(
        JSON.stringify({ checkedAt: new Date().toISOString(), results }),
        {
          status: 200,
          headers: {
            'Content-Type': 'application/json; charset=utf-8',
            'Cache-Control': 'no-store',
            ...CORS_HEADERS,
          },
        }
      );
    }

    // Serve status.html directly at root for status.krims-code.net
    if (url.hostname === 'status.krims-code.net' && (url.pathname === '/' || url.pathname === '')) {
      const statusUrl = new URL('/status', url.origin);
      const res = withCors(await env.ASSETS.fetch(new Request(statusUrl.toString(), request)));
      res.headers.set('Cache-Control', 'no-store');
      return res;
    }

    // Proxy /api/* and /transcript/* requests to www.krims-code.net serverless backend
    if (url.pathname.startsWith('/api/') || url.pathname.startsWith('/transcript/')) {
      const targetUrl = `https://www.krims-code.net${url.pathname}${url.search}`;
      return withCors(await fetch(new Request(targetUrl, request)));
    }

    if (MAINTENANCE_MODE) {
      const isBypass =
        BYPASS_EXACT.has(url.pathname) ||
        BYPASS_PREFIXES.some((prefix) => url.pathname.startsWith(prefix));

      if (!isBypass) {
        const maintUrl = new URL('/maintenance.html', url.origin);
        const res = await env.ASSETS.fetch(new Request(maintUrl.toString(), request));
        return new Response(res.body, {
          status: 503,
          headers: {
            'Content-Type': 'text/html; charset=utf-8',
            'Cache-Control': 'no-store',
            ...CORS_HEADERS,
          },
        });
      }
    }

    const assetRes = withCors(await env.ASSETS.fetch(request));
    if ((assetRes.headers.get('content-type') || '').includes('text/html')) {
      assetRes.headers.set('Cache-Control', 'no-store');
    }
    return assetRes;
  },
};
