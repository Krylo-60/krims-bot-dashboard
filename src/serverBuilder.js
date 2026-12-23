const TEMPLATES = [
  {
    id: 'minecraft', name: '⛏️ Minecraft SMP', meta: 'Survival • Clans • Server IP',
    roles: [
      { name: '👑 Owner', color: '#f59e0b', hoist: true },
      { name: '🛡️ Staff', color: '#3b82f6', hoist: true },
      { name: '💎 VIP', color: '#00f2ff', hoist: true },
      { name: '☕ Java Player', color: '#10b981' },
      { name: '📱 Bedrock Player', color: '#a855f7' },
      { name: 'Member', color: '#94a3b8' },
    ],
    categories: [
      { name: '📌 START HERE', channels: [{ name: '👋・welcome', type: 'text' }, { name: '📜・rules', type: 'text' }, { name: '📢・announcements', type: 'text' }, { name: '🌐・server-ip', type: 'text' }] },
      { name: '💬 COMMUNITY', channels: [{ name: '💬・general-chat', type: 'text' }, { name: '🤖・bot-commands', type: 'text' }, { name: '📸・smp-screenshots', type: 'text' }, { name: '🤝・clans-and-teams', type: 'text' }] },
      { name: '🔊 VOICE', channels: [{ name: '🎮・SMP Voice 1', type: 'voice' }, { name: '🎮・SMP Voice 2', type: 'voice' }] },
    ],
    rulesText: '1. No griefing, hacking, or x-ray.\n2. Respect all players & staff.\n3. Keep chat clean and follow Discord ToS.',
    welcomeText: 'Welcome to the SMP! Grab the server IP and say hi in general chat!',
  },
  {
    id: 'gaming', name: '🎯 Gaming & Valorant', meta: 'LFG • Clips • Tournaments',
    roles: [
      { name: '👑 Host', color: '#f59e0b', hoist: true },
      { name: '🛡️ Moderator', color: '#ef4444', hoist: true },
      { name: '🎯 Duelist', color: '#00f2ff' },
      { name: '🧠 Controller', color: '#8b5cf6' },
      { name: '⚡ Initiator', color: '#10b981' },
      { name: 'Member', color: '#94a3b8' },
    ],
    categories: [
      { name: '📌 INFO', channels: [{ name: '👋・welcome', type: 'text' }, { name: '📜・rules', type: 'text' }, { name: '🔔・patch-notes', type: 'text' }] },
      { name: '🎮 MATCHMAKING', channels: [{ name: '💬・talk', type: 'text' }, { name: '🎯・lfg-ranked', type: 'text' }, { name: '🎬・clips', type: 'text' }, { name: '🏆・tournaments', type: 'text' }] },
      { name: '🎧 SQUADS', channels: [{ name: '🎧・Ranked Squad 1', type: 'voice' }, { name: '🎪・Custom Lobby', type: 'voice' }] },
    ],
    rulesText: '1. Good comms, no toxicity.\n2. No cheating or stream sniping.\n3. Use LFG for squad invites.',
    welcomeText: 'Welcome to the squad! Drop into LFG Ranked and queue up!',
  },
  {
    id: 'creator', name: '🎥 YouTube & Twitch', meta: 'Videos • Fan Art • Alerts',
    roles: [
      { name: '🎬 Creator', color: '#ef4444', hoist: true },
      { name: '🛡️ Mod Team', color: '#3b82f6', hoist: true },
      { name: '⭐ Subscriber', color: '#f59e0b' },
      { name: '🔔 Video Pings', color: '#00f2ff' },
      { name: 'Member', color: '#94a3b8' },
    ],
    categories: [
      { name: '📺 CHANNEL HUB', channels: [{ name: '👋・welcome', type: 'text' }, { name: '📜・rules', type: 'text' }, { name: '🎬・new-videos', type: 'text' }, { name: '🔴・live-streams', type: 'text' }] },
      { name: '💬 FAN LOUNGE', channels: [{ name: '💬・general', type: 'text' }, { name: '🎨・fan-art', type: 'text' }, { name: '💡・video-ideas', type: 'text' }, { name: '🤖・bot-commands', type: 'text' }] },
      { name: '🎙️ STAGE & VOICE', channels: [{ name: '🎙️・Community Lounge', type: 'voice' }] },
    ],
    rulesText: '1. Be respectful to fans and creators.\n2. No self-promo or spam.\n3. Keep fan art SFW.',
    welcomeText: 'Welcome to the official creator community! Check out new-videos and say hi!',
  },
  {
    id: 'tech', name: '💻 Tech & Coding', meta: 'AI Lab • Code Help • Showcase',
    roles: [
      { name: '👑 Lead Dev', color: '#00f2ff', hoist: true },
      { name: '🛡️ Maintainer', color: '#8b5cf6', hoist: true },
      { name: '⚡ JavaScript / TS', color: '#facc15' },
      { name: '🐍 Python', color: '#10b981' },
      { name: '☕ Java', color: '#f97316' },
      { name: 'Builder', color: '#94a3b8' },
    ],
    categories: [
      { name: '📌 START', channels: [{ name: '👋・welcome', type: 'text' }, { name: '📜・rules', type: 'text' }, { name: '📢・updates', type: 'text' }] },
      { name: '🧑‍💻 DEV WORKSPACE', channels: [{ name: '💬・dev-chat', type: 'text' }, { name: '🧠・ai-lab', type: 'text' }, { name: '❓・code-help', type: 'text' }, { name: '🚀・project-showcase', type: 'text' }] },
      { name: '🔊 PAIR PROGRAMMING', channels: [{ name: '🔊・Coding Room 1', type: 'voice' }, { name: '🔊・Coding Room 2', type: 'voice' }] },
    ],
    rulesText: '1. Share code with context, no malware.\n2. Help beginners respectfully.\n3. Keep showcases in #project-showcase.',
    welcomeText: 'Welcome developer! Share what you are building in #project-showcase.',
  },
  {
    id: 'agency', name: '🏢 Freelance & Agency', meta: 'Clients • Portfolios • Orders',
    roles: [
      { name: '👑 Founder', color: '#00f2ff', hoist: true },
      { name: '💼 Verified Dev', color: '#10b981', hoist: true },
      { name: '🎨 Designer', color: '#ec4899' },
      { name: '💎 Client', color: '#f59e0b' },
      { name: 'Visitor', color: '#94a3b8' },
    ],
    categories: [
      { name: '🏢 STUDIO HUB', channels: [{ name: '👋・welcome', type: 'text' }, { name: '📜・terms-and-rules', type: 'text' }, { name: '💼・services-pricing', type: 'text' }, { name: '🚀・portfolio', type: 'text' }] },
      { name: '💬 LOUNGE', channels: [{ name: '💬・client-chat', type: 'text' }, { name: '💡・project-requests', type: 'text' }] },
      { name: '🎙️ MEETINGS', channels: [{ name: '🎙️・Client Call 1', type: 'voice' }] },
    ],
    rulesText: '1. Keep all deals transparent and use official tickets.\n2. No scamming or chargebacks.\n3. Respect deadlines and NDAs.',
    welcomeText: 'Welcome to our Studio! Browse portfolios and open a ticket to start your order.',
  },
  {
    id: 'study', name: '📚 Study & School Hub', meta: 'Homework • Pomodoro • Notes',
    roles: [
      { name: '🎓 Tutor / Admin', color: '#3b82f6', hoist: true },
      { name: '📖 Honor Student', color: '#10b981' },
      { name: '💻 CS / Tech', color: '#00f2ff' },
      { name: '🔬 Science & Math', color: '#a855f7' },
      { name: 'Student', color: '#94a3b8' },
    ],
    categories: [
      { name: '📌 INFO', channels: [{ name: '👋・welcome', type: 'text' }, { name: '📜・rules', type: 'text' }, { name: '📅・study-tips', type: 'text' }] },
      { name: '📚 STUDY HALLS', channels: [{ name: '💬・study-chat', type: 'text' }, { name: '➗・math-help', type: 'text' }, { name: '💻・coding-homework', type: 'text' }, { name: '📝・notes-sharing', type: 'text' }] },
      { name: '🎧 FOCUS ROOMS', channels: [{ name: '⏱️・Silent Pomodoro', type: 'voice' }, { name: '🎙️・Group Study', type: 'voice' }] },
    ],
    rulesText: '1. Help each other learn—no cheating on live exams.\n2. Stay focused in Pomodoro voice.\n3. Keep channels organized by subject.',
    welcomeText: 'Welcome to the Study Hub! Hop into a focus room or ask for help in #math-help.',
  },
  {
    id: 'store', name: '🛍️ Store & Marketplace', meta: 'Products • Drops • Reviews',
    roles: [
      { name: '👑 Store Owner', color: '#f59e0b', hoist: true },
      { name: '🛡️ Support Staff', color: '#3b82f6', hoist: true },
      { name: '💎 VIP Customer', color: '#00f2ff' },
      { name: '🛒 Customer', color: '#10b981' },
      { name: 'Member', color: '#94a3b8' },
    ],
    categories: [
      { name: '🛍️ STOREFRONT', channels: [{ name: '👋・welcome', type: 'text' }, { name: '📜・tos-and-rules', type: 'text' }, { name: '🔥・new-drops', type: 'text' }, { name: '🏷️・pricing-catalog', type: 'text' }] },
      { name: '💬 COMMUNITY', channels: [{ name: '💬・customer-chat', type: 'text' }, { name: '❓・pre-sale-questions', type: 'text' }] },
    ],
    rulesText: '1. Only purchase through official tickets or store links.\n2. Never share payment credentials in public.\n3. Leave honest reviews after delivery.',
    welcomeText: 'Welcome to the Store! Check #pricing-catalog and open a ticket to order.',
  },
  {
    id: 'anime', name: '🌸 Anime & Chill', meta: 'Episodes • Manga • Art',
    roles: [
      { name: '👑 Admin', color: '#ec4899', hoist: true },
      { name: '🛡️ Mod', color: '#8b5cf6', hoist: true },
      { name: '🌸 Otaku', color: '#f472b6' },
      { name: '📖 Manga Reader', color: '#00f2ff' },
      { name: 'Member', color: '#94a3b8' },
    ],
    categories: [
      { name: '🌸 WELCOME', channels: [{ name: '👋・welcome', type: 'text' }, { name: '📜・rules', type: 'text' }, { name: '📢・anime-news', type: 'text' }] },
      { name: '💬 HANGOUT', channels: [{ name: '💬・general-chill', type: 'text' }, { name: '📺・anime-discussion', type: 'text' }, { name: '📖・manga-spoilers', type: 'text' }, { name: '🎨・fan-art', type: 'text' }] },
      { name: '🎧 WATCH PARTY', channels: [{ name: '🍿・Watch Party VC', type: 'voice' }] },
    ],
    rulesText: '1. Mark all manga/episode spoilers!\n2. Keep chat friendly and respectful.\n3. Keep art and memes SFW.',
    welcomeText: 'Welcome! Grab your roles and join the anime discussion.',
  },
  {
    id: 'esports', name: '🏆 Esports & Clans', meta: 'Tryouts • Scrims • Roster',
    roles: [
      { name: '👑 Clan Founder', color: '#f59e0b', hoist: true },
      { name: '🎯 Team Captain', color: '#ef4444', hoist: true },
      { name: '⚡ Pro Roster', color: '#00f2ff' },
      { name: '🛡️ Academy', color: '#3b82f6' },
      { name: 'Supporter', color: '#94a3b8' },
    ],
    categories: [
      { name: '🏆 HQ', channels: [{ name: '👋・welcome', type: 'text' }, { name: '📜・rules', type: 'text' }, { name: '📢・match-results', type: 'text' }, { name: '📝・tryouts', type: 'text' }] },
      { name: '⚔️ COMPETITIVE', channels: [{ name: '💬・clan-chat', type: 'text' }, { name: '⚔️・scrims', type: 'text' }, { name: '🎬・highlights', type: 'text' }] },
      { name: '🎧 COMMS', channels: [{ name: '🎧・Main Roster VC', type: 'voice' }, { name: '🎧・Scrim Room', type: 'voice' }] },
    ],
    rulesText: '1. Represent the clan with respect.\n2. Zero cheating or toxicity.\n3. Show up on time for scheduled scrims.',
    welcomeText: 'Welcome to the Clan! Check #tryouts to apply for the competitive roster.',
  },
  {
    id: 'bot_hq', name: '🤖 AI & Bot Support HQ', meta: 'Changelog • Bugs • Custom Bots',
    roles: [
      { name: '👑 Developer', color: '#00f2ff', hoist: true },
      { name: '🛡️ Support Team', color: '#8b5cf6', hoist: true },
      { name: '⭐ Supporter', color: '#f59e0b' },
      { name: '🤖 Bot User', color: '#10b981' },
      { name: 'Member', color: '#94a3b8' },
    ],
    categories: [
      { name: '📌 INFORMATION', channels: [{ name: '👋・welcome', type: 'text' }, { name: '📜・rules', type: 'text' }, { name: '🚀・bot-updates', type: 'text' }, { name: '❓・faq', type: 'text' }] },
      { name: '🤖 BOT HUB', channels: [{ name: '💬・general', type: 'text' }, { name: '🤖・bot-commands', type: 'text' }, { name: '🧠・ai-lab', type: 'text' }, { name: '💡・suggestions', type: 'text' }, { name: '🐛・bug-reports', type: 'text' }] },
      { name: '🔊 VOICE', channels: [{ name: '🎙️・Support Lounge', type: 'voice' }] },
    ],
    rulesText: '1. Use #bot-commands for testing.\n2. Report bugs clearly with screenshots.\n3. Never share private bot tokens.',
    welcomeText: 'Welcome to the Bot Support HQ! Check #faq or open a ticket if you need help.',
  },
];

