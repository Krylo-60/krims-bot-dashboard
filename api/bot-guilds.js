export default async function handler(req, res) {
  // CORS Headers support
  res.setHeader('Access-Control-Allow-Credentials', true);
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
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
    :root { --accent: ${accent}; --bg: #070a12; --card: rgba(15, 20, 34, 0.86); }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      background: var(--bg);
      background-image:
        radial-gradient(circle at 18% 15%, rgba(255, 59, 59, 0.16), transparent 42%),
        radial-gradient(circle at 82% 85%, rgba(0, 242, 255, 0.14), transparent 44%),
        linear-gradient(rgba(255,255,255,0.025) 1px, transparent 1px),
        linear-gradient(90deg, rgba(255,255,255,0.025) 1px, transparent 1px);
      background-size: 100% 100%, 100% 100%, 38px 38px, 38px 38px;
      color: #f8fafc;
      font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif;
      display: flex; justify-content: center; align-items: center;
      min-height: 100vh; padding: 24px 16px;
    }
    .card {
      position: relative; overflow: hidden;
      background: var(--card);
      backdrop-filter: blur(18px); -webkit-backdrop-filter: blur(18px);
      border: 1px solid color-mix(in srgb, var(--accent) 45%, transparent);
      border-radius: 22px; padding: 38px 32px 30px;
      max-width: 470px; width: 100%; text-align: center;
      box-shadow: 0 24px 60px rgba(0,0,0,0.65), 0 0 36px color-mix(in srgb, var(--accent) 18%, transparent);
      animation: cardIn 0.35s ease-out;
    }
    .card::before {
      content: ''; position: absolute; top: 0; left: 0; right: 0; height: 3px;
      background: linear-gradient(90deg, #ff3b3b, var(--accent), #8b5cf6);
    }
    @keyframes cardIn { from { opacity: 0; transform: translateY(10px) scale(0.98); } to { opacity: 1; transform: none; } }
    .pill {
      display: inline-block; padding: 5px 12px; border-radius: 999px; margin-bottom: 14px;
      background: color-mix(in srgb, var(--accent) 14%, transparent);
      border: 1px solid color-mix(in srgb, var(--accent) 40%, transparent);
      color: var(--accent); font-family: 'JetBrains Mono', monospace;
      font-size: 0.72rem; font-weight: 700; letter-spacing: 0.06em; text-transform: uppercase;
    }
    h1 { font-family: 'Orbitron', sans-serif; font-size: 1.55rem; color: #fff; margin-bottom: 10px; letter-spacing: 0.01em; }
    p { font-size: 0.94rem; color: #94a3b8; line-height: 1.65; margin-bottom: 20px; }
    strong { color: #f8fafc; }
    input {
      width: 100%; padding: 13px 16px; border-radius: 12px;
      border: 1px solid rgba(148, 163, 184, 0.25);
      background: rgba(7, 10, 18, 0.85); color: #fff;
      font-family: 'JetBrains Mono', monospace; font-size: 0.95rem;
      margin-bottom: 14px; outline: none; transition: border-color 0.2s, box-shadow 0.2s;
    }
    input:focus { border-color: #00f2ff; box-shadow: 0 0 0 3px rgba(0, 242, 255, 0.16); }
    .btn {
      display: inline-flex; align-items: center; justify-content: center; gap: 8px;
      width: 100%; padding: 13px 20px; border-radius: 12px; border: none; cursor: pointer;
      background: linear-gradient(135deg, #00f2ff, #3b82f6); color: #050811;
      font-weight: 800; font-size: 0.95rem; text-decoration: none;
      box-shadow: 0 8px 24px rgba(0, 242, 255, 0.25);
      transition: transform 0.18s, box-shadow 0.18s;
    }
    .btn:hover { transform: translateY(-2px); box-shadow: 0 12px 28px rgba(0, 242, 255, 0.36); }
    .btn-yt {
      background: linear-gradient(135deg, #ff3b3b, #dc2626); color: #fff;
      margin-bottom: 12px; box-shadow: 0 8px 24px rgba(239, 68, 68, 0.28);
    }
    .btn-yt:hover { box-shadow: 0 12px 28px rgba(239, 68, 68, 0.42); }
    .tip { margin-top: 16px; margin-bottom: 0; font-size: 0.78rem; color: #64748b; }
    .footer {
      margin-top: 22px; padding-top: 16px; border-top: 1px solid rgba(255,255,255,0.08);
      font-size: 0.76rem; color: #64748b; line-height: 1.5;
    }
    .footer a { color: #38bdf8; text-decoration: none; margin: 0 6px; }
    .footer a:hover { text-decoration: underline; }
  </style>
</head>
<body>
  <main class="card">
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
      return ytPageShell(border, title, `<div class="pill">${pill}</div><h1>${title}</h1><p>${msg}</p>${subBtn}<a class="btn" href="https://discord.com/channels/1549875778575929446/1549918052513095682">💬 Return to Discord</a>`);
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
      if (!discordUserId) {
        return res.send(ytPageShell('#00f2ff', "Skybase YouTube Verifier", `<div class="pill">KRYLO'S SKYBASE // YOUTUBE VERIFY</div><h1>🔴 Skybase Verifier</h1><p>Enter your <strong>Discord User ID</strong> to verify your YouTube subscription to <strong>Krylo MC</strong> and unlock your Skybase roles automatically.</p><form method="GET" action="/api/youtube-verify"><input type="text" name="discord_id" placeholder="e.g. 1414143825538191373" required><button type="submit" class="btn">🌐 Continue to Google Sign-In</button></form><p class="tip">Tip: In Discord, enable Developer Mode, right-click your avatar, and click <strong>Copy User ID</strong>.</p>`));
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
      return res.redirect(authUrl);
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
