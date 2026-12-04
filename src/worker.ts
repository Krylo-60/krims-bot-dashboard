// Cloudflare Worker entrypoint for dash.krims-code.net
// Toggle MAINTENANCE_MODE to false when maintenance is complete.
const MAINTENANCE_MODE = false;

const BYPASS_PREFIXES = ['/fonts/', '/assets/', '/kpb-vault', '/maintenance'];
const BYPASS_EXACT = new Set(['/logo.png', '/favicon.ico']);

export default {
  async fetch(request: Request, env: { ASSETS: { fetch: typeof fetch } }): Promise<Response> {
    const url = new URL(request.url);

    // Serve status.html directly at root for status.krims-code.net
    if (url.hostname === 'status.krims-code.net' && (url.pathname === '/' || url.pathname === '')) {
      const statusUrl = new URL('/status.html', url.origin);
      return env.ASSETS.fetch(new Request(statusUrl.toString(), request));
    }

    // Proxy /api/* and /transcript/* requests to www.krims-code.net serverless backend
    if (url.pathname.startsWith('/api/') || url.pathname.startsWith('/transcript/')) {
      const targetUrl = `https://www.krims-code.net${url.pathname}${url.search}`;
      return fetch(new Request(targetUrl, request));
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
          },
        });
      }
    }

    return env.ASSETS.fetch(request);
  },
};