const SMALL_CAPS = { a:'ᴀ',b:'ʙ',c:'ᴄ',d:'ᴅ',e:'ᴇ',f:'ғ',g:'ɢ',h:'ʜ',i:'ɪ',j:'ᴊ',k:'ᴋ',l:'ʟ',m:'ᴍ',n:'ɴ',o:'ᴏ',p:'ᴘ',q:'ǫ',r:'ʀ',s:'s',t:'ᴛ',u:'ᴜ',v:'ᴠ',w:'ᴡ',x:'x',y:'ʏ',z:'ᴢ' };
function formatName(str, style) {
  if (style === 'plain') return str;
  const mapRange = (s, u, l, d) => [...s].map(c => {
    const k = c.codePointAt(0);
    if (k >= 65 && k <= 90) return String.fromCodePoint(u + k - 65);
    if (k >= 97 && k <= 122) return String.fromCodePoint(l + k - 97);
    if (d && k >= 48 && k <= 57) return String.fromCodePoint(d + k - 48);
    return c;
  }).join('');
  if (style === 'boldsans') return mapRange(str, 0x1D5D4, 0x1D5EE, 0x1D7EC);
  if (style === 'mono') return mapRange(str, 0x1D670, 0x1D68A, 0x1D7F6);
  if (style === 'signature') return [...str].map(c => {
    const k = c.codePointAt(0);
    if (k >= 65 && k <= 90) return String.fromCodePoint(0x1D5D4 + k - 65);
    if (k >= 97 && k <= 122) return SMALL_CAPS[c] || c;
    if (k >= 48 && k <= 57) return String.fromCodePoint(0x1D7EC + k - 48);
    return c;
  }).join('');
  return str;
}

