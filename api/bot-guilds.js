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
    const renderYt = (ok, msg, showSub = false) => {
      const border = ok ? '#00f2ff' : '#ff4444';
      const title = ok ? '✅ Verified!' : '⚠️ Not Verified';
      const subBtn = showSub ? '<a class="btn btn-yt" href="https://www.youtube.com/@krylomcyt?sub_confirmation=1" target="_blank">▶️ Click Here to Subscribe to Krylo MC</a><br><br>' : '';
      return `<!DOCTYPE html><html><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Krylo's Skybase Sub Verifier</title><style>body{background:#0b0e14;color:#fff;font-family:-apple-system,BlinkMacSystemFont,sans-serif;display:flex;justify-content:center;align-items:center;height:100vh;margin:0}.card{background:#151922;border:1px solid ${border};border-radius:16px;padding:36px;max-width:480px;width:90%;text-align:center;box-shadow:0 10px 40px rgba(0,0,0,0.6)}h1{font-size:26px;color:${border};margin-bottom:12px}p{font-size:15px;color:#a0aec0;line-height:1.6;margin-bottom:24px}.btn{display:inline-block;padding:12px 24px;background:#00f2ff;color:#0b0e14;font-weight:bold;border-radius:8px;text-decoration:none;transition:transform 0.2s}.btn:hover{transform:translateY(-1px)}.btn-yt{background:#ff0000;color:#fff;margin-bottom:15px}</style></head><body><div class="card"><h1>${title}</h1><p>${msg}</p>${subBtn}<a class="btn" href="https://discord.com/channels/1549875778575929446/1549918052513095682">Return to Discord</a></div></body></html>`;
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
        return res.send(`<!DOCTYPE html><html><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Krylo's Skybase Sub Verifier</title><style>body{background:#0b0e14;color:#fff;font-family:-apple-system,BlinkMacSystemFont,sans-serif;display:flex;justify-content:center;align-items:center;min-height:100vh;margin:0}.card{background:#151922;border:1px solid #00f2ff;border-radius:16px;padding:36px;max-width:440px;width:90%;text-align:center;box-shadow:0 10px 40px rgba(0,0,0,0.6)}h1{font-size:24px;color:#00f2ff;margin-bottom:12px}p{font-size:14px;color:#a0aec0;line-height:1.6;margin-bottom:20px}input{width:100%;box-sizing:border-box;padding:12px 16px;border-radius:8px;border:1px solid #334155;background:#0b0e14;color:#fff;font-size:15px;margin-bottom:16px;outline:none}input:focus{border-color:#00f2ff}.btn{display:inline-block;width:100%;box-sizing:border-box;padding:14px;background:#00f2ff;color:#0b0e14;font-weight:bold;font-size:16px;border:none;border-radius:8px;cursor:pointer;transition:transform 0.2s}.btn:hover{transform:translateY(-1px)}</style></head><body><div class="card"><h1>🔴 Skybase Verifier</h1><p>Enter your <strong>Discord User ID</strong> to verify your YouTube subscription and unlock your Skybase roles:</p><form method="GET" action="/api/youtube-verify"><input type="text" name="discord_id" placeholder="e.g. 1414143825538191373" required><button type="submit" class="btn">🌐 Continue to Google Sign-In</button></form><p style="margin-top:20px;font-size:12px;color:#64748b">Tip: In Discord, right-click your avatar and select "Copy User ID".</p></div></body></html>`);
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
