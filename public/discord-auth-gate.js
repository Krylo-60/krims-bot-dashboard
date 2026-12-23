(function () {
  const CLIENT_ID = '1523794466740371586';
  const PUBLIC_PATHS = new Set([
    '/', '/wiki', '/wiki.html', '/status', '/status.html',
    '/videos', '/videos.html', '/terms', '/privacy', '/pricing',
    '/portfolio', '/krylo', '/maintenance', '/skybase',
    '/skybase-terms', '/skybase-privacy'
  ]);

  if (window.location.hash && window.location.hash.includes('access_token=')) {
    const params = new URLSearchParams(window.location.hash.slice(1));
    const tok = params.get('access_token');
    const st = params.get('state');
    if (tok) {
      localStorage.setItem('discord_access_token', tok);
      if (st && st.startsWith('/') && st !== window.location.pathname + window.location.search) {
        window.location.replace(st);
        return;
      }
      history.replaceState(null, '', window.location.pathname + window.location.search);
    }
  }

  const cleanPath = window.location.pathname.replace(/\/$/, '') || '/';
  if (PUBLIC_PATHS.has(cleanPath)) return;

  function buildAuthUrl() {
    const redirect = window.location.origin;
    const state = window.location.pathname + window.location.search;
    return `https://discord.com/api/oauth2/authorize?client_id=${CLIENT_ID}&redirect_uri=${encodeURIComponent(redirect)}&response_type=token&scope=identify%20guilds&state=${encodeURIComponent(state)}`;
  }

  function showLoginGate(reason) {
    if (document.getElementById('krims-auth-gate')) return;
    if (!document.getElementById('krims-auth-gate-css')) {
      const style = document.createElement('style');
      style.id = 'krims-auth-gate-css';
      style.textContent = `
        @font-face { font-family: 'KrimsDisplayGate'; src: url('/fonts/KrimsDisplay-Bold.ttf') format('truetype'); font-weight: 700; }
        #krims-auth-gate {
          position: fixed; inset: 0; z-index: 99999;
          background: radial-gradient(circle at 50% 20%, rgba(0,242,255,0.12), transparent 55%), rgba(2,6,23,0.94);
          backdrop-filter: blur(20px); -webkit-backdrop-filter: blur(20px);
          display: flex; align-items: center; justify-content: center; padding: 20px;
          font-family: 'Inter', system-ui, -apple-system, sans-serif; color: #f8fafc;
        }
        #krims-auth-gate .k-grid {
          position: absolute; inset: 0; pointer-events: none;
          background-image: linear-gradient(rgba(0,242,255,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(0,242,255,0.04) 1px, transparent 1px);
          background-size: 48px 48px;
        }
        #krims-auth-gate .k-card {
          position: relative; max-width: 440px; width: 100%;
          background: linear-gradient(180deg, rgba(15,23,42,0.92), rgba(7,10,18,0.96));
          border: 1px solid rgba(0,242,255,0.28); border-radius: 22px; padding: 36px 32px;
          text-align: center;
          box-shadow: 0 32px 80px rgba(0,0,0,0.75), 0 0 48px rgba(0,242,255,0.1), inset 0 1px 0 rgba(255,255,255,0.08);
        }
        #krims-auth-gate .k-badge {
          display: inline-flex; align-items: center; gap: 8px; padding: 5px 14px; border-radius: 999px;
          background: rgba(0,242,255,0.1); border: 1px solid rgba(0,242,255,0.3);
          color: #00f2ff; font-size: 11px; font-weight: 800; letter-spacing: 0.12em; text-transform: uppercase;
          margin-bottom: 18px;
        }
        #krims-auth-gate h2 {
          font-family: 'KrimsDisplayGate', 'Inter', sans-serif;
          font-size: 26px; font-weight: 700; letter-spacing: 0.02em; color: #fff; margin-bottom: 10px;
        }
        #krims-auth-gate p {
          font-size: 14px; color: #94a3b8; line-height: 1.6; margin-bottom: 26px;
        }
        #krims-auth-gate .k-btn {
          display: inline-flex; align-items: center; justify-content: center; gap: 10px; width: 100%;
          padding: 13px 20px; border-radius: 12px;
          background: linear-gradient(135deg, #5865F2 0%, #00c6ff 100%);
          color: #fff; font-weight: 700; font-size: 15px; text-decoration: none;
          box-shadow: 0 10px 28px rgba(88,101,242,0.35); transition: transform 0.2s ease, filter 0.2s ease;
          margin-bottom: 14px;
        }
        #krims-auth-gate .k-btn:hover { transform: translateY(-2px); filter: brightness(1.08); }
        #krims-auth-gate .k-wiki {
          display: inline-flex; align-items: center; gap: 6px; padding: 7px 14px; border-radius: 8px;
          background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.08);
          color: #94a3b8; font-size: 13px; font-weight: 600; text-decoration: none; transition: color 0.18s ease, border-color 0.18s ease;
        }
        #krims-auth-gate .k-wiki:hover { color: #f8fafc; border-color: rgba(0,242,255,0.35); }
      `;
      document.head.appendChild(style);
    }
    const gate = document.createElement('div');
    gate.id = 'krims-auth-gate';
    gate.innerHTML = `
      <div class="k-grid"></div>
      <div class="k-card">
        <div class="k-badge">🛡️ Verified Access</div>
        <h2>Discord Login Required</h2>
        <p>${reason || 'Sign in with Discord so Krims can verify which servers you own or manage.'}</p>
        <a class="k-btn" href="${buildAuthUrl()}">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994.021-.041.001-.09-.041-.106a13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.028z"/></svg>
          Sign in with Discord
        </a>
        <a class="k-wiki" href="https://www.krims-code.net/wiki">📖 Back to Public Wiki</a>
      </div>
    `;
    document.body.appendChild(gate);
  }

  async function verifySession() {
    const token = localStorage.getItem('discord_access_token');
    if (!token) {
      showLoginGate();
      return;
    }
    try {
      const meRes = await fetch('https://discord.com/api/users/@me', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!meRes.ok) {
        localStorage.removeItem('discord_access_token');
        showLoginGate('Your Discord session expired. Please sign in again.');
        return;
      }
      const user = await meRes.json();
      const gRes = await fetch('https://discord.com/api/users/@me/guilds', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const rawGuilds = gRes.ok ? await gRes.json() : [];
      const managedGuilds = (Array.isArray(rawGuilds) ? rawGuilds : []).filter((g) => {
        try {
          if (g.owner) return true;
          const perms = BigInt(g.permissions || 0);
          return (perms & 8n) === 8n || (perms & 32n) === 32n;
        } catch {
          return false;
        }
      });
      window.KRIMS_DISCORD_USER = user;
      window.KRIMS_MANAGED_GUILDS = managedGuilds;
      window.dispatchEvent(new CustomEvent('krims:auth-ready', { detail: { user, guilds: managedGuilds } }));
    } catch {
      showLoginGate('Could not verify Discord session. Please sign in again.');
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', verifySession);
  } else {
    verifySession();
  }
})();
