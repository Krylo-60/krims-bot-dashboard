// Cloudflare Worker entrypoint for dash.krims-code.net
// Toggle MAINTENANCE_MODE to false when maintenance is complete.
const MAINTENANCE_MODE = false;

const BYPASS_PREFIXES = ['/fonts/', '/assets/', '/kpb-vault', '/maintenance'];
const BYPASS_EXACT = new Set(['/logo.png', '/favicon.ico']);

const CORS_HEADERS: Record<string, string> = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, HEAD, OPTIONS',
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
  async fetch(
    request: Request,
    env: { ASSETS: { fetch: typeof fetch }; DROP_KV?: { get: (k: string) => Promise<string | null>; put: (k: string, v: string, opts?: { expirationTtl?: number }) => Promise<void> } }
  ): Promise<Response> {
    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: CORS_HEADERS });
    }

    const url = new URL(request.url);

    // WebRTC P2P signaling for Krims Drop (/api/drop-signal)
    if (url.pathname === '/api/drop-signal' && env.DROP_KV) {
      const room = (url.searchParams.get('room') || '').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 32);
      const role = url.searchParams.get('role');
      if (!room || (role !== 'receiver' && role !== 'sender')) {
        return withCors(Response.json({ error: 'Invalid room or role' }, { status: 400 }));
      }
      const key = `drop:${room}:${role}`;
      if (request.method === 'POST') {
        const body = await request.text();
        if (body.length > 65536) {
          return withCors(Response.json({ error: 'Payload too large' }, { status: 413 }));
        }
        await env.DROP_KV.put(key, body, { expirationTtl: 600 });
        return withCors(Response.json({ ok: true }));
      }
      if (request.method === 'GET') {
        const val = await env.DROP_KV.get(key);
        if (!val) return withCors(Response.json({ ready: false }, { status: 404 }));
        return withCors(new Response(val, { status: 200, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } }));
      }
    }

    // Live chat room messages backed by Cloudflare KV (/api/chat-room)
    if (url.pathname === '/api/chat-room' && env.DROP_KV) {
      const room = (url.searchParams.get('room') || 'krims-hq').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 32);
      const key = `chat:${room}`;
      if (request.method === 'GET') {
        const raw = await env.DROP_KV.get(key);
        return withCors(new Response(raw || '[]', { status: 200, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } }));
      }
      if (request.method === 'POST') {
        const body = (await request.json().catch(() => null)) as { author?: string; text?: string } | null;
        const author = String(body?.author || 'Guest').trim().slice(0, 32) || 'Guest';
        const text = String(body?.text || '').trim().slice(0, 1000);
        if (!text) return withCors(Response.json({ error: 'Empty message' }, { status: 400 }));
        const raw = await env.DROP_KV.get(key);
        const list = raw ? (JSON.parse(raw) as Array<{ id: string; author: string; text: string; ts: number }>) : [];
        list.push({ id: crypto.randomUUID(), author, text, ts: Date.now() });
        const trimmed = list.slice(-100);
        await env.DROP_KV.put(key, JSON.stringify(trimmed), { expirationTtl: 604800 });
        return withCors(Response.json({ ok: true, messages: trimmed }));
      }
    }

    // Chunked async file/video/MP3 sharing up to 200 MB backed by Cloudflare KV (/api/chat-file)
    if (url.pathname === '/api/chat-file' && env.DROP_KV) {
      const kvBin = env.DROP_KV as unknown as {
        get: (k: string, t?: 'arrayBuffer' | 'text') => Promise<ArrayBuffer | string | null>;
        put: (k: string, v: string | ArrayBuffer, opts?: { expirationTtl?: number }) => Promise<void>;
      };
      const id = (url.searchParams.get('id') || '').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 48);
      const chunkIdx = url.searchParams.get('chunk');
      const totalChunks = Number(url.searchParams.get('total') || '1');

      if (request.method === 'POST') {
        const name = (url.searchParams.get('name') || 'file.bin').replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 80);
        const mime = (request.headers.get('content-type') || 'application/octet-stream').slice(0, 80);
        const buf = await request.arrayBuffer();
        if (buf.byteLength > 15 * 1024 * 1024) {
          return withCors(Response.json({ error: 'Single chunk must be <= 15 MB' }, { status: 413 }));
        }
        const fileId = id || crypto.randomUUID();
        if (chunkIdx !== null) {
          const idx = Number(chunkIdx);
          if (!Number.isInteger(idx) || idx < 0 || idx >= 30 || totalChunks < 1 || totalChunks > 30) {
            return withCors(Response.json({ error: 'Invalid chunk index (max 300 MB)' }, { status: 400 }));
          }
          await kvBin.put(`filechunk:${fileId}:${idx}`, buf, { expirationTtl: 604800 });
          if (idx === totalChunks - 1) {
            const totalSize = Number(url.searchParams.get('size') || buf.byteLength);
            await env.DROP_KV.put(`filemeta:${fileId}`, JSON.stringify({ name, mime, size: totalSize, chunks: totalChunks }), { expirationTtl: 604800 });
          }
          return withCors(Response.json({ ok: true, id: fileId, chunk: idx, name, mime }));
        }
        await env.DROP_KV.put(`filemeta:${fileId}`, JSON.stringify({ name, mime, size: buf.byteLength, chunks: 1 }), { expirationTtl: 604800 });
        await kvBin.put(`filechunk:${fileId}:0`, buf, { expirationTtl: 604800 });
        return withCors(Response.json({ ok: true, id: fileId, name, mime, size: buf.byteLength }));
      }

      if (request.method === 'GET' && id) {
        const metaRaw = await env.DROP_KV.get(`filemeta:${id}`);
        if (!metaRaw) return withCors(Response.json({ error: 'File expired or not found' }, { status: 404 }));
        const meta = JSON.parse(metaRaw) as { name: string; mime: string; size?: number; chunks?: number };
        const count = meta.chunks || 1;
        if (count === 1) {
          const bin = ((await kvBin.get(`filechunk:${id}:0`, 'arrayBuffer')) || (await kvBin.get(`filebin:${id}`, 'arrayBuffer'))) as ArrayBuffer | null;
          if (!bin) return withCors(Response.json({ error: 'File missing' }, { status: 404 }));
          return withCors(new Response(bin, {
            status: 200,
            headers: {
              'Content-Type': meta.mime || 'application/octet-stream',
              'Content-Disposition': `inline; filename="${meta.name}"`,
              'Cache-Control': 'public, max-age=86400',
            },
          }));
        }
        const stream = new ReadableStream({
          async start(controller) {
            for (let i = 0; i < count; i++) {
              const part = (await kvBin.get(`filechunk:${id}:${i}`, 'arrayBuffer')) as ArrayBuffer | null;
              if (!part) { controller.error(new Error('Missing chunk ' + i)); return; }
              controller.enqueue(new Uint8Array(part));
            }
            controller.close();
          },
        });
        const headers: Record<string, string> = {
          'Content-Type': meta.mime || 'application/octet-stream',
          'Content-Disposition': `inline; filename="${meta.name}"`,
          'Cache-Control': 'public, max-age=86400',
        };
        if (meta.size) headers['Content-Length'] = String(meta.size);
        return withCors(new Response(stream, { status: 200, headers }));
      }
    }
    const isAssetPath =
      url.pathname.startsWith('/assets/') ||
      url.pathname.startsWith('/fonts/') ||
      url.pathname.startsWith('/audio/') ||
      /\.(png|jpe?g|gif|webp|svg|ico|css|js|mp3|ttf|woff2?)$/i.test(url.pathname);

    // custom-bot.krims-code.net: Custom Bot Spawner + Automation Studio portal
    if (url.hostname === 'custom-bot.krims-code.net') {
      if (url.pathname === '/' || url.pathname === '') {
        const cbUrl = new URL('/custombot', url.origin);
        const res = withCors(await env.ASSETS.fetch(new Request(cbUrl.toString(), request)));
        res.headers.set('Cache-Control', 'no-store');
        return res;
      }
      if (url.pathname === '/automations' || url.pathname === '/automations/') {
        const autoUrl = new URL('/automations', url.origin);
        const res = withCors(await env.ASSETS.fetch(new Request(autoUrl.toString(), request)));
        res.headers.set('Cache-Control', 'no-store');
        return res;
      }
      if (!url.pathname.startsWith('/api/') && url.pathname !== '/custombot' && !isAssetPath) {
        return Response.redirect(`https://www.krims-code.net${url.pathname}${url.search}`, 302);
      }
    }

    // builder.krims-code.net: dedicated Server Builder portal
    if (url.hostname === 'builder.krims-code.net') {
      if (url.pathname === '/' || url.pathname === '') {
        const sbUrl = new URL('/server-builder', url.origin);
        const res = withCors(await env.ASSETS.fetch(new Request(sbUrl.toString(), request)));
        res.headers.set('Cache-Control', 'no-store');
        return res;
      }
      if (!url.pathname.startsWith('/api/') && url.pathname !== '/server-builder' && !isAssetPath) {
        return Response.redirect(`https://www.krims-code.net${url.pathname}${url.search}`, 302);
      }
    }

    // api.krims-code.net: dedicated Developer API Keys & Docs portal
    if (url.hostname === 'api.krims-code.net') {
      if (url.pathname === '/' || url.pathname === '') {
        const apiUrl = new URL('/api-portal', url.origin);
        const res = withCors(await env.ASSETS.fetch(new Request(apiUrl.toString(), request)));
        res.headers.set('Cache-Control', 'no-store');
        return res;
      }
      if (!url.pathname.startsWith('/api/') && url.pathname !== '/drop' && url.pathname !== '/chat' && !isAssetPath) {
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

    // dash.krims-code.net: keep only root Control Room (/), /api/*, /transcript/*, and static assets; redirect /server-builder -> builder.krims-code.net and other /<page> routes -> www.krims-code.net
    if (url.hostname === 'dash.krims-code.net') {
      if (url.pathname === '/server-builder' || url.pathname === '/server-builder/') {
        return Response.redirect(`https://builder.krims-code.net/${url.search}`, 302);
      }
      const keepOnDash =
        url.pathname === '/' ||
        url.pathname === '' ||
        url.pathname === '/transcripts' ||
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

    // Proxy bot-backed endpoints (/api/transcripts, /api/guild/*, /transcript/*) to bot origin so users only ever see krims-code.net
    if (
      url.pathname === '/api/transcripts' ||
      url.pathname.startsWith('/api/guild/') ||
      url.pathname.startsWith('/transcript/')
    ) {
      const botOriginUrl = `https://shards.krims-code.net${url.pathname}${url.search}`;
      return withCors(await fetch(new Request(botOriginUrl, request)));
    }

    // Proxy remaining /api/* requests to www.krims-code.net serverless backend
    if (url.pathname.startsWith('/api/')) {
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
