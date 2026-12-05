// Dedicated Control Room Gateway for dash.krims-code.net
// Keeps www.krims-code.net as the main ecosystem website, while dash.krims-code.net
// opens directly into a focused server & bot control room experience.
(() => {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  const host = window.location.hostname.toLowerCase();
  if (!host.startsWith('dash.')) return;

  const injectDashStrip = () => {
    if (document.getElementById('krims-dash-strip')) return;
    const path = window.location.pathname.replace(/\/+$/, '') || '/';
    const links = [
      { label: '🎛️ Control Room', href: 'https://dash.krims-code.net/', match: '/' },
      { label: '🤖 Custom Bots', href: 'https://dash.krims-code.net/custombot', match: '/custombot' },
      { label: '🏗️ Server Builder', href: 'https://dash.krims-code.net/server-builder', match: '/server-builder' },
      { label: '⚡ Pro', href: 'https://dash.krims-code.net/pro', match: '/pro' },
      { label: '👑 Premium', href: 'https://dash.krims-code.net/premium', match: '/premium' },
      { label: '💎 Rewards', href: 'https://www.krims-code.net/rewards', ext: true },
      { label: '🔑 API Keys', href: 'https://api.krims-code.net/', ext: true },
      { label: '🌐 Main Site', href: 'https://www.krims-code.net/', ext: true },
      { label: '📡 Status', href: 'https://status.krims-code.net/', ext: true },
    ];
    const bar = document.createElement('div');
    bar.id = 'krims-dash-strip';
    bar.style.cssText = 'position:sticky;top:0;z-index:9998;display:flex;align-items:center;justify-content:center;gap:8px;flex-wrap:wrap;padding:8px 14px;background:rgba(7,10,18,0.94);backdrop-filter:blur(12px);border-bottom:1px solid rgba(0,242,255,0.22);font-family:Inter,system-ui,sans-serif;';
    bar.innerHTML = links.map((l) => {
      const active = l.match && path === l.match;
      const bg = active ? 'rgba(0,242,255,0.16)' : 'rgba(255,255,255,0.04)';
      const border = active ? 'rgba(0,242,255,0.45)' : 'rgba(255,255,255,0.1)';
      const color = active ? '#00f2ff' : '#cbd5e1';
      return `<a href="${l.href}" style="text-decoration:none;font-size:12px;font-weight:700;padding:5px 11px;border-radius:999px;background:${bg};border:1px solid ${border};color:${color};white-space:nowrap;">${l.label}</a>`;
    }).join('');
    document.body.prepend(bar);
  };

  const applyTierKeyGate = () => {
    const path = window.location.pathname.replace(/\/+$/, '') || '/';
    if (path !== '/pro' && path !== '/premium') return;
    const tier = path === '/premium' ? 'premium' : 'pro';
    const tierLabel = tier === 'premium' ? 'Krims Premium' : 'Krims Pro';
    const accent = tier === 'premium' ? '#f59e0b' : '#818cf8';
    const storageKey = `krims_dash_key_${tier}`;

    const mainEl = document.querySelector('main.container') || document.querySelector('main');
    if (!mainEl) return;

    const existingUnlock = localStorage.getItem(storageKey);
    if (existingUnlock) return;

    const originalHtml = mainEl.innerHTML;
    let activeChallenge = '';

    mainEl.innerHTML = `
      <div style="max-width:520px;margin:40px auto;padding:28px;border-radius:20px;background:rgba(13,18,32,0.94);border:1px solid ${accent}55;box-shadow:0 20px 60px rgba(0,0,0,0.55);text-align:center;">
        <div style="display:inline-block;padding:5px 12px;border-radius:999px;background:${accent}1a;border:1px solid ${accent}55;color:${accent};font-family:'JetBrains Mono',monospace;font-size:0.75rem;font-weight:700;margin-bottom:14px;">
          🔐 KEY-GATED WORKSPACE // ${tier.toUpperCase()}
        </div>
        <h1 style="font-family:'Orbitron',sans-serif;font-size:1.65rem;color:#fff;margin-bottom:8px;">
          Unlock ${tierLabel} Dashboard
        </h1>
        <p style="color:#94a3b8;font-size:0.9rem;line-height:1.55;margin-bottom:22px;">
          Enter your Discord User ID and ${tierLabel} License Key (<code style="color:${accent};">KRIMS-${tier === 'premium' ? 'PREM' : 'PRO'}-XXXX</code>). We will DM a 6-digit verification code to open this dashboard.
        </p>

        <div style="display:flex;flex-direction:column;gap:10px;text-align:left;">
          <input id="gate-user-id" type="text" placeholder="Discord User ID (17–20 digits)" style="padding:12px 14px;border-radius:10px;border:1px solid rgba(255,255,255,0.14);background:#070a12;color:#fff;font-size:0.92rem;outline:none;" />
          <input id="gate-license-key" type="text" placeholder="License Key (e.g. KRIMS-${tier === 'premium' ? 'PREM' : 'PRO'}-XXXXXX)" style="padding:12px 14px;border-radius:10px;border:1px solid rgba(255,255,255,0.14);background:#070a12;color:#fff;font-size:0.92rem;outline:none;font-family:'JetBrains Mono',monospace;" />
          <button id="gate-send-btn" type="button" style="padding:12px 16px;border-radius:10px;border:none;cursor:pointer;background:${accent};color:#050811;font-weight:800;font-size:0.94rem;">
            📩 Send 6-Digit DM Verification Code
          </button>
        </div>

        <div id="gate-step-2" style="display:none;margin-top:16px;padding-top:16px;border-top:1px solid rgba(255,255,255,0.08);text-align:left;">
          <input id="gate-dm-code" type="text" maxlength="6" placeholder="Enter 6-digit code from Discord DM" style="width:100%;box-sizing:border-box;padding:12px 14px;border-radius:10px;border:1px solid ${accent}66;background:#070a12;color:#fff;font-size:1rem;letter-spacing:0.2em;text-align:center;font-family:'JetBrains Mono',monospace;margin-bottom:10px;outline:none;" />
          <button id="gate-verify-btn" type="button" style="width:100%;padding:12px 16px;border-radius:10px;border:none;cursor:pointer;background:#10b981;color:#04120c;font-weight:800;font-size:0.94rem;">
            🔓 Verify &amp; Open ${tierLabel} Dashboard
          </button>
        </div>

        <div id="gate-status" style="margin-top:14px;font-size:0.85rem;color:#94a3b8;"></div>

        <div style="margin-top:18px;display:flex;gap:10px;justify-content:center;flex-wrap:wrap;font-size:0.82rem;">
          <a href="https://dash.krims-code.net/rewards" style="color:${accent};text-decoration:none;font-weight:700;">💎 Get a Key in Rewards</a>
          <span style="color:#475569;">•</span>
          <a href="https://www.krims-code.net/${tier}" style="color:#94a3b8;text-decoration:none;">🌐 View Public ${tierLabel} Info</a>
        </div>
      </div>
    `;

    const statusEl = document.getElementById('gate-status');
    const setStatus = (msg, ok) => {
      if (!statusEl) return;
      statusEl.textContent = msg;
      statusEl.style.color = ok === true ? '#34d399' : ok === false ? '#f87171' : '#94a3b8';
    };

    document.getElementById('gate-send-btn')?.addEventListener('click', async () => {
      const userId = document.getElementById('gate-user-id')?.value.trim();
      const licenseToken = document.getElementById('gate-license-key')?.value.trim();
      setStatus('⏳ Sending 6-digit code to your Discord DMs...', null);
      try {
        const res = await fetch('/api/subscribe-dm', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'send_license_code', userId, licenseToken, targetTier: tier }),
        });
        const data = await res.json();
        if (!res.ok || !data.ok) {
          setStatus(data.error || 'Could not send DM verification code.', false);
          return;
        }
        activeChallenge = data.challengeToken;
        document.getElementById('gate-step-2').style.display = 'block';
        setStatus(data.message || '📩 Code sent! Check your Discord DMs.', true);
      } catch (err) {
        setStatus('Network error contacting verification server.', false);
      }
    });

    document.getElementById('gate-verify-btn')?.addEventListener('click', async () => {
      const userId = document.getElementById('gate-user-id')?.value.trim();
      const code = document.getElementById('gate-dm-code')?.value.trim();
      setStatus('⏳ Verifying code...', null);
      try {
        const res = await fetch('/api/subscribe-dm', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'verify_license_code', userId, code, targetTier: tier, challengeToken: activeChallenge }),
        });
        const data = await res.json();
        if (!res.ok || !data.ok) {
          setStatus(data.error || 'Invalid or expired code.', false);
          return;
        }
        localStorage.setItem(storageKey, JSON.stringify({ userId, unlockedAt: Date.now(), tier }));
        mainEl.innerHTML = originalHtml;
      } catch {
        setStatus('Network error verifying code.', false);
      }
    });
  };

  const injectAgentApiPanel = () => {
    const controls = document.getElementById('bot-active-controls');
    if (!controls || document.getElementById('krims-agent-api-card')) return;
    const card = document.createElement('div');
    card.id = 'krims-agent-api-card';
    card.style.cssText = 'margin-top:22px;padding:20px;border-radius:16px;background:rgba(13,18,32,0.92);border:1px solid rgba(0,242,255,0.28);';
    card.innerHTML = `
      <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-bottom:12px;">
        <div>
          <h3 style="margin:0 0 4px;font-size:1.05rem;color:#fff;">🤖 Krims AI Agent API Keys (<code style="color:#00f2ff;">krims_live_...</code>)</h3>
          <p style="margin:0;font-size:0.82rem;color:#94a3b8;">Let AI agents control this server safely via <code>/api/agent</code> with Mod, Admin, or Full scopes.</p>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <select id="agent-key-tier" style="padding:8px 12px;border-radius:8px;background:#070a12;border:1px solid rgba(255,255,255,0.14);color:#fff;font-size:0.84rem;">
            <option value="mod">🛡️ Mod API (Announce + Mod)</option>
            <option value="admin">⚙️ Admin API (Mod + Settings/Channels)</option>
            <option value="full">👑 Full API (All Scopes)</option>
          </select>
          <button id="agent-key-create-btn" type="button" style="padding:8px 14px;border-radius:8px;border:none;cursor:pointer;background:linear-gradient(135deg,#00f2ff,#3b82f6);color:#050811;font-weight:800;font-size:0.84rem;">
            🔑 Generate Key
          </button>
        </div>
      </div>
      <div id="agent-key-output" style="display:none;margin-bottom:12px;padding:10px 12px;border-radius:10px;background:rgba(16,185,129,0.12);border:1px solid rgba(16,185,129,0.35);font-size:0.82rem;color:#6ee7b7;word-break:break-all;"></div>
      <div id="agent-key-list" style="font-size:0.82rem;color:#94a3b8;">Select a server to manage AI Agent keys.</div>
    `;
    controls.appendChild(card);

    const getGuildId = () => localStorage.getItem('krims_last_guild_id') || '';
    const loadKeys = async () => {
      const gid = getGuildId();
      const tok = localStorage.getItem('discord_access_token');
      const listEl = document.getElementById('agent-key-list');
      if (!gid || !tok || !listEl) return;
      try {
        const res = await fetch(`/api/agent?action=list_keys&guild_id=${encodeURIComponent(gid)}`, {
          headers: { Authorization: `Bearer ${tok}` }
        });
        const data = await res.json();
        if (!res.ok || !data.ok) { listEl.textContent = data.error || 'Could not load keys.'; return; }
        if (!data.keys.length) { listEl.textContent = 'No active AI Agent keys yet for this server.'; return; }
        listEl.innerHTML = data.keys.map((k) => `
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px 0;border-top:1px solid rgba(255,255,255,0.06);">
            <span><strong style="color:#fff;">${k.tier.toUpperCase()}</strong> • <code>${k.key_prefix}</code> (${k.label})</span>
            <button data-revoke-id="${k.id}" type="button" style="padding:4px 10px;border-radius:6px;border:1px solid rgba(239,68,68,0.4);background:rgba(239,68,68,0.12);color:#f87171;cursor:pointer;font-size:0.75rem;">Revoke</button>
          </div>
        `).join('');
        listEl.querySelectorAll('[data-revoke-id]').forEach((btn) => {
          btn.addEventListener('click', async () => {
            await fetch('/api/agent', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${tok}` },
              body: JSON.stringify({ action: 'revoke_key', guildId: gid, keyId: Number(btn.getAttribute('data-revoke-id')) })
            });
            loadKeys();
          });
        });
      } catch {}
    };

    document.getElementById('agent-key-create-btn')?.addEventListener('click', async () => {
      const gid = getGuildId();
      const tok = localStorage.getItem('discord_access_token');
      const tier = document.getElementById('agent-key-tier')?.value || 'mod';
      const out = document.getElementById('agent-key-output');
      if (!gid || !tok || !out) return;
      const res = await fetch('/api/agent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${tok}` },
        body: JSON.stringify({ action: 'create_key', guildId: gid, tier })
      });
      const data = await res.json();
      if (res.ok && data.key) {
        out.style.display = 'block';
        out.innerHTML = `✅ <strong>Save this key now (shown once):</strong><br><code>${data.key}</code>`;
        loadKeys();
      }
    });
    loadKeys();
  };

  const applyDashGateway = () => {
    injectDashStrip();
    applyTierKeyGate();
    injectAgentApiPanel();
    const loginScreen = document.getElementById('login-screen');
    const dashScreen = document.getElementById('dashboard-screen');
    if (!loginScreen) return;
    if (dashScreen && dashScreen.style.display !== 'none') return;

    document.title = 'Control Room • dash.krims-code.net';
    loginScreen.innerHTML = `
      <div style="max-width:940px;margin:48px auto;padding:0 18px 64px;text-align:center;">
        <div style="display:inline-block;padding:6px 14px;border-radius:999px;background:rgba(0,242,255,0.1);border:1px solid rgba(0,242,255,0.35);color:#00f2ff;font-family:'JetBrains Mono',monospace;font-size:0.75rem;font-weight:700;letter-spacing:0.06em;margin-bottom:14px;">
          CONTROL ROOM // DASH.KRIMS-CODE.NET
        </div>
        <h1 style="font-family:'Orbitron',sans-serif;font-size:clamp(1.75rem,4vw,2.6rem);color:#fff;margin-bottom:10px;">
          🎛️ Krims Server &amp; Bot Control Room
        </h1>
        <p style="color:#94a3b8;max-width:600px;margin:0 auto 24px;line-height:1.6;font-size:0.96rem;">
          Configure AutoMod, AI Personas, Tickets, Leveling, Server Stat Counters, and Custom Bots from one dedicated workspace.
        </p>

        <div style="display:flex;gap:12px;justify-content:center;flex-wrap:wrap;margin-bottom:34px;">
          <a id="dash-gateway-login-btn" href="https://discord.com/api/oauth2/authorize?client_id=1523794466740371586&redirect_uri=https%3A%2F%2Fdash.krims-code.net&response_type=token&scope=identify%20guilds" style="display:inline-flex;align-items:center;justify-content:center;padding:14px 26px;border-radius:12px;text-decoration:none;cursor:pointer;background:linear-gradient(135deg,#00f2ff,#3b82f6);color:#050811;font-weight:800;font-size:0.96rem;box-shadow:0 10px 28px rgba(0,242,255,0.28);">
            🔐 Login with Discord to Manage Servers
          </a>
          <a href="https://www.krims-code.net" style="display:inline-flex;align-items:center;justify-content:center;padding:14px 22px;border-radius:12px;text-decoration:none;background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.14);color:#e2e8f0;font-weight:700;font-size:0.94rem;">
            🌐 Main Website (krims-code.net) ↗
          </a>
        </div>

        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:14px;text-align:left;">
          <a href="/custombot" style="text-decoration:none;background:rgba(13,18,32,0.88);border:1px solid rgba(0,242,255,0.22);border-radius:16px;padding:18px;color:#f8fafc;">
            <div style="font-weight:800;font-size:1rem;margin-bottom:4px;">🤖 Custom Bot Fleet</div>
            <div style="font-size:0.84rem;color:#94a3b8;">Spawn &amp; configure your own branded Discord bots.</div>
          </a>
          <a href="/server-builder" style="text-decoration:none;background:rgba(13,18,32,0.88);border:1px solid rgba(16,185,129,0.28);border-radius:16px;padding:18px;color:#f8fafc;">
            <div style="font-weight:800;font-size:1rem;margin-bottom:4px;">🏗️ Server Builder</div>
            <div style="font-size:0.84rem;color:#94a3b8;">Deploy channels, roles, and templates in one click.</div>
          </a>
          <a href="/pro" style="text-decoration:none;background:rgba(13,18,32,0.88);border:1px solid rgba(129,140,248,0.3);border-radius:16px;padding:18px;color:#f8fafc;">
            <div style="font-weight:800;font-size:1rem;margin-bottom:4px;">⚡ Krims Pro <span style="color:#34d399;font-size:0.75rem;">(FREE '27)</span></div>
            <div style="font-size:0.84rem;color:#94a3b8;">Up to 5 custom bots, cloud shards &amp; AI personas.</div>
          </a>
          <a href="/premium" style="text-decoration:none;background:rgba(13,18,32,0.88);border:1px solid rgba(245,158,11,0.3);border-radius:16px;padding:18px;color:#f8fafc;">
            <div style="font-weight:800;font-size:1rem;margin-bottom:4px;">👑 Krims Premium <span style="color:#34d399;font-size:0.75rem;">(FREE '27)</span></div>
            <div style="font-size:0.84rem;color:#94a3b8;">0ms priority neural compute &amp; 3.0x XP boost.</div>
          </a>
          <a href="https://status.krims-code.net/" style="text-decoration:none;background:rgba(13,18,32,0.88);border:1px solid rgba(255,255,255,0.12);border-radius:16px;padding:18px;color:#f8fafc;">
            <div style="font-weight:800;font-size:1rem;margin-bottom:4px;">📊 Live System Status</div>
            <div style="font-size:0.84rem;color:#94a3b8;">Real-time uptime, gateway ping &amp; fleet health.</div>
          </a>
          <a href="https://api.krims-code.net/" style="text-decoration:none;background:rgba(13,18,32,0.88);border:1px solid rgba(0,242,255,0.22);border-radius:16px;padding:18px;color:#f8fafc;">
            <div style="font-weight:800;font-size:1rem;margin-bottom:4px;">🔑 Developer API Keys</div>
            <div style="font-size:0.84rem;color:#94a3b8;">Generate Mod, Admin &amp; Full keys for AI agents.</div>
          </a>
          <a href="https://www.krims-code.net/rewards" style="text-decoration:none;background:rgba(13,18,32,0.88);border:1px solid rgba(255,255,255,0.12);border-radius:16px;padding:18px;color:#f8fafc;">
            <div style="font-weight:800;font-size:1rem;margin-bottom:4px;">💎 Krims Rewards</div>
            <div style="font-size:0.84rem;color:#94a3b8;">Earn KR points and unlock perks for free.</div>
          </a>
        </div>
      </div>
    `;

    const gwBtn = document.getElementById('dash-gateway-login-btn');
    if (gwBtn) {
      gwBtn.addEventListener('click', (e) => {
        if (localStorage.getItem('discord_access_token') && typeof window.openDashboard === 'function') {
          e.preventDefault();
          window.openDashboard();
        }
      });
    }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', applyDashGateway, { once: true });
  } else {
    applyDashGateway();
  }
})();