export function initDashboardServerBuilder(getSelectedGuildId) {
  const tplGrid = document.getElementById('dash-sb-templates');
  const fontSel = document.getElementById('dash-sb-font');
  const sepSel = document.getElementById('dash-sb-sep');
  if (!tplGrid || !fontSel || !sepSel) return;

  let activeTpl = JSON.parse(JSON.stringify(TEMPLATES[0]));

  function renderTemplates() {
    tplGrid.innerHTML = '';
    TEMPLATES.forEach(t => {
      const btn = document.createElement('button');
      btn.type = 'button';
      const active = t.id === activeTpl.id;
      btn.style.cssText = `background:${active ? 'rgba(0,242,255,0.1)' : 'rgba(15,23,42,0.82)'}; border:1px solid ${active ? '#00f2ff' : 'rgba(255,255,255,0.09)'}; border-radius:12px; padding:0.85rem; text-align:left; cursor:pointer; color:#fff;`;
      btn.innerHTML = `<div style="font-weight:800; font-size:0.92rem; margin-bottom:2px;">${t.name}</div><div style="font-size:0.74rem; color:#94a3b8;">${t.meta}</div>`;
      btn.onclick = () => { activeTpl = JSON.parse(JSON.stringify(t)); renderTemplates(); renderBlueprint(); };
      tplGrid.appendChild(btn);
    });
  }

  function getBlueprint() {
    const style = fontSel.value;
    const sep = sepSel.value;
    const cats = JSON.parse(JSON.stringify(activeTpl.categories));
    if (document.getElementById('dash-sb-tickets')?.checked) cats.push({ name: '🎫 SUPPORT', channels: [{ name: '🎫・open-ticket', type: 'text' }, { name: '🛡️・support-chat', type: 'text' }] });
    if (document.getElementById('dash-sb-games')?.checked) cats.push({ name: '🎮 ARCADE', channels: [{ name: '🔢・counting', type: 'text' }, { name: '⭐・starboard', type: 'text' }, { name: '🎮・mini-games', type: 'text' }] });
    if (document.getElementById('dash-sb-partners')?.checked) cats.push({ name: '🤝 PARTNERS', channels: [{ name: '🤝・partnerships', type: 'text' }, { name: '⭐・vouches', type: 'text' }] });
    if (document.getElementById('dash-sb-staff')?.checked) cats.push({ name: '🔒 STAFF ONLY', channels: [{ name: '💬・staff-chat', type: 'text' }, { name: '🚨・mod-logs', type: 'text' }] });

    return {
      roles: activeTpl.roles,
      categories: cats.map(cat => ({
        name: cat.name,
        channels: cat.channels.map(ch => {
          const raw = ch.name.replace(/・/g, sep);
          const titled = ch.type === 'text' ? raw.replace(/(^[a-z]|・[a-z]|│[a-z]|-[a-z])/g, m => m.toUpperCase()) : raw;
          return { ...ch, name: formatName(titled, style) };
        }),
      })),
      rulesText: activeTpl.rulesText,
      welcomeText: activeTpl.welcomeText,
    };
  }

  function renderBlueprint() {
    const bp = getBlueprint();
    const totalCh = bp.categories.reduce((a, c) => a + c.channels.length, 0);
    const sumEl = document.getElementById('dash-sb-summary');
    if (sumEl) sumEl.textContent = `${bp.categories.length} Categories • ${totalCh} Channels • ${bp.roles.length} Roles`;

    const rolesEl = document.getElementById('dash-sb-roles');
    rolesEl.innerHTML = '';
    bp.roles.forEach((r, i) => {
      const chip = document.createElement('span');
      chip.style.cssText = 'display:inline-flex; align-items:center; gap:6px; padding:4px 10px; border-radius:999px; background:rgba(255,255,255,0.06); border:1px solid rgba(255,255,255,0.12); font-size:0.78rem;';
      chip.innerHTML = `<span style="width:8px; height:8px; border-radius:50%; background:${r.color};"></span>${r.name}`;
      const x = document.createElement('button');
      x.type = 'button'; x.textContent = '×';
      x.style.cssText = 'background:none; border:none; color:#f87171; cursor:pointer; font-weight:800;';
      x.onclick = () => { activeTpl.roles.splice(i, 1); renderBlueprint(); };
      chip.appendChild(x);
      rolesEl.appendChild(chip);
    });

    const catsEl = document.getElementById('dash-sb-cats');
    catsEl.innerHTML = '';
    bp.categories.forEach((cat, ci) => {
      const box = document.createElement('div');
      box.style.cssText = 'background:rgba(2,6,23,0.55); border:1px solid rgba(255,255,255,0.07); border-radius:10px; padding:0.75rem; margin-bottom:0.65rem;';
      box.innerHTML = `<div style="font-size:0.74rem; font-weight:800; color:#00f2ff; margin-bottom:0.45rem;">${cat.name}</div>`;
      cat.channels.forEach((ch, chi) => {
        const row = document.createElement('div');
        row.style.cssText = 'display:flex; justify-content:space-between; align-items:center; padding:4px 8px; border-radius:6px; background:rgba(255,255,255,0.03); margin-bottom:3px; font-size:0.84rem;';
        row.innerHTML = `<span>${ch.name}</span><span style="color:#64748b; font-size:0.72rem;">${ch.type}</span>`;
        if (ci < activeTpl.categories.length) {
          const x = document.createElement('button');
          x.type = 'button'; x.textContent = '×';
          x.style.cssText = 'background:none; border:none; color:#f87171; cursor:pointer; font-weight:800; margin-left:6px;';
          x.onclick = () => { activeTpl.categories[ci].channels.splice(chi, 1); renderBlueprint(); };
          row.querySelector('span:last-child').appendChild(x);
        }
        box.appendChild(row);
      });
      catsEl.appendChild(box);
    });
  }

  document.getElementById('dash-sb-add-role')?.addEventListener('click', () => {
    const inp = document.getElementById('dash-sb-new-role');
    const name = inp?.value.trim();
    if (!name) return;
    activeTpl.roles.push({ name, color: '#00f2ff' });
    inp.value = '';
    renderBlueprint();
  });

  document.getElementById('dash-sb-add-ch')?.addEventListener('click', () => {
    const inp = document.getElementById('dash-sb-new-ch');
    const type = document.getElementById('dash-sb-new-ch-type')?.value || 'text';
    const name = inp?.value.trim();
    if (!name) return;
    if (!activeTpl.categories.length) activeTpl.categories.push({ name: '📌 GENERAL', channels: [] });
    activeTpl.categories[0].channels.push({ name, type });
    inp.value = '';
    renderBlueprint();
  });

  [fontSel, sepSel, ...['dash-sb-tickets', 'dash-sb-games', 'dash-sb-partners', 'dash-sb-staff'].map(id => document.getElementById(id))].forEach(el => {
    el?.addEventListener('change', renderBlueprint);
  });

  document.getElementById('dash-sb-copy-btn')?.addEventListener('click', async () => {
    await navigator.clipboard?.writeText(JSON.stringify(getBlueprint(), null, 2));
    const st = document.getElementById('dash-sb-status');
    if (st) { st.style.display = 'block'; st.style.background = 'rgba(16,185,129,0.15)'; st.style.color = '#6ee7b7'; st.textContent = '📋 Blueprint JSON copied!'; }
  });

  document.getElementById('dash-sb-build-btn')?.addEventListener('click', async () => {
    const manualId = document.getElementById('dash-sb-guild')?.value.trim();
    const guildId = manualId || (typeof getSelectedGuildId === 'function' ? getSelectedGuildId() : '');
    const st = document.getElementById('dash-sb-status');
    if (!guildId || guildId === '111111') {
      if (st) { st.style.display = 'block'; st.style.background = 'rgba(239,68,68,0.15)'; st.style.color = '#fca5a5'; st.textContent = '❌ Select a real Discord server or paste its Server ID above.'; }
      return;
    }
    const parseJsonSafe = async (resp) => {
      const txt = await resp.text();
      try {
        return JSON.parse(txt);
      } catch {
        throw new Error(`Server returned ${resp.status} (${txt.slice(0, 120).replace(/<[^>]+>/g, '').trim() || 'non-JSON response'})`);
      }
    };

    const bp = getBlueprint();
    const totalCh = bp.categories.reduce((a, c) => a + c.channels.length, 0);
    const estSec = Math.max(12, Math.round((bp.roles.length + bp.categories.length + totalCh) * 1.1));
    const startedAt = Date.now();
    let liveStatus = `Starting build (~${estSec}s est.)...`;
    const renderWait = () => {
      if (!st) return;
      const elapsed = Math.floor((Date.now() - startedAt) / 1000);
      st.style.display = 'block';
      st.style.background = 'rgba(0,242,255,0.12)';
      st.style.color = '#00f2ff';
      st.textContent = `⏳ ${liveStatus} (${elapsed}s elapsed — Discord API rate-limits creation to prevent spam)`;
    };
    renderWait();
    const timer = setInterval(renderWait, 1000);
    try {
      const res = await fetch('https://shards.krims-code.net/api/guild/build-template', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ guildId, ...bp }),
      });
      let data = await parseJsonSafe(res);
      if (!res.ok) throw new Error(data.error || 'Build failed');

      if (data.jobId && data.status === 'running') {
        for (let attempt = 0; attempt < 150; attempt++) {
          await new Promise((r) => setTimeout(r, 1200));
          const pollRes = await fetch(`https://shards.krims-code.net/api/guild/build-template/status?jobId=${encodeURIComponent(data.jobId)}`);
          data = await parseJsonSafe(pollRes);
          if (!pollRes.ok) throw new Error(data.error || 'Build status check failed');
          liveStatus = `Building "${data.guildName}": ${data.createdRoles}/${data.totalRoles} roles, ${data.createdChannels}/${data.totalChannels} channels (${data.currentStep})`;
          renderWait();
          if (data.status === 'done' || data.status === 'error') break;
        }
      }

      clearInterval(timer);
      if (data.status === 'error') throw new Error(data.errors?.[0] || 'Build failed');
      if (st) {
        st.style.background = data.errors?.length ? 'rgba(245,158,11,0.16)' : 'rgba(16,185,129,0.15)';
        st.style.color = data.errors?.length ? '#fcd34d' : '#6ee7b7';
        st.textContent = `✅ Built inside "${data.guildName}"! Created ${data.createdRoles} roles & ${data.createdChannels} channels.` + (data.errors?.length ? ` (${data.errors[0]})` : '');
      }
    } catch (e) {
      clearInterval(timer);
      if (st) { st.style.background = 'rgba(239,68,68,0.15)'; st.style.color = '#fca5a5'; st.textContent = `❌ ${e.message}`; }
    }
  });

  // Auto-import blueprint from ?bp=<base64url> (generated by /export-template)
  try {
    const bpParam = new URLSearchParams(window.location.search).get('bp');
    if (bpParam) {
      const b64 = bpParam.replace(/-/g, '+').replace(/_/g, '/');
      const bin = atob(b64);
      const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
      const parsed = JSON.parse(new TextDecoder().decode(bytes));
      if (parsed && Array.isArray(parsed.categories)) {
        if (parsed.serverName) {
          state.serverName = parsed.serverName;
          const nameInput = document.getElementById('dash-sb-name');
          if (nameInput) nameInput.value = parsed.serverName;
        }
        if (Array.isArray(parsed.roles)) state.roles = parsed.roles;
        state.categories = parsed.categories;
        const st = document.getElementById('dash-sb-status');
        if (st) {
          st.style.display = 'block';
          st.style.background = 'rgba(0,242,255,0.12)';
          st.style.color = '#00f2ff';
          st.textContent = `📦 Imported "${parsed.serverName || 'Server'}" blueprint (${state.categories.length} categories, ${state.roles.length} roles)!`;
        }
      }
    }
  } catch (_) {}

  renderTemplates();
  renderBlueprint();
}
