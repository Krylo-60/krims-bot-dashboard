import pg from 'pg';

const { Pool } = pg;
let transcriptPool = null;
function getTranscriptPool() {
  if (!transcriptPool && process.env.DATABASE_URL) {
    transcriptPool = new Pool({
      connectionString: process.env.DATABASE_URL,
      ssl: { rejectUnauthorized: false },
    });
  }
  return transcriptPool;
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatTranscriptText(str) {
  const escaped = escapeHtml(str);
  return escaped
    .replace(/`([^`\n]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*\n]+)\*\*/g, '<strong>$1</strong>')
    .replace(/(https?:\/\/[^\s<]+)/g, '<a href="$1" target="_blank" rel="noopener noreferrer">$1</a>')
    .replace(/\n/g, '<br>');
}

export default async function handler(req, res) {
  // CORS Headers support
  res.setHeader('Access-Control-Allow-Credentials', true);
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  const isBioViews = req.query?.mode === 'bio_views' || (req.url && req.url.startsWith('/api/bio-views'));
  if (isBioViews) {
    const db = getTranscriptPool();
    if (!db) return res.status(200).json({ views: null });
    try {
      await db.query(`CREATE TABLE IF NOT EXISTS page_views (slug TEXT PRIMARY KEY, views BIGINT NOT NULL DEFAULT 0)`);
      const { rows } = await db.query(
        `INSERT INTO page_views (slug, views) VALUES ('krylo', 1)
         ON CONFLICT (slug) DO UPDATE SET views = page_views.views + 1
         RETURNING views`
      );
      return res.status(200).json({ views: Number(rows[0]?.views || 1) });
    } catch {
      return res.status(200).json({ views: null });
    }
  }

  const isTranscriptSave = req.query?.mode === 'transcript_save' || (req.url && req.url.startsWith('/api/transcripts'));
  if (isTranscriptSave) {
    if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
    const expected = (process.env.TRANSCRIPT_API_SECRET || process.env.DISCORD_TOKEN || '').trim();
    const authHeader = (req.headers['authorization'] || '').replace(/^Bearer\s+/i, '').trim();
    if (!expected || authHeader !== expected) {
      return res.status(401).json({ error: 'Unauthorized' });
    }
    const db = getTranscriptPool();
    if (!db) return res.status(500).json({ error: 'DATABASE_URL not configured' });

    try {
      await db.query(`
        CREATE TABLE IF NOT EXISTS ticket_transcripts (
          id TEXT PRIMARY KEY,
          guild_id TEXT,
          guild_name TEXT NOT NULL,
          channel_name TEXT NOT NULL,
          opener_id TEXT,
          opener_tag TEXT,
          closed_by_tag TEXT,
          messages_json JSONB NOT NULL,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          expires_at TIMESTAMPTZ NOT NULL
        )
      `);
      const { id, guildId, guildName, channelName, openerId, openerTag, closedByTag, messages } = req.body || {};
      if (!id || !guildName || !channelName || !Array.isArray(messages)) {
        return res.status(400).json({ error: 'Missing required transcript fields' });
      }
      await db.query(
        `INSERT INTO ticket_transcripts (id, guild_id, guild_name, channel_name, opener_id, opener_tag, closed_by_tag, messages_json, expires_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8::jsonb, NOW() + INTERVAL '14 days')
         ON CONFLICT (id) DO UPDATE SET messages_json = EXCLUDED.messages_json, expires_at = NOW() + INTERVAL '14 days'`,
        [String(id), guildId || null, String(guildName), String(channelName), openerId || null, openerTag || null, closedByTag || null, JSON.stringify(messages)]
      );
      return res.status(200).json({ ok: true, id, url: `https://www.krims-code.net/transcript/${encodeURIComponent(id)}` });
    } catch (err) {
      return res.status(500).json({ error: err.message });
    }
  }

  const isTranscriptView = req.query?.mode === 'transcript_view' || (req.url && req.url.startsWith('/transcript/'));
  if (isTranscriptView) {
    const rawId = (req.query?.id || (req.url ? req.url.split('/transcript/')[1]?.split('?')[0] : '') || '').trim();
    const db = getTranscriptPool();
    if (!db || !rawId) {
      return res.status(404).send('<!DOCTYPE html><html><body style="background:#070a12;color:#f8fafc;font-family:sans-serif;display:flex;justify-content:center;align-items:center;height:100vh;"><h2>Transcript Not Found</h2></body></html>');
    }
    try {
      await db.query(`
        CREATE TABLE IF NOT EXISTS ticket_transcripts (
          id TEXT PRIMARY KEY,
          guild_id TEXT,
          guild_name TEXT NOT NULL,
          channel_name TEXT NOT NULL,
          opener_id TEXT,
          opener_tag TEXT,
          closed_by_tag TEXT,
          messages_json JSONB NOT NULL,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          expires_at TIMESTAMPTZ NOT NULL
        )
      `);
      await db.query(`DELETE FROM ticket_transcripts WHERE expires_at <= NOW()`).catch(() => {});
      const { rows } = await db.query(
        `SELECT * FROM ticket_transcripts WHERE id = $1 AND expires_at > NOW() LIMIT 1`,
        [rawId]
      );
      if (!rows || rows.length === 0) {
        return res.status(404).send(`<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Transcript Expired • Krims Code AI</title><style>body{background:#070a12;color:#f8fafc;font-family:-apple-system,BlinkMacSystemFont,sans-serif;display:flex;justify-content:center;align-items:center;min-height:100vh;margin:0;padding:20px}.card{background:#0f1523;border:1px solid rgba(239,68,68,0.4);border-radius:18px;padding:36px;max-width:460px;text-align:center}h1{color:#f87171;margin-bottom:10px}p{color:#94a3b8;line-height:1.6}</style></head><body><div class="card"><h1>🔒 Transcript Expired or Not Found</h1><p>This private ticket transcript link has expired (14-day retention) or does not exist.</p></div></body></html>`);
      }
      const row = rows[0];
      const msgs = Array.isArray(row.messages_json) ? row.messages_json : [];
      const msgHtml = msgs.map((m) => {
        const avatar = m.avatarUrl
          ? `<img class="avatar" src="${escapeHtml(m.avatarUrl)}" alt="">`
          : `<div class="avatar fallback">${escapeHtml((m.author || 'U').slice(0, 1).toUpperCase())}</div>`;
        const botTag = m.isBot ? `<span class="bot-tag">APP</span>` : '';
        const embedsHtml = Array.isArray(m.embeds) && m.embeds.length
          ? m.embeds.map((e) => `<div class="embed">${e.title ? `<div class="e-title">${escapeHtml(e.title)}</div>` : ''}${e.description ? `<div class="e-desc">${formatTranscriptText(e.description)}</div>` : ''}</div>`).join('')
          : '';
        const attachHtml = Array.isArray(m.attachments) && m.attachments.length
          ? `<div class="attach">${m.attachments.map((a) => `<a href="${escapeHtml(a.url)}" target="_blank" rel="noopener noreferrer">📎 ${escapeHtml(a.name || 'attachment')}</a>`).join(' ')}</div>`
          : '';
        return `<div class="msg">${avatar}<div class="msg-body"><div class="msg-head"><span class="author">${escapeHtml(m.author || 'Unknown')}</span>${botTag}<span class="time">${escapeHtml(new Date(m.timestamp).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' }))}</span></div>${m.content ? `<div class="content">${formatTranscriptText(m.content)}</div>` : ''}${embedsHtml}${attachHtml}</div></div>`;
      }).join('');

      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      res.setHeader('X-Robots-Tag', 'noindex, nofollow');
      return res.status(200).send(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>#${escapeHtml(row.channel_name)} • ${escapeHtml(row.guild_name)} Transcript</title>
  <link rel="icon" type="image/png" href="https://www.krims-code.net/logo.png">
  <link href="https://fonts.googleapis.com/css2?family=Orbitron:wght@700;800&family=Plus+Jakarta+Sans:wght@400;500;600;700&family=JetBrains+Mono:wght@500;700&display=swap" rel="stylesheet">
  <style>
    *{box-sizing:border-box;margin:0;padding:0}
    body{background:#070a12;color:#e2e8f0;font-family:'Plus Jakarta Sans',sans-serif;padding:28px 16px 60px;min-height:100vh}
    .wrap{max-width:900px;margin:0 auto}
    .header{background:rgba(15,21,35,0.92);border:1px solid rgba(0,242,255,0.28);border-radius:18px;padding:24px 26px;margin-bottom:18px}
    .pill{display:inline-block;padding:4px 11px;border-radius:999px;background:rgba(0,242,255,0.12);border:1px solid rgba(0,242,255,0.35);color:#00f2ff;font-family:'JetBrains Mono',monospace;font-size:0.72rem;font-weight:700;margin-bottom:10px}
    h1{font-family:'Orbitron',sans-serif;font-size:1.35rem;color:#fff;margin-bottom:8px}
    .meta{display:flex;flex-wrap:wrap;gap:14px;font-size:0.84rem;color:#94a3b8}
    .meta strong{color:#f8fafc}
    .privacy{margin-top:12px;padding:10px 14px;border-radius:10px;background:rgba(245,158,11,0.09);border:1px solid rgba(245,158,11,0.3);color:#fbbf24;font-size:0.82rem}
    .log{background:#0d121e;border:1px solid rgba(255,255,255,0.08);border-radius:18px;padding:18px 20px}
    .msg{display:flex;gap:14px;padding:12px 6px;border-bottom:1px solid rgba(255,255,255,0.05)}
    .msg:last-child{border-bottom:none}
    .avatar{width:40px;height:40px;border-radius:50%;object-fit:cover;flex-shrink:0}
    .avatar.fallback{background:#3b82f6;color:#fff;display:flex;align-items:center;justify-content:center;font-weight:800}
    .msg-body{flex:1;min-width:0}
    .msg-head{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:4px}
    .author{font-weight:700;color:#fff;font-size:0.95rem}
    .bot-tag{background:#5865f2;color:#fff;font-size:0.65rem;font-weight:800;padding:2px 6px;border-radius:4px}
    .time{font-size:0.76rem;color:#64748b}
    .content{font-size:0.93rem;line-height:1.55;color:#cbd5e1;word-wrap:break-word}
    .content code{background:rgba(255,255,255,0.08);padding:2px 6px;border-radius:5px;font-family:'JetBrains Mono',monospace;font-size:0.84rem}
    .content a{color:#38bdf8}
    .embed{margin-top:8px;padding:10px 14px;border-left:3px solid #00f2ff;background:rgba(255,255,255,0.04);border-radius:8px}
    .e-title{font-weight:700;color:#fff;margin-bottom:4px;font-size:0.9rem}
    .e-desc{font-size:0.86rem;color:#cbd5e1;line-height:1.5}
    .attach{margin-top:6px}
    .attach a{color:#34d399;font-size:0.84rem;text-decoration:none}
  </style>
</head>
<body>
  <div class="wrap">
    <div class="header">
      <div class="pill">KRIMS CODE AI // PRIVATE TICKET TRANSCRIPT</div>
      <h1>🎫 #${escapeHtml(row.channel_name)}</h1>
      <div class="meta">
        <span><strong>Server:</strong> ${escapeHtml(row.guild_name)}</span>
        ${row.opener_tag ? `<span><strong>Opened By:</strong> ${escapeHtml(row.opener_tag)}</span>` : ''}
        ${row.closed_by_tag ? `<span><strong>Closed By:</strong> ${escapeHtml(row.closed_by_tag)}</span>` : ''}
        <span><strong>Messages:</strong> ${msgs.length}</span>
        <span><strong>Expires:</strong> ${escapeHtml(new Date(row.expires_at).toLocaleDateString('en-US', { dateStyle: 'medium' }))} (14 days)</span>
      </div>
      <div class="privacy">🔒 This link is private — only share it with people you want to see your ticket.</div>
    </div>
    <div class="log">${msgHtml || '<p style="color:#64748b;padding:12px;">No messages recorded in this ticket.</p>'}</div>
  </div>
</body>
</html>`);
    } catch (err) {
      return res.status(500).send('Error loading transcript: ' + escapeHtml(err.message));
    }
  }

  const isYtVerify = req.query?.mode === 'youtube_verify' || (req.url && (req.url.includes('mode=youtube_verify') || req.url.startsWith('/api/youtube-verify')));
  if (isYtVerify) {
    const KRYLO_CHANNEL_ID = 'UCDPcL5F_EB2MiWN1nJZbDbQ';
    const SKYBASE_GUILD_ID = '1549875778575929446';
    const SUB_ROLE_ID = '1549918001380331632';
    const FAN_ROLE_ID = '1549916920629825686';
    const REDIRECT_URI = 'https://www.krims-code.net/api/youtube-verify';
    const ytPageShell = (accent, title, bodyHtml) => `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>${title} • Krylo's Skybase</title>
  <link rel="icon" type="image/png" href="https://www.krims-code.net/logo.png">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Orbitron:wght@700;800;900&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=JetBrains+Mono:wght@600;700&display=swap" rel="stylesheet">
  <style>
    :root { --accent: ${accent}; --bg: #05070e; --card: rgba(13, 18, 32, 0.88); }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      background: var(--bg);
      background-image:
        radial-gradient(circle at 15% 12%, rgba(255, 45, 85, 0.2), transparent 40%),
        radial-gradient(circle at 85% 84%, rgba(0, 242, 255, 0.16), transparent 44%),
        radial-gradient(circle at 50% 50%, rgba(139, 92, 246, 0.08), transparent 60%),
        linear-gradient(rgba(255,255,255,0.025) 1px, transparent 1px),
        linear-gradient(90deg, rgba(255,255,255,0.025) 1px, transparent 1px);
      background-size: 100% 100%, 100% 100%, 100% 100%, 36px 36px, 36px 36px;
      color: #f8fafc;
      font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif;
      display: flex; justify-content: center; align-items: center;
      min-height: 100vh; padding: 28px 16px;
    }
    .card {
      position: relative; overflow: hidden;
      background: var(--card);
      backdrop-filter: blur(22px); -webkit-backdrop-filter: blur(22px);
      border: 1px solid color-mix(in srgb, var(--accent) 42%, transparent);
      border-radius: 24px; padding: 36px 30px 28px;
      max-width: 520px; width: 100%; text-align: center;
      box-shadow: 0 28px 70px rgba(0,0,0,0.72), 0 0 48px color-mix(in srgb, var(--accent) 18%, transparent);
      animation: cardIn 0.35s ease-out;
    }
    .card::before {
      content: ''; position: absolute; top: 0; left: 0; right: 0; height: 3px;
      background: linear-gradient(90deg, #ff2d55, var(--accent), #8b5cf6);
    }
    @keyframes cardIn { from { opacity: 0; transform: translateY(10px) scale(0.98); } to { opacity: 1; transform: none; } }
    .brand-row { display: flex; align-items: center; justify-content: center; gap: 12px; margin-bottom: 14px; }
    .brand-logo { width: 46px; height: 46px; border-radius: 13px; border: 1px solid rgba(255,255,255,0.18); box-shadow: 0 0 20px rgba(255,45,85,0.3); }
    .pill {
      display: inline-block; padding: 5px 12px; border-radius: 999px;
      background: color-mix(in srgb, var(--accent) 14%, transparent);
      border: 1px solid color-mix(in srgb, var(--accent) 42%, transparent);
      color: var(--accent); font-family: 'JetBrains Mono', monospace;
      font-size: 0.72rem; font-weight: 700; letter-spacing: 0.06em; text-transform: uppercase;
    }
    h1 { font-family: 'Orbitron', sans-serif; font-size: 1.65rem; color: #fff; margin-bottom: 10px; letter-spacing: 0.01em; }
    p { font-size: 0.94rem; color: #94a3b8; line-height: 1.6; margin-bottom: 18px; }
    strong { color: #f8fafc; }
    .roles-box {
      display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 20px; text-align: left;
    }
    .role-chip {
      background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.1);
      border-radius: 12px; padding: 11px 12px;
    }
    .role-chip .r-name { font-size: 0.82rem; font-weight: 800; color: #f8fafc; margin-bottom: 2px; }
    .role-chip .r-desc { font-size: 0.74rem; color: #94a3b8; }
    .form-box {
      background: rgba(7, 10, 18, 0.6); border: 1px solid rgba(255,255,255,0.08);
      border-radius: 16px; padding: 18px; margin-bottom: 14px; text-align: left;
    }
    .field-label {
      display: flex; justify-content: space-between; align-items: center;
      font-size: 0.78rem; font-weight: 700; color: #cbd5e1; margin-bottom: 8px;
      font-family: 'JetBrains Mono', monospace; text-transform: uppercase; letter-spacing: 0.04em;
    }
    input {
      width: 100%; padding: 13px 15px; border-radius: 11px;
      border: 1px solid rgba(148, 163, 184, 0.28);
      background: #070a12; color: #fff;
      font-family: 'JetBrains Mono', monospace; font-size: 0.94rem;
      margin-bottom: 12px; outline: none; transition: border-color 0.2s, box-shadow 0.2s;
    }
    input:focus { border-color: #00f2ff; box-shadow: 0 0 0 3px rgba(0, 242, 255, 0.16); }
    .btn {
      display: inline-flex; align-items: center; justify-content: center; gap: 8px;
      width: 100%; padding: 13px 20px; border-radius: 12px; border: none; cursor: pointer;
      background: linear-gradient(135deg, #00f2ff, #3b82f6); color: #050811;
      font-weight: 800; font-size: 0.94rem; text-decoration: none;
      box-shadow: 0 8px 24px rgba(0, 242, 255, 0.25);
      transition: transform 0.18s, box-shadow 0.18s;
    }
    .btn:hover { transform: translateY(-2px); box-shadow: 0 12px 28px rgba(0, 242, 255, 0.36); }
    .btn-yt {
      background: linear-gradient(135deg, #ff2d55, #dc2626); color: #fff;
      margin-bottom: 10px; box-shadow: 0 8px 24px rgba(239, 68, 68, 0.28);
    }
    .btn-yt:hover { box-shadow: 0 12px 28px rgba(239, 68, 68, 0.42); }
    .btn-ghost {
      background: rgba(255,255,255,0.05); color: #e2e8f0; border: 1px solid rgba(255,255,255,0.14);
      box-shadow: none; margin-top: 8px;
    }
    .btn-ghost:hover { background: rgba(255,255,255,0.1); box-shadow: none; }
    .tip { margin-top: 12px; margin-bottom: 0; font-size: 0.77rem; color: #64748b; text-align: center; }
    .footer {
      margin-top: 20px; padding-top: 14px; border-top: 1px solid rgba(255,255,255,0.08);
      font-size: 0.76rem; color: #64748b; line-height: 1.5;
    }
    .footer a { color: #38bdf8; text-decoration: none; margin: 0 6px; }
    .footer a:hover { text-decoration: underline; }
    @media (max-width: 520px) { .roles-box { grid-template-columns: 1fr; } .card { padding: 28px 20px 22px; } }
  </style>
</head>
<body>
  <main class="card">
    <div class="brand-row">
      <img src="https://www.krims-code.net/logo.png" alt="Krylo's Skybase" class="brand-logo">
    </div>
    ${bodyHtml}
    <div class="footer">
      <a href="/skybase">Skybase Portal</a> &bull;
      <a href="/skybase-privacy">Privacy</a> &bull;
      <a href="/skybase-terms">Terms</a>
      <div style="margin-top:6px;">Independent community verifier — not affiliated with Google LLC or YouTube.</div>
    </div>
  </main>
</body>
</html>`;

    const renderYt = (ok, msg, showSub = false) => {
      const border = ok ? '#10b981' : '#ff4444';
      const pill = ok ? 'VERIFICATION COMPLETE' : 'VERIFICATION NOTICE';
      const title = ok ? '✅ Verified!' : '⚠️ Not Verified';
      const subBtn = showSub ? '<a class="btn btn-yt" href="https://www.youtube.com/@krylomcyt?sub_confirmation=1" target="_blank">▶️ Subscribe to Krylo MC on YouTube</a>' : '';
      return ytPageShell(border, title, `<div class="pill" style="margin-bottom:14px;">${pill}</div><h1>${title}</h1><p>${msg}</p>${subBtn}<a class="btn" href="https://discord.com/channels/1549875778575929446/1549918052513095682">💬 Return to Discord</a>`);
    };

    const { code, state, error } = req.query || {};
    if (error) return res.status(400).send(renderYt(false, 'Google sign-in was canceled: ' + error));

    const CLIENT_ID = (process.env.GOOGLE_OAUTH_CLIENT_ID || '').trim().replace(/^['"]|['"]$/g, '');
    const CLIENT_SECRET = (process.env.GOOGLE_OAUTH_CLIENT_SECRET || '').trim().replace(/^['"]|['"]$/g, '');
    if (!CLIENT_ID || !CLIENT_SECRET) {
      return res.status(500).send(renderYt(false, 'Google OAuth env vars (GOOGLE_OAUTH_CLIENT_ID / GOOGLE_OAUTH_CLIENT_SECRET) are not configured on Vercel yet.'));
    }

    if (!code) {
      const discordUserId = (req.query.discord_id || '').trim();
      const goDirect = req.query.go === '1';
      if (!discordUserId) {
        return res.send(ytPageShell('#ff2d55', "Skybase YouTube Verifier", `<div class="pill" style="margin-bottom:14px;">KRYLO'S SKYBASE // YOUTUBE VERIFY</div><h1>🔴 Skybase Verifier</h1><p>Verify your subscription to <strong>Krylo MC</strong> on YouTube and unlock exclusive roles in <strong>Krylo's Skybase</strong>.</p><div class="roles-box"><div class="role-chip"><div class="r-name">🔴 Subbed to Krylo</div><div class="r-desc">Priority chat recognition &amp; perks</div></div><div class="role-chip"><div class="r-name">⭐ Krylo Fan</div><div class="r-desc">Official Skybase supporter flair</div></div></div><div class="form-box"><form method="GET" action="/api/youtube-verify"><input type="hidden" name="go" value="1"><div class="field-label"><span>Discord User ID</span><span style="color:#64748b;">17–20 digits</span></div><input type="text" name="discord_id" pattern="[0-9]{15,22}" placeholder="e.g. 1414143825538191373" required><button type="submit" class="btn">🌐 Sign In With Google &amp; Verify</button></form></div><a class="btn btn-yt" href="https://www.youtube.com/@krylomcyt?sub_confirmation=1" target="_blank">▶️ Subscribe to Krylo MC First</a><a class="btn btn-ghost" href="https://discord.com/channels/1549875778575929446/1549918052513095682">💬 Or Click Button in Discord #youtube-verify (Auto-Fills ID)</a><p class="tip">Need your ID? Discord Settings → Advanced → Developer Mode → Right-click your profile → Copy User ID.</p>`));
      }
      const authUrl = 'https://accounts.google.com/o/oauth2/v2/auth?' + new URLSearchParams({
        client_id: CLIENT_ID,
        redirect_uri: REDIRECT_URI,
        response_type: 'code',
        scope: 'https://www.googleapis.com/auth/youtube.readonly openid email profile',
        access_type: 'online',
        state: discordUserId,
        prompt: 'consent',
      }).toString();
      if (goDirect) {
        return res.redirect(authUrl);
      }
      const safeId = discordUserId.replace(/[^0-9]/g, '');
      return res.send(ytPageShell('#00f2ff', "Skybase YouTube Verifier", `<div class="pill" style="margin-bottom:14px;">DISCORD ID LINKED: ${safeId || 'READY'}</div><h1>🔴 Skybase Verifier</h1><p>Click below to sign in with Google and verify your subscription to <strong>Krylo MC</strong> for Discord ID <strong>${safeId}</strong>.</p><div class="roles-box"><div class="role-chip"><div class="r-name">🔴 Subbed to Krylo</div><div class="r-desc">Priority chat recognition &amp; perks</div></div><div class="role-chip"><div class="r-name">⭐ Krylo Fan</div><div class="r-desc">Official Skybase supporter flair</div></div></div><a class="btn" href="${authUrl}" style="margin-bottom:10px;">🌐 Sign In With Google &amp; Verify</a><a class="btn btn-yt" href="https://www.youtube.com/@krylomcyt?sub_confirmation=1" target="_blank">▶️ Subscribe to Krylo MC First</a><a class="btn btn-ghost" href="/api/youtube-verify">🔄 Use a Different Discord ID</a>`));
    }

    try {
      const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({ code, client_id: CLIENT_ID, client_secret: CLIENT_SECRET, redirect_uri: REDIRECT_URI, grant_type: 'authorization_code' }),
      });
      const tokenData = await tokenRes.json();
      if (!tokenData.access_token) return res.status(400).send(renderYt(false, 'Failed to obtain access token: ' + (tokenData.error_description || tokenData.error || 'Unknown error')));

      const ytRes = await fetch('https://www.googleapis.com/youtube/v3/subscriptions?' + new URLSearchParams({ part: 'snippet', mine: 'true', forChannelId: KRYLO_CHANNEL_ID }).toString(), {
        headers: { Authorization: 'Bearer ' + tokenData.access_token },
      });
      const ytData = await ytRes.json();
      if (!ytData.items || ytData.items.length === 0) {
        return res.send(renderYt(false, 'You are not subscribed to Krylo MC yet! Please subscribe to Krylo MC and try verifying again.', true));
      }

      const discordUserId = state;
      let rolesAssigned = false;
      const BOT_TOKEN = process.env.DISCORD_TOKEN;
      if (discordUserId && BOT_TOKEN) {
        try {
          const results = await Promise.all([
            fetch(`https://discord.com/api/v10/guilds/${SKYBASE_GUILD_ID}/members/${discordUserId}/roles/${SUB_ROLE_ID}`, { method: 'PUT', headers: { Authorization: 'Bot ' + BOT_TOKEN } }),
            fetch(`https://discord.com/api/v10/guilds/${SKYBASE_GUILD_ID}/members/${discordUserId}/roles/${FAN_ROLE_ID}`, { method: 'PUT', headers: { Authorization: 'Bot ' + BOT_TOKEN } }),
          ]);
          rolesAssigned = results.every(r => r.ok);
        } catch (e) {}
      }
      return res.send(renderYt(true, 'Subscription verified successfully! ' + (rolesAssigned ? "Your 🔴 Skybase • Subbed to Krylo and ⭐ Skybase • Krylo Fan roles have been awarded in Krylo's Skybase!" : 'Your subscription to Krylo MC is confirmed! Return to Discord.')));
    } catch (err) {
      return res.status(500).send(renderYt(false, 'Internal server error: ' + err.message));
    }
  }

  const isDblWebhook = req.query?.mode === 'dbl_webhook' || (req.url && (req.url.includes('mode=dbl_webhook') || req.url.startsWith('/api/dbl/webhook')));
  if (isDblWebhook) {
    const backendBase = process.env.RENDER_BOT_URL || (process.env.RENDER_BOT_WEBHOOK_URL ? process.env.RENDER_BOT_WEBHOOK_URL.replace('/api/custom-bots', '') : 'https://krims-discord-bot-d57m.onrender.com');
    try {
      const fwdHeaders = { 'Content-Type': 'application/json' };
      if (req.headers['authorization']) fwdHeaders['Authorization'] = req.headers['authorization'];
      const fwdRes = await fetch(`${backendBase}/api/dbl/webhook`, {
        method: req.method,
        headers: fwdHeaders,
        body: req.method === 'POST' ? JSON.stringify(req.body || {}) : undefined
      });
      const data = await fwdRes.json().catch(() => ({ ok: fwdRes.ok }));
      return res.status(fwdRes.status).json(data);
    } catch (e) {
      return res.status(502).json({ error: 'Webhook relay unavailable' });
    }
  }

  const isStatus = req.query?.mode === 'status' || (req.url && (req.url.includes('mode=status') || req.url.startsWith('/api/status')));
  if (isStatus) {
    res.setHeader('Cache-Control', 'no-store, max-age=0');
    const backendBase = process.env.RENDER_BOT_URL || (process.env.RENDER_BOT_WEBHOOK_URL ? process.env.RENDER_BOT_WEBHOOK_URL.replace('/api/custom-bots', '') : 'https://krims-discord-bot-d57m.onrender.com');
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 8000);
      const liveRes = await fetch(`${backendBase}/api/status`, { signal: controller.signal });
      clearTimeout(timer);
      if (liveRes.ok) {
        const liveData = await liveRes.json();
        const rawList = Array.isArray(liveData?.customBots?.list) ? liveData.customBots.list : [];
        const proEntry = rawList.find(b => b.id === '1572758718091890818' || b.guildId === 'global_1572758718091890818');
        const userCustomCount = rawList.length > 0
          ? rawList.filter(b => b.id !== '1572758718091890818' && b.guildId !== 'global_1572758718091890818').length
          : (liveData?.customBots?.count || 0);
        const updatedFleet = {
          ...(liveData?.fleet || {}),
          pro: liveData?.fleet?.pro || { name: 'Krims Code Pro', isOnline: proEntry ? !!proEntry.isOnline : true }
        };
        return res.status(200).json({
          source: 'live-cloud-shard-sync',
          domain: 'https://krims-code.net',
          ...liveData,
          fleet: updatedFleet,
          customBots: { count: userCustomCount },
          endpoints: {
            portal: 'https://krims-code.net/',
            customBotSpawner: 'https://krims-code.net/custombot',
            devlog: 'https://krims-code.net/vlog',
            wiki: 'https://krims-code.net/wiki',
            rewards: 'https://krims-code.net/rewards',
            updates: 'https://krims-code.net/updates',
            status: 'https://krims-code.net/api/status',
            topggWebhook: 'https://krims-code.net/api/topgg/webhook'
          },
          infrastructure: {
            ...(liveData?.infrastructure || {}),
            cloudProvider: 'Krims Dedicated Cloud Shards'
          }
        });
      }
    } catch (e) {
      // Fallback to direct Discord API check if shard is restarting
    }

    const start = Date.now();
    const token = process.env.DISCORD_TOKEN;
    let botOnline = false;
    let botTag = 'Krims Code AI';
    let activeGuilds = null;
    let apiLatencyMs = null;

    if (token) {
      try {
        const [meRes, guildsRes] = await Promise.all([
          fetch('https://discord.com/api/v10/users/@me', { headers: { Authorization: `Bot ${token}` } }),
          fetch('https://discord.com/api/v10/users/@me/guilds', { headers: { Authorization: `Bot ${token}` } })
        ]);
        apiLatencyMs = Date.now() - start;
        if (meRes.ok) {
          const me = await meRes.json();
          botOnline = true;
          botTag = me.username ? `${me.username}#${me.discriminator || '0'}` : botTag;
        }
        if (guildsRes.ok) {
          const guilds = await guildsRes.json();
          if (Array.isArray(guilds)) activeGuilds = guilds.length;
        }
      } catch (e) {
        apiLatencyMs = Date.now() - start;
      }
    }

    return res.status(200).json({
      source: 'discord-gateway-fallback',
      systemStatus: botOnline ? 'OPERATIONAL' : 'DEGRADED',
      domain: 'https://krims-code.net',
      masterBot: { tag: botTag, isOnline: botOnline, guildCount: activeGuilds, ping: apiLatencyMs },
      timestamp: new Date().toISOString()
    });
  }

  const token = process.env.DISCORD_TOKEN;
  if (!token) {
    // Return empty list if token is not configured yet
    res.status(200).json([]);
    return;
  }

  try {
    const response = await fetch('https://discord.com/api/v10/users/@me/guilds', {
      headers: {
        'Authorization': `Bot ${token}`
      }
    });

    if (!response.ok) {
      throw new Error(`Discord API returned status ${response.status}`);
    }

    const guilds = await response.json();
    const activeGuildIds = guilds.map(g => g.id);
    res.status(200).json(activeGuildIds);
  } catch (err) {
    console.error("Error fetching bot guilds:", err);
    res.status(500).json({ error: err.message });
  }
}
