// Global Cmd/Ctrl + K Command Palette for the Krims Code Ecosystem
(() => {
  if (typeof window === 'undefined' || window.__krimsPaletteInit) return;
  window.__krimsPaletteInit = true;

  const COMMANDS = [
    { group: 'Ecosystem', icon: '🏠', title: 'Main Portal', sub: 'www.krims-code.net', keys: 'home main portal', url: 'https://www.krims-code.net/' },
    { group: 'Ecosystem', icon: '🎛️', title: 'Control Room (Dashboard)', sub: 'dash.krims-code.net', keys: 'dash dashboard control room panel', url: 'https://dash.krims-code.net/' },
    { group: 'Ecosystem', icon: '📡', title: 'System Status & Telemetry', sub: 'status.krims-code.net', keys: 'status uptime ping health telemetry', url: 'https://status.krims-code.net/' },
    { group: 'Ecosystem', icon: '🔑', title: 'Developer API Keys & Docs', sub: 'api.krims-code.net', keys: 'api key developer codex agent skill', url: 'https://api.krims-code.net/' },
    { group: 'Ecosystem', icon: '📄', title: 'Agent SKILL.md Spec', sub: 'www.krims-code.net/skill.md', keys: 'skill md cli codex agent docs', url: 'https://www.krims-code.net/skill.md', external: true },
    { group: 'Features', icon: '⚡', title: 'Krims Pro (Free ’27)', sub: 'www.krims-code.net/pro', keys: 'pro plan', url: 'https://www.krims-code.net/pro' },
    { group: 'Features', icon: '👑', title: 'Krims Premium (Free ’27)', sub: 'www.krims-code.net/premium', keys: 'premium plan', url: 'https://www.krims-code.net/premium' },
    { group: 'Features', icon: '🤖', title: 'Custom Bot Spawner', sub: 'www.krims-code.net/custombot', keys: 'custom bot spawner token', url: 'https://www.krims-code.net/custombot' },
    { group: 'Features', icon: '🎁', title: 'Rewards & Economy', sub: 'www.krims-code.net/rewards', keys: 'rewards vote coins', url: 'https://www.krims-code.net/rewards' },
    { group: 'Features', icon: '🔴', title: 'Skybase YouTube Verifier', sub: 'www.krims-code.net/skybase', keys: 'skybase youtube link', url: 'https://www.krims-code.net/skybase' },
    { group: 'Community', icon: '🧬', title: 'Krylo Bio & Hub', sub: 'www.krims-code.net/krylo', keys: 'krylo founder bio', url: 'https://www.krims-code.net/krylo' },
    { group: 'Community', icon: '📝', title: 'Updates & Changelog', sub: 'www.krims-code.net/updates', keys: 'updates changelog releases', url: 'https://www.krims-code.net/updates' },
    { group: 'Community', icon: '📖', title: 'Krims Wiki & Docs', sub: 'www.krims-code.net/wiki', keys: 'wiki docs commands help', url: 'https://www.krims-code.net/wiki' },
    { group: 'Community', icon: '💬', title: 'Join Krims Discord HQ', sub: 'discord.gg/sYaVJtXgQb', keys: 'discord hq support server', url: 'https://discord.gg/sYaVJtXgQb', external: true },
    {
      group: 'Actions',
      icon: '🔊',
      title: 'Toggle Chill Wave Music',
      sub: 'Play or mute background audio',
      keys: 'music audio sound mute chill wave',
      action: () => {
        const btn = document.getElementById('krims-bgm-toggle') || document.querySelector('[data-bgm-toggle]');
        if (btn) btn.click();
      },
    },
    {
      group: 'Actions',
      icon: '🔄',
      title: 'Refresh Live Telemetry',
      sub: 'Re-ping bot & endpoints now',
      keys: 'refresh reload ping telemetry',
      action: () => {
        const btn = document.getElementById('refresh-btn');
        if (btn) btn.click();
        else window.location.href = 'https://status.krims-code.net/';
      },
    },
    { group: 'Actions', icon: '🧬', title: 'Raw Status JSON API', sub: 'www.krims-code.net/api/status', keys: 'api json raw status', url: 'https://www.krims-code.net/api/status', external: true },
  ];

  const style = document.createElement('style');
  style.textContent = `
    #krims-cmdk-overlay {
      position: fixed; inset: 0; z-index: 999999;
      background: rgba(4, 6, 12, 0.72);
      backdrop-filter: blur(8px);
      display: none; align-items: flex-start; justify-content: center;
      padding: min(14vh, 110px) 16px 24px;
      font-family: Inter, system-ui, -apple-system, sans-serif;
    }
    #krims-cmdk-overlay.open { display: flex; }
    #krims-cmdk-box {
      width: 100%; max-width: 580px;
      background: #0c0f1a;
      border: 1px solid rgba(0, 242, 255, 0.35);
      border-radius: 16px;
      box-shadow: 0 24px 70px rgba(0, 0, 0, 0.7), 0 0 32px rgba(0, 242, 255, 0.12);
      overflow: hidden;
      color: #f8fafc;
    }
    #krims-cmdk-head {
      display: flex; align-items: center; gap: 10px;
      padding: 14px 16px;
      border-bottom: 1px solid rgba(255, 255, 255, 0.08);
    }
    #krims-cmdk-input {
      flex: 1; background: transparent; border: none; outline: none;
      color: #f8fafc; font-size: 15px; font-family: inherit;
    }
    #krims-cmdk-input::placeholder { color: #64748b; }
    .krims-cmdk-kbd {
      font-size: 11px; font-weight: 700; color: #94a3b8;
      background: rgba(255,255,255,0.06); border: 1px solid rgba(255,255,255,0.12);
      border-radius: 6px; padding: 2px 7px;
    }
    #krims-cmdk-list {
      max-height: 360px; overflow-y: auto; padding: 8px;
    }
    .krims-cmdk-item {
      display: flex; align-items: center; justify-content: space-between; gap: 12px;
      padding: 10px 12px; border-radius: 10px; cursor: pointer;
      transition: background 0.12s;
    }
    .krims-cmdk-item.active, .krims-cmdk-item:hover {
      background: rgba(0, 242, 255, 0.12);
    }
    .krims-cmdk-left { display: flex; align-items: center; gap: 11px; min-width: 0; }
    .krims-cmdk-ico { font-size: 17px; flex-shrink: 0; }
    .krims-cmdk-title { font-size: 14px; font-weight: 600; color: #f8fafc; }
    .krims-cmdk-sub { font-size: 12px; color: #64748b; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .krims-cmdk-grp { font-size: 11px; font-weight: 700; color: #00f2ff; text-transform: uppercase; letter-spacing: 0.04em; opacity: 0.85; flex-shrink: 0; }
    #krims-cmdk-foot {
      display: flex; align-items: center; justify-content: space-between;
      padding: 9px 14px; font-size: 11px; color: #64748b;
      border-top: 1px solid rgba(255, 255, 255, 0.08);
      background: rgba(255, 255, 255, 0.02);
    }
    #krims-cmdk-hint {
      position: fixed; bottom: 16px; left: 16px; z-index: 99990;
      display: inline-flex; align-items: center; gap: 6px;
      padding: 7px 11px; border-radius: 999px;
      background: rgba(12, 15, 26, 0.85);
      border: 1px solid rgba(0, 242, 255, 0.28);
      color: #cbd5e1; font-size: 12px; font-weight: 600;
      font-family: Inter, system-ui, sans-serif;
      cursor: pointer; backdrop-filter: blur(8px);
      box-shadow: 0 4px 18px rgba(0,0,0,0.4);
      transition: border-color 0.15s, color 0.15s, transform 0.15s;
    }
    #krims-cmdk-hint:hover { border-color: #00f2ff; color: #fff; transform: translateY(-1px); }
    @media (max-width: 640px) { #krims-cmdk-hint { display: none; } }
  `;
  document.head.appendChild(style);

  const overlay = document.createElement('div');
  overlay.id = 'krims-cmdk-overlay';
  overlay.innerHTML = `
    <div id="krims-cmdk-box" role="dialog" aria-modal="true" aria-label="Krims Command Palette">
      <div id="krims-cmdk-head">
        <span style="color:#00f2ff;font-weight:800;">⌘</span>
        <input id="krims-cmdk-input" type="text" placeholder="Jump to any Krims page, status, or action..." autocomplete="off" />
        <span class="krims-cmdk-kbd">ESC</span>
      </div>
      <div id="krims-cmdk-list"></div>
      <div id="krims-cmdk-foot">
        <span>↑↓ Navigate • ↵ Open</span>
        <span>Krims Code™ Quick Jump</span>
      </div>
    </div>
  `;
  document.body.appendChild(overlay);

  const isMac = /Mac|iPod|iPhone|iPad/i.test(navigator.platform || '');
  const hint = document.createElement('button');
  hint.id = 'krims-cmdk-hint';
  hint.type = 'button';
  hint.innerHTML = `<span>Quick Jump</span><span class="krims-cmdk-kbd">${isMac ? '⌘K' : 'Ctrl+K'}</span>`;
  document.body.appendChild(hint);

  // Unified personalized Krims Ecosystem Footer across all pages & subdomains
  if (!document.getElementById('krims-eco-footer')) {
    const ecoFooter = document.createElement('div');
    ecoFooter.id = 'krims-eco-footer';
    ecoFooter.style.cssText = 'width:100%;margin-top:32px;padding:18px 16px 26px;border-top:1px solid rgba(255,255,255,0.08);background:rgba(6,8,17,0.85);text-align:center;font-family:Inter,system-ui,sans-serif;font-size:13px;color:#64748b;';
    ecoFooter.innerHTML = `
      <div style="display:flex;justify-content:center;gap:16px;flex-wrap:wrap;margin-bottom:8px;">
        <a href="https://www.krims-code.net/" style="color:#cbd5e1;text-decoration:none;font-weight:600;">🌐 Main Portal</a>
        <a href="https://dash.krims-code.net/" style="color:#00f2ff;text-decoration:none;font-weight:600;">🎛️ Dashboard</a>
        <a href="https://status.krims-code.net/" style="color:#cbd5e1;text-decoration:none;font-weight:600;">📡 Status</a>
        <a href="https://api.krims-code.net/" style="color:#cbd5e1;text-decoration:none;font-weight:600;">🔑 API Keys</a>
        <a href="https://www.krims-code.net/krylo" style="color:#cbd5e1;text-decoration:none;font-weight:600;">🧬 Krylo Bio</a>
        <a href="https://www.krims-code.net/updates" style="color:#cbd5e1;text-decoration:none;font-weight:600;">📝 Updates</a>
        <a href="https://www.krims-code.net/skill.md" target="_blank" style="color:#cbd5e1;text-decoration:none;font-weight:600;">📄 SKILL.md</a>
      </div>
      <div style="font-size:12px;color:#475569;">Krims Code AI™ Ecosystem &bull; Built by <a href="https://www.krims-code.net/krylo" style="color:#94a3b8;text-decoration:none;">Krylo</a></div>
    `;
    document.body.appendChild(ecoFooter);
  }

  const input = document.getElementById('krims-cmdk-input');
  const listEl = document.getElementById('krims-cmdk-list');
  let filtered = COMMANDS;
  let activeIdx = 0;

  function runCommand(cmd) {
    closePalette();
    if (cmd.action) {
      cmd.action();
    } else if (cmd.url) {
      if (cmd.external) window.open(cmd.url, '_blank', 'noopener');
      else window.location.href = cmd.url;
    }
  }

  function render() {
    if (!filtered.length) {
      listEl.innerHTML = `<div style="padding:20px;text-align:center;color:#64748b;font-size:13px;">No matching Krims commands found.</div>`;
      return;
    }
    listEl.innerHTML = filtered.map((c, idx) => `
      <div class="krims-cmdk-item ${idx === activeIdx ? 'active' : ''}" data-idx="${idx}">
        <div class="krims-cmdk-left">
          <span class="krims-cmdk-ico">${c.icon}</span>
          <div style="min-width:0;">
            <div class="krims-cmdk-title">${c.title}</div>
            <div class="krims-cmdk-sub">${c.sub}</div>
          </div>
        </div>
        <span class="krims-cmdk-grp">${c.group}</span>
      </div>
    `).join('');

    listEl.querySelectorAll('.krims-cmdk-item').forEach((el) => {
      el.addEventListener('click', () => {
        const i = Number(el.getAttribute('data-idx'));
        if (filtered[i]) runCommand(filtered[i]);
      });
    });
  }

  function openPalette() {
    overlay.classList.add('open');
    input.value = '';
    filtered = COMMANDS;
    activeIdx = 0;
    render();
    setTimeout(() => input.focus(), 10);
  }

  function closePalette() {
    overlay.classList.remove('open');
  }

  window.openKrimsPalette = openPalette;
  hint.addEventListener('click', openPalette);
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) closePalette();
  });

  input.addEventListener('input', () => {
    const q = input.value.trim().toLowerCase();
    filtered = q
      ? COMMANDS.filter((c) => `${c.title} ${c.sub} ${c.group} ${c.keys}`.toLowerCase().includes(q))
      : COMMANDS;
    activeIdx = 0;
    render();
  });

  document.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (overlay.classList.contains('open')) closePalette();
      else openPalette();
      return;
    }
    if (!overlay.classList.contains('open')) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      closePalette();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      activeIdx = filtered.length ? (activeIdx + 1) % filtered.length : 0;
      render();
      listEl.querySelector('.krims-cmdk-item.active')?.scrollIntoView({ block: 'nearest' });
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      activeIdx = filtered.length ? (activeIdx - 1 + filtered.length) % filtered.length : 0;
      render();
      listEl.querySelector('.krims-cmdk-item.active')?.scrollIntoView({ block: 'nearest' });
    } else if (e.key === 'Enter' && filtered[activeIdx]) {
      e.preventDefault();
      runCommand(filtered[activeIdx]);
    }
  });
})();
