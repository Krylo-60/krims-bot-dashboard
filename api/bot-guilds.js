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
