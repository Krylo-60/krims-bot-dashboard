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
      { label: '💎 Rewards', href: 'https://dash.krims-code.net/rewards', match: '/rewards' },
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

  const applyDashGateway = () => {
    injectDashStrip();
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
          <button type="button" id="dash-gateway-login-btn" style="padding:14px 26px;border-radius:12px;border:none;cursor:pointer;background:linear-gradient(135deg,#00f2ff,#3b82f6);color:#050811;font-weight:800;font-size:0.96rem;box-shadow:0 10px 28px rgba(0,242,255,0.28);">
            🔐 Login with Discord to Manage Servers
          </button>
          <a href="https://www.krims-code.net" style="padding:14px 22px;border-radius:12px;text-decoration:none;background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.14);color:#e2e8f0;font-weight:700;font-size:0.94rem;">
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
          <a href="/status" style="text-decoration:none;background:rgba(13,18,32,0.88);border:1px solid rgba(255,255,255,0.12);border-radius:16px;padding:18px;color:#f8fafc;">
            <div style="font-weight:800;font-size:1rem;margin-bottom:4px;">📊 Live System Status</div>
            <div style="font-size:0.84rem;color:#94a3b8;">Real-time uptime, gateway ping &amp; fleet health.</div>
          </a>
          <a href="/rewards" style="text-decoration:none;background:rgba(13,18,32,0.88);border:1px solid rgba(255,255,255,0.12);border-radius:16px;padding:18px;color:#f8fafc;">
            <div style="font-weight:800;font-size:1rem;margin-bottom:4px;">💎 Krims Rewards</div>
            <div style="font-size:0.84rem;color:#94a3b8;">Earn KR points and unlock perks for free.</div>
          </a>
        </div>
      </div>
    `;

    const gwBtn = document.getElementById('dash-gateway-login-btn');
    if (gwBtn) {
      gwBtn.addEventListener('click', () => {
        const topLogin = document.getElementById('discord-login-btn');
        if (topLogin) topLogin.click();
        else if (typeof window.openDashboard === 'function') window.openDashboard();
      });
    }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', applyDashGateway, { once: true });
  } else {
    applyDashGateway();
  }
})();
