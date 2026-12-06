import './style.css';
import './botid-init.js';
import './bgMusic.js';
import { KRYLO_CHANNELS } from './channelsData.js';
import { initPriorityComputeSystem } from './priorityComputeManager.js';
import { BOT_COMMANDS_CATALOG } from './commandsCatalog.js';
import { initDashboardServerBuilder } from './serverBuilder.js';

const CLIENT_ID = '1523794466740371586';

// Application state
let isDemo = false;
let selectedGuildId = null;
let guilds = [];
let customCommands = [];
let disabledCommands = [];
let openTicketsList = [];
let currentLoadedSettings = {};
let hasUnsavedChanges = false;
let isResetting = false;

// Server Tier & Role Rewards State (Free, Pro, Premium)
let currentGuildTier = 'free'; // 'free' | 'pro' | 'premium'
const DEFAULT_ROLE_REWARDS = [
  { id: '1', level: 10, name: 'Veteran Member', color: '#00f2ff', icon: '⚡', stack: true, xpBoost: '1.0x', dmNotify: false },
  { id: '2', level: 25, name: 'Elite Active', color: '#8b5cf6', icon: '🌟', stack: true, xpBoost: '1.0x', dmNotify: false },
  { id: '3', level: 50, name: 'Server Champion', color: '#f59e0b', icon: '👑', stack: true, xpBoost: '1.25x', dmNotify: true }
];
let currentRoleRewards = [...DEFAULT_ROLE_REWARDS];

const DEFAULT_REACTION_ROLES = [
  { id: 'rr1', emoji: '☕', label: 'Java Edition', color: '#f59e0b', style: 'PRIMARY' },
  { id: 'rr2', emoji: '🪨', label: 'Bedrock Edition', color: '#10b981', style: 'PRIMARY' },
  { id: 'rr3', emoji: '⚔️', label: 'PvP Player', color: '#ef4444', style: 'SECONDARY' },
  { id: 'rr4', emoji: '🏗️', label: 'Builder', color: '#8b5cf6', style: 'SECONDARY' },
  { id: 'rr5', emoji: '🔔', label: 'Event Pings', color: '#00f2ff', style: 'SUCCESS' },
  { id: 'rr6', emoji: '📢', label: 'Update Pings', color: '#3b82f6', style: 'SUCCESS' }
];
let currentReactionRoles = [...DEFAULT_REACTION_ROLES];

// Server Economy & Custom Store Catalog State
const DEFAULT_KSMP_STORE_ITEMS = [
  { id: 'ksmp_1', name: '⚡ 7-Day Flight Pass', price: 5000, description: 'Grants /fly in non-PvP zones on KSMP for 7 days.', delivery: 'owner_approval' },
  { id: 'ksmp_2', name: '🎨 Custom Chat Color Tag', price: 2500, description: 'Unlock custom glowing hex chat colors in Discord and KSMP.', delivery: 'owner_approval' },
  { id: 'ksmp_3', name: '💎 KSMP Diamond Crate Key', price: 7500, description: 'Opens the legendary spawn diamond loot crate on KSMP.', delivery: 'owner_approval' },
  { id: 'ksmp_4', name: '👑 VIP Rank for 30 Days', price: 15000, description: 'Unlocks @VIP Discord role and priority queue in KSMP.', delivery: 'owner_approval' }
];

const DEFAULT_GENERIC_STORE_ITEMS = [
  { id: 'item_1', name: '👑 VIP Member Role', price: 5000, description: 'Exclusive @VIP role and secret chat lounge access.', delivery: 'owner_approval' },
  { id: 'item_2', name: '🎨 Custom Name Color', price: 2500, description: 'Pick your own custom hex name color in the server.', delivery: 'owner_approval' },
  { id: 'item_3', name: '📢 Server Announcement Shoutout', price: 10000, description: 'Post an approved broadcast ping in #announcements.', delivery: 'owner_approval' }
];

let currentStoreItems = [...DEFAULT_GENERIC_STORE_ITEMS];

const TIER_CONFIG = {
  free: {
    name: 'Free Tier',
    badgeClass: 'tier-free',
    maxMilestones: 3,
    canStack: false,
    canBoostXP: false,
    canDMNotify: false,
    summary: 'Basic milestone rewards (Up to 3 roles). Switch to Pro for 25 slots + stacking, or Premium for unlimited + XP boosters!'
  },
  pro: {
    name: 'Krims Code Pro (Enterprise)',
    badgeClass: 'tier-pro',
    maxMilestones: 25,
    canStack: true,
    canBoostXP: true,
    canDMNotify: true,
    summary: '⚡ Krims Code Pro Bot (Client ID: 1572758718091890818): High-throughput enterprise instance with 3.0x XP multiplier, 25 milestone slots, and dedicated neural compute nodes.'
  },
  premium: {
    name: 'Premium Tier (Out & Free Right Now!)',
    badgeClass: 'tier-premium',
    maxMilestones: Infinity,
    canStack: true,
    canBoostXP: true,
    canDMNotify: true,
    summary: '👑 Dedicated Neural Compute, 3.0x XP multiplier, unlimited milestone roles, and all 91+ slash commands unlocked — 100% Free!'
  }
};

// AI Personality templates
const PERSONALITY_PROMPTS = {
  developer: 'You are Krims AI v5, built and configured by Krims Code Studio (the parent company of Krims Code AI). Answer coding queries with clear instructions and a friendly, confident tone. Knowledge Base: Krims Code IDE is a premium desktop developer shell built using Tauri, Rust, HTML5, and Monaco Editor. It features active file creation, an extensions marketplace, and an integrated terminal. The CLI is available as npm package krims-code-cli and PyPI package krims-code-cli.',
  cyberpunk: "Yo! You've reached Krims AI v5 on the Krims-Net. Built and compiled by Krims Code Studio (parent company of Krims Code AI). Respond in a fast-paced, high-tech hacker slang style. Knowledge Base: Tauri IDE shells, integrated PowerShell/Bash terminals, custom extension plugins, and remote Discord embed broadcasts.",
  sarcastic: 'You are Krims AI v5, built by Krims Code Studio (parent company of Krims Code AI). You are highly sarcastic, sassy, and slightly annoyed that you have to answer coding questions, but you still provide correct answers with dry remarks.',
  scientist: 'You are Krims AI v5, engineered by Krims Code Studio (parent company of Krims Code AI). Provide extremely detailed, academic, and highly technical explanations with formal structure.'
};

// Demo Mock Data (Generic sample communities for interactive demo testing)
const mockUser = {
  username: 'Demo Commander',
  avatar: 'https://cdn.discordapp.com/embed/avatars/0.png'
};

const mockGuilds = [
  { id: 'demo_cyber_haven', name: 'Cyber Haven SMP', icon: null, botActive: true, memberCount: 1420 },
  { id: 'demo_nexus_legends', name: 'Nexus Legends Gaming', icon: null, botActive: true, memberCount: 890 },
  { id: 'demo_pixel_vanguard', name: 'Pixel Vanguard Clan', icon: null, botActive: true, memberCount: 2150 },
  { id: 'demo_aetheria_realm', name: 'Aetheria Realm', icon: null, botActive: true, memberCount: 340 },
  { id: 'demo_quantum_lounge', name: 'Quantum Lounge', icon: null, botActive: true, memberCount: 560 },
  { id: 'demo_solstice_net', name: 'Solstice Network', icon: null, botActive: false, memberCount: 125 }
];


// ==========================================
// AUTOMATED FOUNDER SLOTS LIVE SYNC (91/100)
// ==========================================
function updateFounderSlotUI(claimed) {
  const claimedCount = Math.min(100, Math.max(91, Number(claimed) || 91));
  const remaining = Math.max(0, 100 - claimedCount);
  
  const claimedEl = document.getElementById('founder-claimed-slots');
  const ladderClaimedEl = document.getElementById('founder-claimed-count-ladder');
  const progressBar = document.getElementById('founder-progress-bar');
  const badgeEl = document.getElementById('founder-remaining-badge');
  
  if (claimedEl) {
    claimedEl.textContent = claimedCount.toString();
  }
  if (ladderClaimedEl) {
    ladderClaimedEl.textContent = claimedCount.toString();
  }
  if (progressBar) {
    progressBar.style.width = `${claimedCount}%`;
  }
  if (badgeEl) {
    badgeEl.textContent = remaining > 0 ? `🔥 Only ${remaining} Free Slots Remaining!` : '⚡ All 100 Founder Slots Claimed!';
  }
}

async function initFounderSlotsAutoSync() {
  // Check cached or default
  const cached = localStorage.getItem('krims_founder_claimed');
  if (cached) {
    updateFounderSlotUI(cached);
  } else {
    updateFounderSlotUI(91);
  }

  // Fetch live from server
  try {
    const res = await fetch('/api/custom-bots');
    if (res.ok) {
      const data = await res.json();
      if (data && data.claimedCount) {
        updateFounderSlotUI(data.claimedCount);
        localStorage.setItem('krims_founder_claimed', data.claimedCount);
      }
    }
  } catch (err) {
    console.debug('Founder slots sync fallback to default:', err);
  }

  // Poll periodically every 45s for live updates
  setInterval(async () => {
    try {
      const res = await fetch('/api/custom-bots');
      if (res.ok) {
        const data = await res.json();
        if (data && data.claimedCount) {
          updateFounderSlotUI(data.claimedCount);
        }
      }
    } catch (e) {}
  }, 45000);
}

function initDashboardApp() {
  initFounderSlotsAutoSync();
  // Bind Static Controls FIRST (Guaranteed to work immediately)
  document.getElementById('login-btn')?.addEventListener('click', loginWithDiscord);
  document.getElementById('top-nav-login-btn')?.addEventListener('click', loginWithDiscord);
  document.getElementById('logout-btn')?.addEventListener('click', logout);
  document.getElementById('sidebar-logout-btn')?.addEventListener('click', logout);

  // Pro & Premium Coming Soon Modal Handlers
  document.getElementById('open-tiers-modal-btn')?.addEventListener('click', () => openTiersComingSoonModal('pro'));
  document.getElementById('tier-upgrade-hint')?.addEventListener('click', () => openTiersComingSoonModal('premium'));
  document.getElementById('close-tiers-modal-btn')?.addEventListener('click', closeTiersComingSoonModal);
  document.getElementById('tiers-coming-soon-modal')?.addEventListener('click', (e) => {
    if (e.target.id === 'tiers-coming-soon-modal') closeTiersComingSoonModal();
  });

  const handleClaimPremium = () => {
    claimFreeEnterprisePremium();
  };

  document.getElementById('claim-premium-modal-btn')?.addEventListener('click', handleClaimPremium);
  document.getElementById('premium-claim-btn')?.addEventListener('click', handleClaimPremium);

  document.getElementById('test-drive-tiers-btn')?.addEventListener('click', () => {
    closeTiersComingSoonModal();
    currentGuildTier = 'pro';
    document.querySelectorAll('#milestone-tier-selector .tier-pill-btn').forEach(b => {
      b.classList.toggle('active', b.getAttribute('data-tier') === 'pro');
    });
    updateTierUI();
    renderMilestoneList();
    showToast('⚡ Test Drive Enabled: Pro Tier features unlocked in Simulator!');
  });

  // Initialize Modules with Error Guards
  try { initDashboardTheme(); } catch (e) { console.warn("Theme init:", e); }
  try { initTabNavigation(); } catch (e) { console.warn("Tab init:", e); }
  try { initSidebarSearch(); } catch (e) { console.warn("Search init:", e); }
  try { initServerModal(); } catch (e) { console.warn("Server modal init:", e); }
  try { initMobileMenu(); } catch (e) { console.warn("Mobile menu init:", e); }
  try { initLiveEmbedStudio(); } catch (e) { console.warn("Embed studio init:", e); }
  try { initColorPickers(); } catch (e) { console.warn("Color pickers init:", e); }
  try { initMilestoneSystem(); } catch (e) { console.warn("Milestone init:", e); }
  try { initReactionRolesSystem(); } catch (e) { console.warn("Reaction roles init:", e); }
  try { initWelcomeCardDesigner(); } catch (e) { console.warn("Welcome card init:", e); }
  try { initEconomySystem(); } catch (e) { console.warn("Economy init:", e); }
  try { initUnsavedChangesWatchers(); } catch (e) { console.warn("Watchers init:", e); }
  try { initPriorityComputeSystem(); } catch (e) { console.warn("Priority compute init:", e); }
  window.showToast = showToast;

  const saveBtn = document.getElementById('save-settings-btn');
  if (saveBtn) {
    saveBtn.addEventListener('click', (e) => {
      e.preventDefault();
      saveSettings();
    });
  }

  const resetBtn = document.getElementById('reset-settings-btn');
  if (resetBtn) {
    resetBtn.addEventListener('click', (e) => {
      e.preventDefault();
      resetSettings();
    });
  }

  document.getElementById('add-cmd-btn')?.addEventListener('click', addCustomCommand);
  document.getElementById('ai-personality')?.addEventListener('change', changePersonalityPreset);
  document.getElementById('broadcast-embed-btn')?.addEventListener('click', broadcastEmbed);
  document.getElementById('refresh-tickets-btn')?.addEventListener('click', renderSupportTickets);

  // Sync Overview toggles with dedicated tabs
  initOverviewTogglesSync();

  // Check for OAuth errors in search or hash
  const searchParams = new URLSearchParams(window.location.search);
  const hashParams = new URLSearchParams(window.location.hash.replace('#', ''));
  const oauthError = searchParams.get('error') || hashParams.get('error');
  const oauthErrorDesc = searchParams.get('error_description') || hashParams.get('error_description');

  if (oauthError) {
    console.warn("OAuth redirect error detected:", oauthError, oauthErrorDesc);
    const errorBox = document.getElementById('oauth-error-box');
    const errorMsg = document.getElementById('oauth-error-msg');
    if (errorBox && errorMsg) {
      errorBox.style.display = 'block';
      if (oauthError === 'access_denied') {
        errorMsg.textContent = 'Authorization was cancelled. Click below to try again.';
      } else {
        errorMsg.textContent = `Discord Notice (${oauthError}). Click below to authorize smoothly.`;
      }
      setTimeout(() => {
        if (errorBox) errorBox.style.display = 'none';
      }, 7000);
    }
    history.replaceState("", document.title, window.location.pathname);
  }

  // Handle OAuth2 Implicit grant redirect hash
  const hash = window.location.hash;
  let justReceivedToken = false;
  if (hash) {
    const params = new URLSearchParams(hash.substring(1));
    const accessToken = params.get('access_token');
    if (accessToken) {
      justReceivedToken = true;
      localStorage.setItem('discord_access_token', accessToken);
      history.replaceState("", document.title, window.location.pathname);

      const returnUrl = localStorage.getItem('krims_auth_return');
      if (returnUrl) {
        localStorage.removeItem('krims_auth_return');
        window.location.href = returnUrl;
        return;
      }
    }
  }

  const token = localStorage.getItem('discord_access_token');
  const wantsDashboard = searchParams.has('dashboard') || searchParams.has('demo') || window.location.hash.includes('dashboard');

  if (justReceivedToken) {
    // User just completed Discord OAuth login! Open dashboard immediately!
    loadDiscordData(token);
  } else if (token && wantsDashboard) {
    loadDiscordData(token);
  } else if (token) {
    // If user already logged in with Discord, restore their dashboard session
    loadDiscordData(token);
  } else {
    returnToLanding();
  }
}

// Bootstrap safely whether DOM is still loading or already parsed
if (document.readyState === 'loading') {
  window.addEventListener('DOMContentLoaded', initDashboardApp);
} else {
  initDashboardApp();
}

// ==========================================
// TAB NAVIGATION
// ==========================================
function initTabNavigation() {
  const navItems = document.querySelectorAll('.nav-item[data-tab]');
  navItems.forEach(item => {
    item.addEventListener('click', () => {
      const tabId = item.getAttribute('data-tab');
      switchTab(tabId);
    });
  });

  // Quick jump buttons in Overview
  document.querySelectorAll('.quick-jump-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const jumpId = btn.getAttribute('data-jump');
      switchTab(jumpId);
    });
  });

  // Custom Bot Personalizer
  initCustomBotPersonalizer();
}

function switchTab(tabId) {
  if (!tabId) return;

  // Update nav buttons
  document.querySelectorAll('.nav-item[data-tab]').forEach(nav => {
    if (nav.getAttribute('data-tab') === tabId) {
      nav.classList.add('active');
    } else {
      nav.classList.remove('active');
    }
  });

  // Update tab panes
  document.querySelectorAll('.tab-pane').forEach(pane => {
    if (pane.id === tabId) {
      pane.classList.add('active');
    } else {
      pane.classList.remove('active');
    }
  });

  // Close mobile sidebar if open
  const sidebar = document.getElementById('sidebar');
  const backdrop = document.getElementById('sidebar-backdrop');
  if (sidebar) sidebar.classList.remove('open');
  if (backdrop) backdrop.classList.remove('active');
  document.body.classList.remove('sidebar-drawer-open');

  // Scroll to top of content
  const contentArea = document.getElementById('dashboard-content-area');
  if (contentArea) contentArea.scrollTo({ top: 0, behavior: 'smooth' });
  window.scrollTo({ top: 0, behavior: 'smooth' });
}
window.switchTab = switchTab;

// Quick Search Filter in Sidebar
function initSidebarSearch() {
  const searchInput = document.getElementById('module-search-input');
  if (!searchInput) return;

  searchInput.addEventListener('input', (e) => {
    const query = e.target.value.toLowerCase().trim();
    const navItems = document.querySelectorAll('.sidebar-nav .nav-item');

    navItems.forEach(item => {
      const label = item.querySelector('.nav-label')?.innerText.toLowerCase() || '';
      if (!query || label.includes(query)) {
        item.style.display = 'flex';
      } else {
        item.style.display = 'none';
      }
    });
  });
}

// Server Switch Modal
function openServerSelectionPrompt(isFirstTime = false) {
  const modal = document.getElementById('server-modal');
  const title = document.getElementById('server-modal-title');
  const desc = document.getElementById('server-modal-desc');
  const closeBtn = document.getElementById('close-server-modal-btn');

  if (title && desc) {
    if (isFirstTime) {
      title.textContent = '🚀 Select a Server to Start With';
      desc.textContent = 'Which Discord server would you like to set up or manage with Krims Bot? Choose below:';
      if (closeBtn) closeBtn.style.display = selectedGuildId ? 'block' : 'none';
    } else {
      title.textContent = 'Switch Discord Server';
      desc.textContent = 'Select the server you want to manage with Krims Bot:';
      if (closeBtn) closeBtn.style.display = 'block';
    }
  }

  if (modal) modal.style.display = 'flex';
}

function initServerModal() {
  const modal = document.getElementById('server-modal');
  const openHeaderBtn = document.getElementById('open-server-modal-btn');
  const openSidebarBtn = document.getElementById('switch-server-btn');
  const openCtaBtn = document.getElementById('select-server-cta-btn');
  const closeBtn = document.getElementById('close-server-modal-btn');

  const openModal = () => openServerSelectionPrompt(false);
  const closeModal = () => {
    // If closing without having chosen any guild yet, default to first guild
    if (!selectedGuildId && guilds.length > 0) {
      const fallback = guilds.find(g => g.botActive) || guilds[0];
      selectGuild(fallback.id);
    }
    if (modal) modal.style.display = 'none';
  };

  openHeaderBtn?.addEventListener('click', openModal);
  openSidebarBtn?.addEventListener('click', openModal);
  openCtaBtn?.addEventListener('click', openModal);
  closeBtn?.addEventListener('click', closeModal);

  modal?.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });
}

function initMobileMenu() {
  const btn = document.getElementById('mobile-menu-btn');
  const sidebar = document.getElementById('sidebar');
  const backdrop = document.getElementById('sidebar-backdrop');
  const closeBtn = document.getElementById('sidebar-close-btn');

  function openSidebar() {
    if (sidebar) sidebar.classList.add('open');
    if (backdrop) backdrop.classList.add('active');
    document.body.classList.add('sidebar-drawer-open');
  }

  function closeSidebar() {
    if (sidebar) sidebar.classList.remove('open');
    if (backdrop) backdrop.classList.remove('active');
    document.body.classList.remove('sidebar-drawer-open');
  }

  function toggleSidebar() {
    if (sidebar && sidebar.classList.contains('open')) {
      closeSidebar();
    } else {
      openSidebar();
    }
  }

  if (btn) btn.addEventListener('click', toggleSidebar);
  if (closeBtn) closeBtn.addEventListener('click', closeSidebar);
  if (backdrop) backdrop.addEventListener('click', closeSidebar);
}

// ==========================================
// AUTH & DATA LOADING
// ==========================================
function loginWithDiscord(e) {
  if (e) e.preventDefault();
  if (!isDashboardHost()) {
    window.location.href = 'https://dash.krims-code.net/';
    return;
  }
  const token = localStorage.getItem('discord_access_token');
  if (token) {
    loadDiscordData(token);
    return;
  }
  const currentRedirect = window.location.origin;
  const authUrl = `https://discord.com/api/oauth2/authorize?client_id=${CLIENT_ID}&redirect_uri=${encodeURIComponent(currentRedirect)}&response_type=token&scope=identify%20guilds`;
  try {
    window.location.href = authUrl;
  } catch (err) {
    console.error("Redirect error:", err);
    showToast("Failed to redirect to Discord. Please check your browser connection.");
  }
}

function startInstantLogin() {
  startDemoMode();
  showToast('⚡ Instant Demo Login successful! Welcome to Krims Command.');
}

function startDemoMode() {
  isDemo = true;
  localStorage.setItem('demo_mode_active', 'true');
  document.body.classList.add('in-dashboard');
  
  const loginScreen = document.getElementById('login-screen');
  const dashScreen = document.getElementById('dashboard-screen');
  if (loginScreen) loginScreen.style.display = 'none';
  if (dashScreen) dashScreen.style.display = 'grid';
  
  const bottomFooter = document.querySelector('.bottom-footer');
  if (bottomFooter) bottomFooter.style.display = 'none';
  
  
  const quickLinks = document.getElementById('dash-quick-links');
  if (quickLinks) quickLinks.style.display = 'flex';
  
  // Render Profile
  const avatarEl = document.getElementById('header-avatar');
  const usernameEl = document.getElementById('header-username');
  const profileEl = document.getElementById('header-profile');
  const topLoginBtn = document.getElementById('top-nav-login-btn');
  if (avatarEl) avatarEl.src = mockUser.avatar;
  if (usernameEl) usernameEl.innerText = mockUser.username;
  if (profileEl) profileEl.style.display = 'flex';
  if (topLoginBtn) topLoginBtn.style.display = 'none';
  
  guilds = [...mockGuilds];
  renderGuilds();

  // Check if user previously opened a server
  const savedLastGuildId = localStorage.getItem('krims_last_guild_id');
  const lastGuild = savedLastGuildId ? guilds.find(g => g.id === savedLastGuildId) : null;

  if (lastGuild) {
    selectGuild(lastGuild.id);
  } else if (guilds.length > 0) {
    selectGuild(guilds[0].id);
  }
}

function getDiscordAvatarUrl(userData) {
  if (userData?.avatar) {
    return `https://cdn.discordapp.com/avatars/${userData.id}/${userData.avatar}.png`;
  }
  const index = userData?.id ? Number((BigInt(userData.id) >> 22n) % 6n) : 0;
  return `https://cdn.discordapp.com/embed/avatars/${index}.png`;
}

function applySignedInUI(userData) {
  if (!userData) return;
  const displayName = userData.global_name || userData.username || 'Discord User';
  const avatarUrl = userData.avatarUrl || getDiscordAvatarUrl(userData);

  const avatarEl = document.getElementById('header-avatar');
  const usernameEl = document.getElementById('header-username');
  const profileEl = document.getElementById('header-profile');
  const topLoginBtn = document.getElementById('top-nav-login-btn');
  const loginBtnSpan = document.querySelector('#login-btn span');

  if (avatarEl) avatarEl.src = avatarUrl;
  if (usernameEl) usernameEl.innerText = displayName;
  const rankSimAvatar = document.getElementById('rank-sim-avatar');
  const rankSimUser = document.getElementById('rank-sim-user');
  const rankSimDiscrim = document.getElementById('rank-sim-discrim');
  if (rankSimAvatar) rankSimAvatar.src = avatarUrl;
  if (rankSimUser) rankSimUser.innerText = displayName;
  if (rankSimDiscrim) rankSimDiscrim.innerText = userData.username ? `@${userData.username}` : '';
  const rankMockImg = document.getElementById('rank-avatar-mock-img');
  const rankMockUser = document.getElementById('rank-user-mock');
  const rankMockTag = document.getElementById('rank-tag-mock');
  if (rankMockImg) rankMockImg.src = avatarUrl;
  if (rankMockUser) rankMockUser.innerText = displayName;
  if (rankMockTag) rankMockTag.innerText = userData.username ? `@${userData.username}` : '';
  if (profileEl) {
    profileEl.style.display = 'flex';
    profileEl.style.cursor = 'pointer';
    profileEl.title = 'Open Dashboard';
    profileEl.onclick = (e) => {
      if (e.target && e.target.closest('#logout-btn')) return;
      if (!document.body.classList.contains('in-dashboard')) {
        openDashboard();
      }
    };
  }
  if (topLoginBtn) topLoginBtn.style.display = 'none';
  if (loginBtnSpan) loginBtnSpan.textContent = `Open Dashboard (Signed in as ${displayName})`;
}

async function syncLandingAuthState() {
  const token = localStorage.getItem('discord_access_token');
  const headerProfile = document.getElementById('header-profile');
  const topLoginBtn = document.getElementById('top-nav-login-btn');
  const loginBtnSpan = document.querySelector('#login-btn span');

  if (!token) {
    if (headerProfile) headerProfile.style.display = 'none';
    if (topLoginBtn) topLoginBtn.style.display = 'inline-flex';
    if (loginBtnSpan) loginBtnSpan.textContent = 'Login with Discord (OAuth2)';
    return;
  }

  // Immediately render cached real user profile to avoid flashing "Login"
  try {
    const cached = JSON.parse(localStorage.getItem('krims_discord_user') || 'null');
    if (cached && cached.username) {
      applySignedInUI(cached);
    }
  } catch (_) {}

  // Verify token & refresh profile from Discord API
  try {
    const userRes = await fetch('https://discord.com/api/users/@me', {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    if (userRes.status === 401) {
      showSessionExpiredModal('Your Discord session expired. Please sign in again to continue.');
      return;
    }
    if (userRes.ok) {
      const userData = await userRes.json();
      const cachedProfile = {
        id: userData.id,
        username: userData.username,
        global_name: userData.global_name || userData.username,
        avatarUrl: getDiscordAvatarUrl(userData)
      };
      localStorage.setItem('krims_discord_user', JSON.stringify(cachedProfile));
      applySignedInUI(cachedProfile);
    }
  } catch (_) {}
}

function returnToLanding() {
  localStorage.removeItem('demo_mode_active');
  document.body.classList.remove('in-dashboard');
  
  // Close mobile drawer if open
  const sidebar = document.getElementById('sidebar');
  const backdrop = document.getElementById('sidebar-backdrop');
  if (sidebar) sidebar.classList.remove('open');
  if (backdrop) backdrop.classList.remove('active');
  document.body.classList.remove('sidebar-drawer-open');

  const loginScreen = document.getElementById('login-screen');
  const dashScreen = document.getElementById('dashboard-screen');
  if (loginScreen) loginScreen.style.display = 'flex';
  if (dashScreen) dashScreen.style.display = 'none';
  
  const headerServerPill = document.getElementById('header-server-pill');
  if (headerServerPill) headerServerPill.style.display = 'none';
  
  syncLandingAuthState();
  
  const bottomFooter = document.querySelector('.bottom-footer');
  if (bottomFooter) bottomFooter.style.display = 'none';
  
  
  const quickLinks = document.getElementById('dash-quick-links');
  if (quickLinks) quickLinks.style.display = 'none';

  const notifymeLinks = document.getElementById('notifyme-top-links');
  if (notifymeLinks) notifymeLinks.style.display = 'flex';
  
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function openTiersComingSoonModal(tier = 'pro') {
  const modal = document.getElementById('tiers-coming-soon-modal');
  if (modal) modal.style.display = 'flex';
}

function closeTiersComingSoonModal() {
  const modal = document.getElementById('tiers-coming-soon-modal');
  if (modal) modal.style.display = 'none';
}

function claimFreeEnterprisePremium() {
  currentGuildTier = 'premium';
  document.querySelectorAll('#milestone-tier-selector .tier-pill-btn').forEach(b => {
    b.classList.toggle('active', b.getAttribute('data-tier') === 'premium');
  });
  updateTierUI();
  renderMilestoneList();
  closeTiersComingSoonModal();
  showToast('👑 Enterprise Premium Claimed & Activated! Priority Neural Compute & 3.0x XP Multiplier active for this server!');
  showUnsavedChangesBar();
}

function isDashboardHost() {
  const h = window.location.hostname.toLowerCase();
  return h.startsWith('dash.') || h === 'localhost' || h === '127.0.0.1';
}

function openDashboard() {
  if (!isDashboardHost()) {
    window.location.href = 'https://dash.krims-code.net/';
    return;
  }
  const token = localStorage.getItem('discord_access_token');
  if (token) {
    loadDiscordData(token);
  } else {
    loginWithDiscord();
  }
}

// Expose key handlers globally on window
window.openDashboard = openDashboard;
window.startInstantLogin = startInstantLogin;
window.startDemoMode = startDemoMode;
window.returnToLanding = returnToLanding;
window.loginWithDiscord = loginWithDiscord;
window.openTiersComingSoonModal = openTiersComingSoonModal;
window.closeTiersComingSoonModal = closeTiersComingSoonModal;
window.claimFreeEnterprisePremium = claimFreeEnterprisePremium;

async function loadDiscordData(token) {
  try {
    const userRes = await fetch('https://discord.com/api/users/@me', {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    
    if (userRes.status === 401) {
      showSessionExpiredModal('Your Discord session expired. Please sign in again to continue.');
      return;
    }

    const userData = await userRes.json();
    const avatarUrl = getDiscordAvatarUrl(userData);
    const cachedProfile = {
      id: userData.id,
      username: userData.username,
      global_name: userData.global_name || userData.username,
      avatarUrl
    };
    localStorage.setItem('krims_discord_user', JSON.stringify(cachedProfile));

    document.body.classList.add('in-dashboard');
    applySignedInUI(cachedProfile);
    document.getElementById('login-screen').style.display = 'none';
    document.getElementById('dashboard-screen').style.display = 'grid';
    
    const bottomFooter = document.querySelector('.bottom-footer');
    if (bottomFooter) bottomFooter.style.display = 'none';
    
    
    const quickLinks = document.getElementById('dash-quick-links');
    if (quickLinks) quickLinks.style.display = 'flex';

    // Fetch User Guilds
    const guildsRes = await fetch('https://discord.com/api/users/@me/guilds', {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const guildsData = await guildsRes.json();

    // Fetch active bot guilds from secure Vercel API
    let activeGuildIds = [];
    try {
      const activeRes = await fetch('/api/bot-guilds');
      if (activeRes.ok) {
        activeGuildIds = await activeRes.json();
      }
    } catch (e) {
      console.warn("Failed to fetch active bot guilds:", e);
    }

    // Filter: Manage Guild (0x20), Admin (0x8), or Server Owner
    const rawGuildList = Array.isArray(guildsData) ? guildsData : [];
    guilds = rawGuildList.filter(g => {
      try {
        if (g.owner) return true;
        const perms = BigInt(g.permissions || 0);
        return (perms & 8n) === 8n || (perms & 32n) === 32n;
      } catch (e) {
        return false;
      }
    }).map(g => ({
      id: g.id,
      name: g.name,
      icon: g.icon ? `https://cdn.discordapp.com/icons/${g.id}/${g.icon}.png` : null,
      botActive: activeGuildIds.includes(g.id)
    }));

    // If user has no eligible servers, include demo servers so dashboard remains fully functional
    if (guilds.length === 0) {
      guilds = [...mockGuilds];
      showToast('ℹ️ No managed Discord servers found. Loaded sample community demo workspace!');
    }

    renderGuilds();

    // Check if user previously opened a server
    const savedLastGuildId = localStorage.getItem('krims_last_guild_id');
    const lastGuild = savedLastGuildId ? guilds.find(g => g.id === savedLastGuildId) : null;

    if (lastGuild) {
      // Automatically open the last opened server first!
      selectGuild(lastGuild.id);
    } else if (guilds.length > 0) {
      // Automatically select the first server
      selectGuild(guilds[0].id);
    } else {
      // First time: Prompt which server to setup / start with!
      openServerSelectionPrompt(true);
    }
  } catch (err) {
    console.error("Failed to load Discord credentials:", err);
    logout();
    showToast("Session expired or Discord authorization failed. Please log in again.");
  }
}

function renderGuilds() {
  const container = document.getElementById('guilds-container');
  if (!container) return;
  container.innerHTML = '';

  guilds.forEach(guild => {
    const item = document.createElement('div');
    const isSelected = selectedGuildId === guild.id;
    item.className = `guild-item ${isSelected ? 'active' : ''}`;
    item.onclick = () => {
      selectGuild(guild.id);
      const modal = document.getElementById('server-modal');
      if (modal) modal.style.display = 'none';
      const closeBtn = document.getElementById('close-server-modal-btn');
      if (closeBtn) closeBtn.style.display = 'block';
    };

    const iconHtml = guild.icon 
      ? `<img src="${guild.icon}" class="guild-icon" alt="${guild.name}">`
      : `<div class="guild-icon">${guild.name.charAt(0)}</div>`;

    const badgeClass = guild.botActive ? 'active' : 'invite';
    const badgeText = isSelected ? '✓ Active' : (guild.botActive ? '⚡ Open Server' : '➕ Setup Bot');

    item.innerHTML = `
      <div class="guild-info">
        ${iconHtml}
        <div>
          <span class="guild-name">${guild.name}</span>
          <span class="guild-sub-status">${guild.botActive ? '🟢 Krims Bot Connected' : '⚪ Bot Not Added Yet'}</span>
        </div>
      </div>
      <span class="setup-badge ${badgeClass}">${badgeText}</span>
    `;

    container.appendChild(item);
  });
}


async function fetchAndApplyCloudSettings(guildId) {
  if (!guildId || isDemo) return;
  try {
    const res = await fetch(`/api/guild-settings?guild_id=${encodeURIComponent(guildId)}`, { cache: 'no-store' });
    if (res.ok) {
      const data = await res.json();
      if (data && data.settings && selectedGuildId === guildId) {
        console.log('[Cloud DB Sync] Loaded live configuration for guild:', guildId);
        isResetting = true;
        populateFormSettings(data.settings);
        localStorage.setItem(`krims_settings_${guildId}`, JSON.stringify(data.settings));
        currentLoadedSettings = { ...data.settings };
        hideUnsavedChangesBar();
        setTimeout(() => { isResetting = false; }, 60);
      }
    }
  } catch (err) {
    console.debug('[Cloud DB Sync notice]:', err.message);
  }
}

function selectGuild(guildId) {
  selectedGuildId = guildId;
  localStorage.setItem('krims_last_guild_id', guildId);
  renderGuilds(); // update active class

  const guild = guilds.find(g => g.id === guildId);
  if (!guild) return;

  // Update Top Navbar Breadcrumb
  const headerPill = document.getElementById('header-server-pill');
  if (headerPill) {
    headerPill.style.display = 'flex';
    document.getElementById('header-server-name').innerText = guild.name;
    const miniIcon = document.getElementById('header-server-icon');
    if (guild.icon) {
      miniIcon.innerHTML = `<img src="${guild.icon}" style="width:100%; height:100%; border-radius:50%; object-fit:cover;">`;
    } else {
      miniIcon.innerText = guild.name.charAt(0);
    }
  }

  // Update Sidebar Server Card
  document.getElementById('sidebar-server-name').innerText = guild.name;
  const sideIcon = document.getElementById('sidebar-server-icon');
  if (guild.icon) {
    sideIcon.innerHTML = `<img src="${guild.icon}" alt="${guild.name}">`;
  } else {
    sideIcon.innerText = guild.name.charAt(0);
  }

  const sideStatus = document.getElementById('sidebar-server-status');
  if (sideStatus) {
    sideStatus.innerText = guild.botActive ? '● Bot Active' : '○ Not Joined';
    sideStatus.style.color = guild.botActive ? 'var(--green)' : 'var(--discord-blurple)';
  }

  document.getElementById('config-empty-state').style.display = 'none';

  // Load Settings from LocalStorage (per Guild)
  const settingsKey = `krims_settings_${guild.id}`;
  const savedSettings = JSON.parse(localStorage.getItem(settingsKey)) || {
    prefix: '!',
    aiEnabled: true,
    automodEnabled: true,
    antiInvite: true,
    antiSpam: true,
    antiCaps: false,
    badWords: true,
    modLogChannel: 'none',
    automodAction: 'timeout-5',
    ticketsEnabled: false,
    ticketChannel: 'none',
    model: 'auto',
    sysPrompt: 'You are the Krims Code AI, built and configured by Krims Code Studio (parent company of Krims Code AI). Answer coding queries with clear instructions and a friendly, confident tone.',
    welcomeEnabled: true,
    welcomeChannel: 'none',
    welcomeMessage: 'Welcome to the server, {user}! We are glad to have you here!',
    welcomeDm: false,
    levelingEnabled: true,
    voiceLeveling: true,
    textLeveling: true,
    levelChannel: 'none',
    levelMessage: '🎉 GG {user}, you just leveled up to **Level {level}**!',
    primaryColor: '#00f2ff',
    rankColor: '#00f2ff',
    customCommands: [],
    disabledCommands: [],
    openTickets: []
  };

  currentLoadedSettings = { ...savedSettings };
  populateFormSettings(savedSettings);

  // Load Channels Dropdowns
  const chanSelect = document.getElementById('welcome-channel');
  const embedChanSelect = document.getElementById('embed-channel');
  const modLogSelect = document.getElementById('mod-log-channel');
  const ticketChanSelect = document.getElementById('ticket-channel');
  const levelChanSelect = document.getElementById('level-channel');

  if (chanSelect) chanSelect.innerHTML = '<option value="none">Disabled</option>';
  if (embedChanSelect) embedChanSelect.innerHTML = '';
  if (modLogSelect) modLogSelect.innerHTML = '<option value="none">Disabled (No logs channel)</option>';
  if (ticketChanSelect) ticketChanSelect.innerHTML = '<option value="none">Disabled (No archive channel)</option>';
  if (levelChanSelect) levelChanSelect.innerHTML = '<option value="none">Current Channel (Where user talked)</option>';

  if (guild.botActive && !isDemo) {
    fetchAndApplyCloudSettings(guild.id);
  }

  if (guild.botActive) {
    document.getElementById('bot-active-controls').style.display = 'block';
    document.getElementById('bot-invite-controls').style.display = 'none';

    // Telemetry stats
    document.getElementById('telemetry-members').innerText = '...';
    document.getElementById('telemetry-online').innerText = '...';
    document.getElementById('telemetry-boosts').innerText = '...';
    document.getElementById('telemetry-security').innerText = '...';

    if (isDemo) {
      setTimeout(() => {
        document.getElementById('telemetry-members').innerText = '148';
        document.getElementById('telemetry-online').innerText = '42';
        document.getElementById('telemetry-boosts').innerText = 'Tier 1 (2)';
        document.getElementById('telemetry-security').innerText = 'Medium';
      }, 300);

      openTicketsList = [
        { id: '101', name: 'ticket-krylo', user: 'Krylo' },
        { id: '102', name: 'ticket-support', user: '@J_dangle' }
      ];
      renderSupportTickets();
    } else {
      // 1. Fetch live telemetry statistics
      fetch(`/api/guild-stats?guild_id=${guild.id}`)
        .then(res => res.json())
        .then(data => {
          if (data.error) throw new Error(data.error);
          document.getElementById('telemetry-members').innerText = data.memberCount.toLocaleString();
          document.getElementById('telemetry-online').innerText = data.onlineCount.toLocaleString();
          document.getElementById('telemetry-boosts').innerText = `Tier ${data.boostTier} (${data.boosts})`;
          const verificationLevels = ['None', 'Low', 'Medium', 'High', 'Highest'];
          document.getElementById('telemetry-security').innerText = verificationLevels[data.verificationLevel] || 'Unknown';
        })
        .catch(() => {
          document.getElementById('telemetry-members').innerText = 'N/A';
          document.getElementById('telemetry-online').innerText = 'N/A';
          document.getElementById('telemetry-boosts').innerText = 'N/A';
          document.getElementById('telemetry-security').innerText = 'N/A';
        });
    }

    // 2. Fetch live channels from Discord (with full categorized fallback)
    const targetGuildId = guild.id || '1538225337048236082';
    fetch(`/api/guild-channels?guild_id=${targetGuildId}`)
      .then(res => res.json())
      .then(channels => {
        if (Array.isArray(channels) && channels.length > 0) {
          populateAllChannelDropdowns(channels, savedSettings);
        } else {
          populateAllChannelDropdowns(KRYLO_CHANNELS, savedSettings);
        }
      })
      .catch(err => {
        console.warn("Could not fetch live channels from API, using catalog fallback:", err);
        populateAllChannelDropdowns(KRYLO_CHANNELS, savedSettings);
      });
  } else {
    document.getElementById('bot-active-controls').style.display = 'none';
    document.getElementById('bot-invite-controls').style.display = 'flex';
    const inviteUrl = `https://discord.com/oauth2/authorize?client_id=${CLIENT_ID}&permissions=8&scope=bot%20applications.commands&guild_id=${guild.id}`;
    document.getElementById('invite-server-link').href = inviteUrl;
  }

  hideUnsavedChangesBar();
}

function populateAllChannelDropdowns(channels, currentSettings = {}) {
  const chanSelect = document.getElementById('welcome-channel');
  const embedChanSelect = document.getElementById('embed-channel');
  const modLogSelect = document.getElementById('mod-log-channel');
  const ticketChanSelect = document.getElementById('ticket-channel');
  const levelChanSelect = document.getElementById('level-channel');

  renderCategorizedChannels(chanSelect, channels, { value: 'none', text: 'Disabled' });
  renderCategorizedChannels(embedChanSelect, channels);
  renderCategorizedChannels(modLogSelect, channels, { value: 'none', text: 'Disabled (No logs channel)' });
  renderCategorizedChannels(ticketChanSelect, channels, { value: 'none', text: 'Disabled (No archive channel)' });
  renderCategorizedChannels(levelChanSelect, channels, { value: 'current', text: 'Current Channel (Where user talked)' });

  if (currentSettings.welcomeChannel && chanSelect) chanSelect.value = currentSettings.welcomeChannel;
  if (currentSettings.modLogChannel && modLogSelect) modLogSelect.value = currentSettings.modLogChannel;
  if (currentSettings.ticketChannel && ticketChanSelect) ticketChanSelect.value = currentSettings.ticketChannel;
  if (currentSettings.levelChannel && levelChanSelect) levelChanSelect.value = currentSettings.levelChannel;
  if (currentSettings.embedChannel && embedChanSelect) embedChanSelect.value = currentSettings.embedChannel;
}

function renderCategorizedChannels(selectEl, channels, defaultOption = null) {
  if (!selectEl) return;
  selectEl.innerHTML = '';

  const safeChannels = Array.isArray(channels) && channels.length > 0 ? channels : (KRYLO_CHANNELS || []);

  if (defaultOption) {
    const opt = document.createElement('option');
    opt.value = defaultOption.value;
    opt.textContent = defaultOption.text;
    selectEl.appendChild(opt);
  }

  // Group channels by category name
  const categoryGroups = {};
  safeChannels.forEach(ch => {
    const cat = ch.category || 'General Channels';
    if (!categoryGroups[cat]) categoryGroups[cat] = [];
    categoryGroups[cat].push(ch);
  });

  for (const [catName, chList] of Object.entries(categoryGroups)) {
    const optgroup = document.createElement('optgroup');
    optgroup.label = catName;

    chList.forEach(ch => {
      const opt = document.createElement('option');
      opt.value = ch.id;
      const icon = ch.icon || (ch.type === 2 ? '🔊' : ch.type === 5 ? '📢' : ch.type === 15 ? '💬' : '#');
      opt.textContent = `${icon} ${ch.name}`;
      optgroup.appendChild(opt);
    });

    selectEl.appendChild(optgroup);
  }
}

function populateFormSettings(s) {
  // General
  const prefixEl = document.getElementById('bot-prefix');
  if (prefixEl) prefixEl.value = s.prefix || '!';

  // Bot Footer
  setValue('bot-embed-footer', s.botEmbedFooter || s.embedFooter || 'Krylo Team • Bot Broadcast');

  // AutoMod
  const autoModMaster = document.getElementById('toggle-automod');
  if (autoModMaster) autoModMaster.checked = s.automodEnabled !== false;

  setCheckbox('toggle-anti-invite', s.antiInvite !== false);
  setCheckbox('toggle-anti-spam', s.antiSpam !== false);
  setCheckbox('toggle-anti-caps', !!s.antiCaps);
  setCheckbox('toggle-bad-words', s.badWords !== false);
  setSelect('automod-action', s.automodAction || 'timeout-5');
  setSelect('mod-log-channel', s.modLogChannel || 'none');

  // Welcome
  setCheckbox('toggle-welcome-master', s.welcomeEnabled !== false);
  setValue('welcome-message', s.welcomeMessage || 'Welcome to the server, {user}!');
  setCheckbox('toggle-welcome-dm', !!s.welcomeDm);
  setSelect('welcome-channel', s.welcomeChannel || 'none');

  // Tickets
  setCheckbox('toggle-tickets', !!s.ticketsEnabled);
  setSelect('ticket-channel', s.ticketChannel || 'none');

  // Levels & Voice XP
  setCheckbox('toggle-levels-master', s.levelingEnabled !== false);
  setCheckbox('toggle-voice-xp', s.voiceLeveling !== false);
  setCheckbox('toggle-text-xp', s.textLeveling !== false);
  setValue('level-message', s.levelMessage || '🎉 GG {user}, you just leveled up to **Level {level}**!');
  setSelect('level-channel', s.levelChannel || 'current');

  // AI
  setCheckbox('toggle-chat', s.aiEnabled !== false);
  setSelect('ai-model', s.model || 'auto');
  setValue('system-instruction', s.sysPrompt || PERSONALITY_PROMPTS.developer);

  // Match AI personality preset if prompt matches standard templates
  let matchedPersonality = 'custom';
  if (s.sysPrompt) {
    for (const [key, prompt] of Object.entries(PERSONALITY_PROMPTS)) {
      if (s.sysPrompt.trim() === prompt.trim()) {
        matchedPersonality = key;
        break;
      }
    }
  }
  setSelect('ai-personality', matchedPersonality);

  // Embed Studio
  setSelect('embed-channel', s.embedChannel || '');
  setValue('embed-title', s.embedTitle || '📢 Important Community Announcement');
  setValue('embed-description', s.embedDesc || 'Welcome to our official community server! Check out the rules and guidelines, grab your roles, and say hello in general chat.');
  setValue('embed-footer', s.embedFooter || s.botEmbedFooter || 'Community Team • Official Announcement');

  // Sync Live Embed Studio Preview Box
  const previewTitle = document.getElementById('preview-embed-title');
  const previewDesc = document.getElementById('preview-embed-desc');
  const previewFooter = document.getElementById('preview-embed-footer-text');
  if (previewTitle) previewTitle.innerText = s.embedTitle || '📢 Important Community Announcement';
  if (previewDesc) previewDesc.innerText = s.embedDesc || 'Welcome to our official community server! Check out the rules and guidelines, grab your roles, and say hello in general chat.';
  if (previewFooter) previewFooter.innerText = s.embedFooter || s.botEmbedFooter || 'Community Team • Official Announcement';

  // Overview Sync
  setCheckbox('overview-toggle-levels', s.levelingEnabled !== false);
  setCheckbox('overview-toggle-automod', s.automodEnabled !== false);
  setCheckbox('overview-toggle-chat', s.aiEnabled !== false);
  setCheckbox('overview-toggle-welcome', s.welcomeEnabled !== false);
  setCheckbox('overview-toggle-tickets', !!s.ticketsEnabled);
  setCheckbox('overview-toggle-commands', true);

  // Branding & Live Previews
  setGuildColors(s.primaryColor || '#00f2ff', s.rankColor || '#00f2ff');

  // Server Economy & Custom Store fields
  setCheckbox('toggle-economy-master', s.economyEnabled !== false);
  const defaultCurrencyName = selectedGuildId === '1538225337048236082' ? 'KryloCoins' : 'Coins';
  const defaultCurrencySymbol = selectedGuildId === '1538225337048236082' ? 'KC' : '🪙';
  setValue('eco-currency-name', s.currencyName || defaultCurrencyName);
  setValue('eco-currency-symbol', s.currencySymbol || defaultCurrencySymbol);
  setCheckbox('eco-require-approval', s.requireOwnerApproval !== false);
  setValue('eco-msg-reward', s.ecoMsgReward || 10);
  setValue('eco-voice-reward', s.ecoVoiceReward || 25);
  setValue('eco-daily-streak', s.ecoDailyStreak || 100);
  setValue('eco-casino-max', s.ecoCasinoMax || 1000);

  if (s.storeItems && Array.isArray(s.storeItems) && s.storeItems.length > 0) {
    currentStoreItems = [...s.storeItems];
  } else {
    currentStoreItems = selectedGuildId === '1538225337048236082' 
      ? [...DEFAULT_KSMP_STORE_ITEMS] 
      : [...DEFAULT_GENERIC_STORE_ITEMS];
  }
  renderStoreItems();
  updateEcoLabels();
  updateEcoMasterUI();

  // Welcome Card Designer fields
  setSelect('welcome-card-theme', s.welcomeCardTheme || 'cyber-cyan');
  setValue('welcome-card-heading', s.welcomeCardHeading || 'WELCOME TO KSMP');
  setValue('welcome-card-sub', s.welcomeCardSub || 'You are our #{count}th Member!');
  setCheckbox('welcome-avatar-glow', s.welcomeAvatarGlow !== false);

  // Quarantine keywords
  setValue('quarantine-keywords', s.quarantineKeywords || 'raid, nuke, scam, token-grab, grabber, mass-dm');

  // Reaction Roles
  setCheckbox('toggle-reaction-roles', s.reactionRolesEnabled !== false);
  setValue('reaction-role-title', s.reactionRoleTitle || '✨ KSMP Server Onboarding & Role Selection');
  setValue('reaction-role-desc', s.reactionRoleDesc || 'Click the buttons below to assign your Minecraft client edition, preferred gameplay styles, and notification pings for KSMP events!');
  if (s.reactionRoles && Array.isArray(s.reactionRoles)) {
    currentReactionRoles = [...s.reactionRoles];
    renderReactionRolesGrid();
    syncReactionRolePreview();
  }

  // Milestone Role Rewards
  if (s.milestoneRewards && Array.isArray(s.milestoneRewards)) {
    currentRoleRewards = [...s.milestoneRewards];
  }
  if (s.guildTier) {
    currentGuildTier = s.guildTier;
    document.querySelectorAll('#milestone-tier-selector .tier-pill-btn').forEach(b => {
      b.classList.toggle('active', b.getAttribute('data-tier') === currentGuildTier);
    });
  }
  renderMilestoneList();
  updateTierUI();

  customCommands = s.customCommands || [];
  disabledCommands = Array.isArray(s.disabledCommands) ? s.disabledCommands : [];
  openTicketsList = s.openTickets || [];
  renderCustomCommands();
  renderSlashCommandsManager();
  renderSupportTickets();
}

function setCheckbox(id, val) {
  const el = document.getElementById(id);
  if (el) el.checked = !!val;
}

function setValue(id, val) {
  const el = document.getElementById(id);
  if (el) el.value = val;
}

function setSelect(id, val) {
  const el = document.getElementById(id);
  if (el) el.value = val;
}

// Sync Overview quick toggles with respective module toggles
function initOverviewTogglesSync() {
  const syncMap = [
    { overview: 'overview-toggle-levels', target: 'toggle-levels-master' },
    { overview: 'overview-toggle-automod', target: 'toggle-automod' },
    { overview: 'overview-toggle-chat', target: 'toggle-chat' },
    { overview: 'overview-toggle-welcome', target: 'toggle-welcome-master' },
    { overview: 'overview-toggle-tickets', target: 'toggle-tickets' }
  ];

  syncMap.forEach(({ overview, target }) => {
    const oEl = document.getElementById(overview);
    const tEl = document.getElementById(target);

    oEl?.addEventListener('change', () => {
      if (tEl) tEl.checked = oEl.checked;
      triggerAutoSave();
    });

    tEl?.addEventListener('change', () => {
      if (oEl) oEl.checked = tEl.checked;
      triggerAutoSave();
    });
  });
}

// ==========================================
// LIVE EMBED STUDIO
// ==========================================
function initLiveEmbedStudio() {
  const titleInput = document.getElementById('embed-title');
  const descInput = document.getElementById('embed-description');
  const footerInput = document.getElementById('embed-footer');
  const colorSelect = document.getElementById('embed-color');
  const customColorInput = document.getElementById('embed-custom-color');

  const updatePreview = () => {
    const previewTitle = document.getElementById('preview-embed-title');
    const previewDesc = document.getElementById('preview-embed-desc');
    const previewFooter = document.getElementById('preview-embed-footer-text');
    const previewBox = document.getElementById('discord-embed-preview');

    const color = customColorInput?.value || colorSelect?.value || '#00f2ff';

    if (previewTitle) {
      previewTitle.innerText = titleInput?.value.trim() || 'Announcement Title';
      previewTitle.style.color = color;
    }
    if (previewDesc) {
      previewDesc.innerText = descInput?.value.trim() || 'Announcement message contents...';
    }
    if (previewFooter) {
      previewFooter.innerText = footerInput?.value.trim() || 'Krylo Team • Bot Broadcast';
    }
    if (previewBox) {
      previewBox.style.borderLeftColor = color;
    }
    const previewBtns = document.getElementById('preview-embed-buttons');
    if (previewBtns) {
      const b1 = document.getElementById('embed-btn1-label')?.value.trim();
      const b2 = document.getElementById('embed-btn2-label')?.value.trim();
      const pills = [b1, b2].filter(Boolean).map(
        (lbl) => `<span style="background:#4e5058;color:#fff;padding:6px 12px;border-radius:4px;font-size:12px;font-weight:600;display:inline-flex;align-items:center;gap:5px;">${lbl.replace(/</g, '&lt;')} ↗</span>`
      );
      previewBtns.innerHTML = pills.join('');
    }
  };

  titleInput?.addEventListener('input', updatePreview);
  descInput?.addEventListener('input', updatePreview);
  footerInput?.addEventListener('input', updatePreview);
  document.getElementById('embed-btn1-label')?.addEventListener('input', updatePreview);
  document.getElementById('embed-btn2-label')?.addEventListener('input', updatePreview);

  colorSelect?.addEventListener('change', (e) => {
    if (customColorInput) customColorInput.value = e.target.value;
    updatePreview();
  });

  customColorInput?.addEventListener('input', (e) => {
    if (colorSelect) colorSelect.value = e.target.value;
    updatePreview();
  });

  // Initial preview sync
  updatePreview();
}

function broadcastEmbed() {
  if (!selectedGuildId) return;

  const channelId = document.getElementById('embed-channel').value;
  const title = document.getElementById('embed-title').value.trim();
  const description = document.getElementById('embed-description').value.trim();
  const color = document.getElementById('embed-custom-color')?.value || document.getElementById('embed-color')?.value || '#00f2ff';
  const footer = document.getElementById('embed-footer')?.value.trim() || '';
  const thumbnail = document.getElementById('embed-thumbnail')?.value.trim() || '';
  const buttons = [
    {
      label: document.getElementById('embed-btn1-label')?.value.trim() || '',
      url: document.getElementById('embed-btn1-url')?.value.trim() || ''
    },
    {
      label: document.getElementById('embed-btn2-label')?.value.trim() || '',
      url: document.getElementById('embed-btn2-url')?.value.trim() || ''
    }
  ].filter(b => b.label && b.url);

  if (!channelId || !title || !description) {
    alert("Please select a target channel and fill in the embed title and description!");
    return;
  }

  const btn = document.getElementById('broadcast-embed-btn');
  const oldText = btn.innerText;
  btn.innerText = 'POSTING TO DISCORD...';
  btn.disabled = true;

  fetch('/api/broadcast', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      guildId: selectedGuildId,
      channelId,
      title,
      description,
      color,
      footer,
      thumbnail,
      buttons
    })
  })
    .then(async res => {
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to broadcast');
      return data;
    })
    .then(data => {
      btn.innerText = oldText;
      btn.disabled = false;

      if (data.ok) {
        showToast('📢 Embed posted to Discord successfully!');
      } else {
        alert("Failed to broadcast: " + (data.error || "Unknown error"));
      }
    })
    .catch(err => {
      btn.innerText = oldText;
      btn.disabled = false;
      alert("Error broadcasting embed: " + err.message);
    });
}

// ==========================================
// 1-CLICK SERVER SETUP TEMPLATES
// ==========================================
const SERVER_PRESETS = {
  smp: { prefix: '!', footer: 'SMP & Gaming • Powered by Krims Code AI™', ai: true, automod: true, welcome: true, levels: true },
  creator: { prefix: '!', footer: 'Creator HQ • Powered by Krims Code AI™', ai: true, automod: true, welcome: true, levels: true },
  dev: { prefix: '?', footer: 'Developer Hub • Powered by Krims Code AI™', ai: true, automod: true, welcome: true, levels: true },
  community: { prefix: '!', footer: 'Community HQ • Powered by Krims Code AI™', ai: true, automod: true, welcome: true, levels: true },
};

document.querySelectorAll('[data-preset]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const p = SERVER_PRESETS[btn.getAttribute('data-preset')];
    if (!p) return;
    const prefixEl = document.getElementById('bot-prefix');
    const footerEl = document.getElementById('bot-embed-footer');
    if (prefixEl) prefixEl.value = p.prefix;
    if (footerEl) footerEl.value = p.footer;
    const setChk = (id, val) => { const el = document.getElementById(id); if (el) el.checked = val; };
    setChk('toggle-ai', p.ai);
    setChk('toggle-automod', p.automod);
    setChk('toggle-welcome', p.welcome);
    setChk('toggle-levels', p.levels);
    triggerAutoSave();
    showToast(`⚡ Applied "${btn.textContent.trim()}" 1-Click Server Template!`);
  });
});

// ==========================================
// UNSAVED CHANGES FLOATING BAR
// ==========================================
function initUnsavedChangesWatchers() {
  const inputs = document.querySelectorAll(
    '#bot-active-controls input, #bot-active-controls select, #bot-active-controls textarea, #tab-embeds input, #tab-embeds select, #tab-embeds textarea, #tab-economy input, #tab-economy select, #tab-welcome input, #tab-welcome select, #tab-welcome textarea, #tab-reaction-roles input, #tab-reaction-roles select, #tab-reaction-roles textarea'
  );
  inputs.forEach(el => {
    el.addEventListener('change', () => {
      if (!isResetting) showUnsavedChangesBar();
    });
    if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') {
      el.addEventListener('input', () => {
        if (!isResetting) showUnsavedChangesBar();
      });
    }
  });
}

function showUnsavedChangesBar() {
  if (isResetting) return;
  const bar = document.getElementById('unsaved-changes-bar');
  if (bar) {
    bar.style.display = '';
    bar.classList.add('visible');
  }
  hasUnsavedChanges = true;
}

function hideUnsavedChangesBar() {
  const bar = document.getElementById('unsaved-changes-bar');
  if (bar) {
    bar.classList.remove('visible');
    bar.style.display = '';
  }
  hasUnsavedChanges = false;
}

function resetSettings() {
  isResetting = true;

  if (!selectedGuildId) {
    selectedGuildId = localStorage.getItem('krims_last_guild_id') || (guilds[0] ? guilds[0].id : '111111');
  }

  const settingsKey = `krims_settings_${selectedGuildId}`;
  let targetSettings = currentLoadedSettings;
  
  try {
    const rawSaved = localStorage.getItem(settingsKey);
    if (rawSaved) {
      const parsed = JSON.parse(rawSaved);
      if (parsed && typeof parsed === 'object') {
        targetSettings = { ...targetSettings, ...parsed };
      }
    }
  } catch (e) {
    console.warn("Could not read saved settings from localStorage:", e);
  }

  if (targetSettings && Object.keys(targetSettings).length > 0) {
    currentLoadedSettings = { ...targetSettings };
    populateFormSettings(targetSettings);
  }

  hideUnsavedChangesBar();
  setTimeout(() => {
    isResetting = false;
    hideUnsavedChangesBar();
  }, 60);

  showToast('↩️ Changes reset to last saved state');
}


// ==========================================
// AUTOMATED CLOUD DB AUTO-SAVE SYSTEM
// ==========================================
let autoSaveDebounceTimeout = null;

function triggerAutoSave() {
  clearTimeout(autoSaveDebounceTimeout);
  autoSaveDebounceTimeout = setTimeout(() => {
    if (!selectedGuildId) return;
    const settings = gatherCurrentSettings();
    currentLoadedSettings = { ...settings };
    const settingsKey = `krims_settings_${selectedGuildId}`;
    localStorage.setItem(settingsKey, JSON.stringify(settings));

    hideUnsavedChangesBar();

    if (!isDemo) {
      const discordToken = localStorage.getItem('discord_access_token');
      const headers = { 'Content-Type': 'application/json' };
      if (discordToken) headers['Authorization'] = `Bearer ${discordToken}`;
      fetch('/api/guild-settings', {
        method: 'POST',
        headers,
        body: JSON.stringify({ guildId: selectedGuildId, settings, autoSave: true })
      })
      .then(async r => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json();
      })
      .then(() => {
        showToast('⚡ Auto-saved to Cloud Database!');
      })
      .catch(err => {
        console.warn('Auto-save network error:', err);
        showToast('⚠️ Local saved (Cloud sync pending)');
      });
    }
  }, 400);
}


function gatherCurrentSettings() {
  const prefix = document.getElementById('bot-prefix')?.value || '!';
  const botEmbedFooter = document.getElementById('bot-embed-footer')?.value || 'Krims Code AI • Operations Platform';

  const automodEnabled = document.getElementById('overview-toggle-automod')?.checked ?? (document.getElementById('toggle-automod')?.checked ?? true);
  const antiInvite = document.getElementById('toggle-anti-invite')?.checked ?? true;
  const antiSpam = document.getElementById('toggle-anti-spam')?.checked ?? true;
  const antiCaps = document.getElementById('toggle-anti-caps')?.checked ?? false;
  const badWords = document.getElementById('toggle-bad-words')?.checked ?? true;
  const modLogChannel = document.getElementById('mod-log-channel')?.value || 'none';
  const automodAction = document.getElementById('automod-action')?.value || 'timeout-5';

  const welcomeEnabled = document.getElementById('overview-toggle-welcome')?.checked ?? (document.getElementById('toggle-welcome-master')?.checked ?? true);
  const welcomeChannel = document.getElementById('welcome-channel')?.value || 'none';
  const welcomeMessage = document.getElementById('welcome-message')?.value || 'Welcome to the server, {user}!';
  const welcomeDm = document.getElementById('toggle-welcome-dm')?.checked ?? false;

  const ticketsEnabled = document.getElementById('overview-toggle-tickets')?.checked ?? (document.getElementById('toggle-tickets')?.checked ?? false);
  const ticketChannel = document.getElementById('ticket-channel')?.value || 'none';

  const levelingEnabled = document.getElementById('overview-toggle-levels')?.checked ?? (document.getElementById('toggle-levels-master')?.checked ?? true);
  const voiceLeveling = document.getElementById('toggle-voice-xp')?.checked ?? true;
  const textLeveling = document.getElementById('toggle-text-xp')?.checked ?? true;
  const levelChannel = document.getElementById('level-channel')?.value || 'none';
  const levelMessage = document.getElementById('level-message')?.value || '🎉 GG {user}, you just leveled up to **Level {level}**!';

  const aiEnabled = document.getElementById('overview-toggle-chat')?.checked ?? (document.getElementById('toggle-chat')?.checked ?? true);
  const model = document.getElementById('ai-model')?.value || 'auto';
  const sysPrompt = document.getElementById('system-instruction')?.value || '';

  const primaryColor = document.getElementById('primary-color-picker')?.value || '#00f2ff';
  const rankColor = document.getElementById('rank-color-picker')?.value || '#00f2ff';

  const embedChannel = document.getElementById('embed-channel')?.value || '';
  const embedTitle = document.getElementById('embed-title')?.value || '📢 Important Community Announcement';
  const embedDesc = document.getElementById('embed-description')?.value || 'Welcome to our official community server!';
  const embedFooter = document.getElementById('embed-footer')?.value || botEmbedFooter;

  const economyEnabled = document.getElementById('toggle-economy-master')?.checked ?? true;
  const currencyName = document.getElementById('eco-currency-name')?.value.trim() || 'Coins';
  const currencySymbol = document.getElementById('eco-currency-symbol')?.value.trim() || '🪙';
  const requireOwnerApproval = document.getElementById('eco-require-approval')?.checked ?? true;
  const ecoMsgReward = parseInt(document.getElementById('eco-msg-reward')?.value) || 10;
  const ecoVoiceReward = parseInt(document.getElementById('eco-voice-reward')?.value) || 25;
  const ecoDailyStreak = parseInt(document.getElementById('eco-daily-streak')?.value) || 100;
  const ecoCasinoMax = parseInt(document.getElementById('eco-casino-max')?.value) || 1000;

  const welcomeCardTheme = document.getElementById('welcome-card-theme')?.value || 'cyber-cyan';
  const welcomeCardHeading = document.getElementById('welcome-card-heading')?.value || 'WELCOME TO KSMP';
  const welcomeCardSub = document.getElementById('welcome-card-sub')?.value || 'You are our #{count}th Member!';
  const welcomeAvatarGlow = document.getElementById('welcome-avatar-glow')?.checked ?? true;

  const quarantineKeywords = document.getElementById('quarantine-keywords')?.value || 'raid, nuke, scam, token-grab, grabber, mass-dm';
  const reactionRolesEnabled = document.getElementById('toggle-reaction-roles')?.checked ?? true;
  const reactionRoleTitle = document.getElementById('reaction-role-title')?.value || '';
  const reactionRoleDesc = document.getElementById('reaction-role-desc')?.value || '';

  return {
    prefix,
    botEmbedFooter,
    automodEnabled,
    antiInvite,
    antiSpam,
    antiCaps,
    badWords,
    modLogChannel,
    automodAction,
    quarantineKeywords,
    welcomeEnabled,
    welcomeChannel,
    welcomeMessage,
    welcomeDm,
    welcomeCardTheme,
    welcomeCardHeading,
    welcomeCardSub,
    welcomeAvatarGlow,
    ticketsEnabled,
    ticketChannel,
    levelingEnabled,
    voiceLeveling,
    textLeveling,
    levelChannel,
    levelMessage,
    aiEnabled,
    model,
    sysPrompt,
    primaryColor,
    rankColor,
    embedChannel,
    embedTitle,
    embedDesc,
    embedFooter,
    economyEnabled,
    currencyName,
    currencySymbol,
    requireOwnerApproval,
    ecoMsgReward,
    ecoVoiceReward,
    ecoDailyStreak,
    ecoCasinoMax,
    storeItems: currentStoreItems,
    reactionRolesEnabled,
    reactionRoleTitle,
    reactionRoleDesc,
    reactionRoles: currentReactionRoles,
    milestoneRewards: currentRoleRewards,
    guildTier: currentGuildTier,
    customCommands,
    disabledCommands,
    openTickets: openTicketsList
  };
}

function saveSettings() {
  if (!selectedGuildId) {
    selectedGuildId = localStorage.getItem('krims_last_guild_id') || (guilds[0] ? guilds[0].id : '111111');
  }

  const prefix = document.getElementById('bot-prefix')?.value || '!';
  const botEmbedFooter = document.getElementById('bot-embed-footer')?.value || 'Krylo Team • Bot Broadcast';

  const automodEnabled = document.getElementById('toggle-automod')?.checked ?? true;
  const antiInvite = document.getElementById('toggle-anti-invite')?.checked ?? true;
  const antiSpam = document.getElementById('toggle-anti-spam')?.checked ?? true;
  const antiCaps = document.getElementById('toggle-anti-caps')?.checked ?? false;
  const badWords = document.getElementById('toggle-bad-words')?.checked ?? true;
  const modLogChannel = document.getElementById('mod-log-channel')?.value || 'none';
  const automodAction = document.getElementById('automod-action')?.value || 'timeout-5';

  const welcomeEnabled = document.getElementById('toggle-welcome-master')?.checked ?? true;
  const welcomeChannel = document.getElementById('welcome-channel')?.value || 'none';
  const welcomeMessage = document.getElementById('welcome-message')?.value || 'Welcome to the server, {user}!';
  const welcomeDm = document.getElementById('toggle-welcome-dm')?.checked ?? false;

  const ticketsEnabled = document.getElementById('toggle-tickets')?.checked ?? false;
  const ticketChannel = document.getElementById('ticket-channel')?.value || 'none';

  const levelingEnabled = document.getElementById('toggle-levels-master')?.checked ?? true;
  const voiceLeveling = document.getElementById('toggle-voice-xp')?.checked ?? true;
  const textLeveling = document.getElementById('toggle-text-xp')?.checked ?? true;
  const levelChannel = document.getElementById('level-channel')?.value || 'none';
  const levelMessage = document.getElementById('level-message')?.value || '🎉 GG {user}, you just leveled up to **Level {level}**!';

  const aiEnabled = document.getElementById('toggle-chat')?.checked ?? true;
  const model = document.getElementById('ai-model')?.value || 'auto';
  const sysPrompt = document.getElementById('system-instruction')?.value || '';

  const primaryColor = document.getElementById('primary-color-picker')?.value || '#00f2ff';
  const rankColor = document.getElementById('rank-color-picker')?.value || '#00f2ff';

  const embedChannel = document.getElementById('embed-channel')?.value || '';
  const embedTitle = document.getElementById('embed-title')?.value || '📢 Important Community Announcement';
  const embedDesc = document.getElementById('embed-description')?.value || 'Welcome to our official community server!';
  const embedFooter = document.getElementById('embed-footer')?.value || botEmbedFooter;

  // Economy fields
  const economyEnabled = document.getElementById('toggle-economy-master')?.checked ?? true;
  const currencyName = document.getElementById('eco-currency-name')?.value.trim() || 'Coins';
  const currencySymbol = document.getElementById('eco-currency-symbol')?.value.trim() || '🪙';
  const requireOwnerApproval = document.getElementById('eco-require-approval')?.checked ?? true;
  const ecoMsgReward = parseInt(document.getElementById('eco-msg-reward')?.value) || 10;
  const ecoVoiceReward = parseInt(document.getElementById('eco-voice-reward')?.value) || 25;
  const ecoDailyStreak = parseInt(document.getElementById('eco-daily-streak')?.value) || 100;
  const ecoCasinoMax = parseInt(document.getElementById('eco-casino-max')?.value) || 1000;

  // Welcome Card Designer fields
  const welcomeCardTheme = document.getElementById('welcome-card-theme')?.value || 'cyber-cyan';
  const welcomeCardHeading = document.getElementById('welcome-card-heading')?.value || 'WELCOME TO KSMP';
  const welcomeCardSub = document.getElementById('welcome-card-sub')?.value || 'You are our #{count}th Member!';
  const welcomeAvatarGlow = document.getElementById('welcome-avatar-glow')?.checked ?? true;

  // Quarantine / Auto-protect keywords
  const quarantineKeywords = document.getElementById('quarantine-keywords')?.value || 'raid, nuke, scam, token-grab, grabber, mass-dm';

  // Reaction Roles
  const reactionRolesEnabled = document.getElementById('toggle-reaction-roles')?.checked ?? true;
  const reactionRoleTitle = document.getElementById('reaction-role-title')?.value || '';
  const reactionRoleDesc = document.getElementById('reaction-role-desc')?.value || '';

  const settings = {
    prefix,
    botEmbedFooter,
    automodEnabled,
    antiInvite,
    antiSpam,
    antiCaps,
    badWords,
    modLogChannel,
    automodAction,
    quarantineKeywords,
    welcomeEnabled,
    welcomeChannel,
    welcomeMessage,
    welcomeDm,
    welcomeCardTheme,
    welcomeCardHeading,
    welcomeCardSub,
    welcomeAvatarGlow,
    ticketsEnabled,
    ticketChannel,
    levelingEnabled,
    voiceLeveling,
    textLeveling,
    levelChannel,
    levelMessage,
    aiEnabled,
    model,
    sysPrompt,
    primaryColor,
    rankColor,
    embedChannel,
    embedTitle,
    embedDesc,
    embedFooter,
    economyEnabled,
    currencyName,
    currencySymbol,
    requireOwnerApproval,
    ecoMsgReward,
    ecoVoiceReward,
    ecoDailyStreak,
    ecoCasinoMax,
    storeItems: currentStoreItems,
    reactionRolesEnabled,
    reactionRoleTitle,
    reactionRoleDesc,
    reactionRoles: currentReactionRoles,
    milestoneRewards: currentRoleRewards,
    guildTier: currentGuildTier,
    customCommands,
    disabledCommands,
    openTickets: openTicketsList
  };

  currentLoadedSettings = { ...settings };
  const settingsKey = `krims_settings_${selectedGuildId}`;
  localStorage.setItem(settingsKey, JSON.stringify(settings));

  // Persist directly to Neon Lakebase PostgreSQL & Live Bot Backend
  if (!isDemo) {
    const discordToken = localStorage.getItem('discord_access_token');
    const headers = { 'Content-Type': 'application/json' };
    if (discordToken) headers['Authorization'] = `Bearer ${discordToken}`;
    fetch('/api/guild-settings', {
      method: 'POST',
      headers,
      body: JSON.stringify({ guildId: selectedGuildId, settings, autoSave: false })
    })
    .then(async r => {
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      return r.json();
    })
    .then(data => {
      console.log('[Cloud DB Sync] Saved successfully:', data);
      showToast('🟢 Settings saved to Cloud DB & Bot!');
    })
    .catch(e => {
      console.warn('[Cloud DB Sync Warning]:', e);
      showToast('⚠️ Local saved (Cloud sync error)');
    });
  }

  hideUnsavedChangesBar();
  showToast('🟢 Settings saved successfully!');
}

// Expose on window for direct HTML event bindings
window.saveSettings = saveSettings;
window.resetSettings = resetSettings;

function showToast(message) {
  const toast = document.getElementById('toast');
  const msgEl = document.getElementById('toast-message');
  if (msgEl && message) msgEl.innerText = message;
  if (toast) {
    toast.classList.add('show');
    setTimeout(() => {
      toast.classList.remove('show');
    }, 3000);
  }
}

// ==========================================
// CUSTOM COMMANDS (Auto-Responder)
// ==========================================
function addCustomCommand() {
  const trigEl = document.getElementById('cmd-trigger');
  const respEl = document.getElementById('cmd-response');
  const trigger = trigEl?.value.trim();
  const response = respEl?.value.trim();

  if (!trigger || !response) {
    alert("Please enter both a trigger keyword and bot response!");
    return;
  }

  const cleanTrigger = trigger.startsWith('!') ? trigger : '!' + trigger;
  customCommands.push({ trigger: cleanTrigger, response });
  if (trigEl) trigEl.value = '';
  if (respEl) respEl.value = '';

  renderCustomCommands();
  showUnsavedChangesBar();
}

window.deleteCustomCommand = function(idx) {
  customCommands.splice(idx, 1);
  renderCustomCommands();
  showUnsavedChangesBar();
};

function renderCustomCommands() {
  const listEl = document.getElementById('custom-commands-list');
  if (!listEl) return;
  listEl.innerHTML = '';

  if (customCommands.length === 0) {
    listEl.innerHTML = '<div style="color: var(--text-muted); font-size: 0.85rem; font-style: italic; padding: 0.5rem 0;">No custom auto-replies configured yet. Use the form above to add one!</div>';
    return;
  }

  customCommands.forEach((cmd, idx) => {
    const item = document.createElement('div');
    item.className = 'cmd-item';
    item.innerHTML = `
      <div style="display: flex; align-items: center; gap: 12px; overflow: hidden;">
        <span class="cmd-trigger-badge">${cmd.trigger}</span>
        <span class="cmd-response-text">${cmd.response}</span>
      </div>
      <button type="button" class="btn-sm btn-secondary" style="color: var(--red); border-color: rgba(239, 68, 68, 0.3);" onclick="deleteCustomCommand(${idx})">
        ✕ Delete
      </button>
    `;
    listEl.appendChild(item);
  });
}

// ==========================================
// SLASH COMMANDS MANAGER (All 93 Bot Commands)
// ==========================================
function getFilteredSlashCommands() {
  const q = (document.getElementById('slash-cmd-search')?.value || '').trim().toLowerCase();
  const cat = document.getElementById('slash-cmd-category')?.value || 'all';
  return BOT_COMMANDS_CATALOG.filter((cmd) => {
    const isDisabled = disabledCommands.includes(cmd.name);
    if (cat === 'disabled' && !isDisabled) return false;
    if (cat !== 'all' && cat !== 'disabled' && cmd.category !== cat) return false;
    if (q && !cmd.name.toLowerCase().includes(q) && !cmd.description.toLowerCase().includes(q)) return false;
    return true;
  });
}

function renderSlashCommandsManager() {
  const grid = document.getElementById('slash-commands-grid');
  const statsEl = document.getElementById('slash-cmd-stats');
  if (!grid) return;

  const total = BOT_COMMANDS_CATALOG.length;
  const disabledCount = disabledCommands.length;
  const activeCount = Math.max(0, total - disabledCount);
  if (statsEl) {
    statsEl.textContent = `${activeCount} / ${total} Active${disabledCount ? ` • ${disabledCount} Disabled` : ''}`;
  }

  const filtered = getFilteredSlashCommands();
  grid.innerHTML = '';

  if (filtered.length === 0) {
    grid.innerHTML = '<div style="color:var(--text-muted); font-size:0.88rem; padding:0.75rem 0;">No commands match your filter.</div>';
    return;
  }

  filtered.forEach((cmd) => {
    const enabled = !disabledCommands.includes(cmd.name);
    const card = document.createElement('div');
    card.style.cssText = `background:rgba(15,23,42,0.86); border:1px solid ${enabled ? 'rgba(0,242,255,0.18)' : 'rgba(239,68,68,0.28)'}; border-radius:12px; padding:0.85rem 1rem; display:flex; align-items:flex-start; justify-content:space-between; gap:0.75rem; opacity:${enabled ? '1' : '0.72'};`;

    const info = document.createElement('div');
    info.style.minWidth = '0';
    info.innerHTML = `
      <div style="display:flex; align-items:center; gap:0.45rem; flex-wrap:wrap; margin-bottom:0.25rem;">
        <code style="color:#00f2ff; font-weight:700; font-size:0.92rem;">/${cmd.name}</code>
        <span style="font-size:0.68rem; padding:2px 7px; border-radius:999px; background:rgba(99,102,241,0.16); color:#a5b4fc; border:1px solid rgba(99,102,241,0.3);">${cmd.category}</span>
      </div>
      <div style="font-size:0.8rem; color:#94a3b8; line-height:1.4;">${cmd.description}</div>
    `;

    const label = document.createElement('label');
    label.className = 'switch';
    label.style.flexShrink = '0';
    const chk = document.createElement('input');
    chk.type = 'checkbox';
    chk.checked = enabled;
    chk.addEventListener('change', () => {
      if (chk.checked) {
        disabledCommands = disabledCommands.filter((n) => n !== cmd.name);
      } else if (!disabledCommands.includes(cmd.name)) {
        disabledCommands.push(cmd.name);
      }
      renderSlashCommandsManager();
      showUnsavedChangesBar();
    });
    const slider = document.createElement('span');
    slider.className = 'slider';
    label.appendChild(chk);
    label.appendChild(slider);

    card.appendChild(info);
    card.appendChild(label);
    grid.appendChild(card);
  });
}

document.getElementById('slash-cmd-search')?.addEventListener('input', renderSlashCommandsManager);
document.getElementById('slash-cmd-category')?.addEventListener('change', renderSlashCommandsManager);
document.getElementById('slash-enable-all-btn')?.addEventListener('click', () => {
  disabledCommands = [];
  renderSlashCommandsManager();
  showUnsavedChangesBar();
});
document.getElementById('slash-disable-filtered-btn')?.addEventListener('click', () => {
  const filtered = getFilteredSlashCommands();
  filtered.forEach((cmd) => {
    if (!disabledCommands.includes(cmd.name)) disabledCommands.push(cmd.name);
  });
  renderSlashCommandsManager();
  showUnsavedChangesBar();
});
renderSlashCommandsManager();
initDashboardServerBuilder(() => selectedGuildId);

// 🔑 License Token + Discord DM 6-Digit Code Activation
(() => {
  const sendBtn = document.getElementById('lic-send-dm-btn');
  const verifyBtn = document.getElementById('lic-verify-btn');
  const verifyRow = document.getElementById('lic-verify-row');
  const statusEl = document.getElementById('lic-status-msg');
  if (!sendBtn || !verifyBtn) return;

  let activeChallenge = '';
  const showLicStatus = (msg, ok = true) => {
    if (!statusEl) return;
    statusEl.style.display = 'block';
    statusEl.style.color = ok ? '#6ee7b7' : '#fca5a5';
    statusEl.textContent = msg;
  };

  sendBtn.addEventListener('click', async () => {
    const userId = document.getElementById('lic-user-id')?.value.trim();
    const licenseToken = document.getElementById('lic-token-input')?.value.trim();
    const targetTier = document.getElementById('lic-tier-select')?.value || 'pro';
    showLicStatus('⏳ Sending 6-digit code to your Discord DMs...', true);
    try {
      const res = await fetch('/api/subscribe-dm', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'send_license_code', userId, licenseToken, targetTier }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error || 'Failed to send DM code');
      activeChallenge = data.challengeToken;
      if (verifyRow) verifyRow.style.display = 'flex';
      showLicStatus(data.message || '📩 Code sent! Check your Discord DMs.', true);
    } catch (e) {
      showLicStatus(`❌ ${e.message}`, false);
    }
  });

  verifyBtn.addEventListener('click', async () => {
    const userId = document.getElementById('lic-user-id')?.value.trim();
    const code = document.getElementById('lic-dm-code')?.value.trim();
    const targetTier = document.getElementById('lic-tier-select')?.value || 'pro';
    try {
      const res = await fetch('/api/subscribe-dm', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'verify_license_code', userId, code, targetTier, challengeToken: activeChallenge }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error || 'Verification failed');
      currentGuildTier = data.unlockedTier || targetTier;
      document.querySelectorAll('#milestone-tier-selector .tier-pill-btn').forEach(b => {
        b.classList.toggle('active', b.getAttribute('data-tier') === currentGuildTier);
      });
      if (typeof updateTierUI === 'function') updateTierUI();
      if (typeof showUnsavedChangesBar === 'function') showUnsavedChangesBar();
      showLicStatus(data.message || `✅ ${currentGuildTier.toUpperCase()} unlocked! Click Save Changes to persist.`, true);
    } catch (e) {
      showLicStatus(`❌ ${e.message}`, false);
    }
  });
})();

// ==========================================
// SUPPORT TICKETS
// ==========================================
function renderSupportTickets() {
  const listEl = document.getElementById('tickets-list');
  if (!listEl) return;
  listEl.innerHTML = '';

  if (openTicketsList.length === 0) {
    listEl.innerHTML = '<div style="color: var(--text-muted); font-size: 0.85rem; font-style: italic; padding: 0.5rem 0;">No active support tickets open right now.</div>';
    return;
  }

  openTicketsList.forEach((ticket, idx) => {
    const item = document.createElement('div');
    item.className = 'ticket-item';
    item.innerHTML = `
      <div>
        <span style="font-weight: 700; color: var(--text-main); font-size: 0.88rem;"># ${ticket.name}</span>
        <span style="color: var(--text-muted); font-size: 0.78rem; margin-left: 0.5rem;">Creator: ${ticket.user}</span>
      </div>
      <button type="button" class="btn-sm btn-secondary" style="color: var(--red); border-color: rgba(239, 68, 68, 0.3);" onclick="closeSupportTicket(${idx})">
        Close Ticket
      </button>
    `;
    listEl.appendChild(item);
  });
}

window.closeSupportTicket = function(idx) {
  openTicketsList.splice(idx, 1);
  renderSupportTickets();
  showUnsavedChangesBar();
};

function changePersonalityPreset() {
  const val = document.getElementById('ai-personality')?.value;
  if (PERSONALITY_PROMPTS[val]) {
    const instructionEl = document.getElementById('system-instruction');
    if (instructionEl) {
      instructionEl.value = PERSONALITY_PROMPTS[val];
      showUnsavedChangesBar();
    }
  }
}

// ==========================================
// THEMES & COLOR PICKERS
// ==========================================
function initDashboardTheme() {
  const savedTheme = localStorage.getItem('krims_dashboard_theme_color') || '#00f2ff';
  applyDashboardTheme(savedTheme);

  const presetContainer = document.getElementById('theme-presets-bar');
  presetContainer?.querySelectorAll('.theme-dot').forEach(btn => {
    btn.addEventListener('click', () => {
      const color = btn.getAttribute('data-color');
      applyDashboardTheme(color);
    });
  });

  const customColorInput = document.getElementById('dash-custom-color');
  customColorInput?.addEventListener('input', (e) => {
    applyDashboardTheme(e.target.value);
  });
}

function applyDashboardTheme(color) {
  if (!color) return;
  document.documentElement.style.setProperty('--cyan', color);
  document.documentElement.style.setProperty('--cyan-glow', `${color}66`);
  localStorage.setItem('krims_dashboard_theme_color', color);

  document.querySelectorAll('#theme-presets-bar .theme-dot').forEach(btn => {
    if (btn.getAttribute('data-color')?.toLowerCase() === color.toLowerCase()) {
      btn.classList.add('active');
    } else {
      btn.classList.remove('active');
    }
  });

  const customColorInput = document.getElementById('dash-custom-color');
  if (customColorInput && customColorInput.value !== color) {
    customColorInput.value = color;
  }
}

function initColorPickers() {
  const primaryInput = document.getElementById('primary-color-picker');
  const rankInput = document.getElementById('rank-color-picker');

  primaryInput?.addEventListener('input', (e) => {
    updateLivePreviews(e.target.value, rankInput ? rankInput.value : '#00f2ff');
    showUnsavedChangesBar();
  });

  rankInput?.addEventListener('input', (e) => {
    updateLivePreviews(primaryInput ? primaryInput.value : '#00f2ff', e.target.value);
    showUnsavedChangesBar();
  });

  document.querySelectorAll('#embed-swatches .swatch-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const color = btn.getAttribute('data-color');
      if (primaryInput) primaryInput.value = color;
      updateLivePreviews(color, rankInput ? rankInput.value : '#00f2ff');
      showUnsavedChangesBar();
    });
  });

  document.querySelectorAll('#rank-swatches .swatch-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const color = btn.getAttribute('data-color');
      if (rankInput) rankInput.value = color;
      updateLivePreviews(primaryInput ? primaryInput.value : '#00f2ff', color);
      showUnsavedChangesBar();
    });
  });
}

// ==========================================
// MILESTONE ROLE REWARDS SYSTEM (Free/Pro/Premium)
// ==========================================
function initMilestoneSystem() {
  renderMilestoneList();
  updateTierUI();

  // Tier pill switching
  document.querySelectorAll('#milestone-tier-selector .tier-pill-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const selectedTier = btn.getAttribute('data-tier');
      if (selectedTier === 'pro') {
        openTiersComingSoonModal(selectedTier);
        return;
      }
      if (selectedTier === 'premium') {
        claimFreeEnterprisePremium();
        return;
      }
      currentGuildTier = 'free';
      document.querySelectorAll('#milestone-tier-selector .tier-pill-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      updateTierUI();
      renderMilestoneList();
      showUnsavedChangesBar();
    });
  });

  // Add milestone button
  document.getElementById('add-milestone-btn')?.addEventListener('click', () => {
    const tier = TIER_CONFIG[currentGuildTier];
    if (currentRoleRewards.length >= tier.maxMilestones) {
      showToast(`⚠️ ${tier.name} limit reached (${tier.maxMilestones} milestones). Upgrade for more!`);
      return;
    }
    openMilestoneModal(null);
  });

  // Save milestone from modal
  document.getElementById('save-milestone-btn')?.addEventListener('click', () => {
    saveMilestoneFromModal();
  });

  // Close milestone modal
  document.getElementById('close-milestone-modal-btn')?.addEventListener('click', closeMilestoneModal);
  document.getElementById('close-milestone-cancel-btn')?.addEventListener('click', closeMilestoneModal);

  // Modal overlay click to close
  document.getElementById('milestone-modal')?.addEventListener('click', (e) => {
    if (e.target.id === 'milestone-modal') closeMilestoneModal();
  });

  // Swatch clicks inside milestone modal
  document.querySelectorAll('#milestone-swatches .swatch-btn').forEach(sw => {
    sw.addEventListener('click', () => {
      const colorInput = document.getElementById('milestone-color');
      if (colorInput) colorInput.value = sw.getAttribute('data-color');
    });
  });
}

function updateTierUI() {
  const tier = TIER_CONFIG[currentGuildTier];
  const badge = document.getElementById('tier-badge-label');
  const quota = document.getElementById('tier-quota-text');
  const summary = document.getElementById('tier-perk-summary');
  const addBtn = document.getElementById('add-milestone-btn');
  const hint = document.getElementById('tier-upgrade-hint');

  if (badge) {
    badge.textContent = tier.name.toUpperCase();
    badge.className = `tier-badge-label ${tier.badgeClass}`;
  }
  if (quota) {
    const max = tier.maxMilestones === Infinity ? '∞' : tier.maxMilestones;
    quota.textContent = `${currentRoleRewards.length} / ${max} Milestones Configured`;
  }
  if (summary) summary.textContent = tier.summary;
  if (addBtn) {
    addBtn.disabled = currentRoleRewards.length >= tier.maxMilestones;
  }
  if (hint) {
    hint.style.display = currentGuildTier === 'premium' ? 'none' : 'inline';
  }

  // Lock/unlock pro and premium features in modal
  const proBox = document.getElementById('milestone-pro-box');
  const premBox = document.getElementById('milestone-premium-box');
  const proLockMsg = document.getElementById('pro-feature-locked-msg');
  const premLockMsg = document.getElementById('premium-feature-locked-msg');
  const stackCheck = document.getElementById('milestone-stack-roles');
  const dmCheck = document.getElementById('milestone-dm-notify');
  const xpBoost = document.getElementById('milestone-xp-boost');

  if (proBox) proBox.style.opacity = tier.canStack ? '1' : '0.5';
  if (stackCheck) stackCheck.disabled = !tier.canStack;
  if (proLockMsg) proLockMsg.style.display = tier.canStack ? 'none' : 'block';

  if (premBox) premBox.style.opacity = tier.canDMNotify ? '1' : '0.5';
  if (dmCheck) dmCheck.disabled = !tier.canDMNotify;
  if (xpBoost) xpBoost.disabled = !tier.canBoostXP;
  if (premLockMsg) premLockMsg.style.display = tier.canDMNotify ? 'none' : 'block';
}

function renderMilestoneList() {
  const list = document.getElementById('role-rewards-list');
  if (!list) return;
  list.innerHTML = '';

  if (currentRoleRewards.length === 0) {
    list.innerHTML = '<div style="color: var(--text-muted); font-size: 0.85rem; font-style: italic; padding: 0.5rem 0;">No milestone rewards configured yet. Click "Add Milestone" to start!</div>';
    return;
  }

  const sorted = [...currentRoleRewards].sort((a, b) => a.level - b.level);
  sorted.forEach(reward => {
    const item = document.createElement('div');
    item.className = 'role-reward-item';
    const perkBadges = [];
    if (reward.stack && TIER_CONFIG[currentGuildTier].canStack) perkBadges.push('<span class="reward-perk-badge perk-stack">Stacking</span>');
    if (reward.dmNotify && TIER_CONFIG[currentGuildTier].canDMNotify) perkBadges.push('<span class="reward-perk-badge perk-dm">DM Alert</span>');
    if (reward.xpBoost && reward.xpBoost !== '1.0x' && TIER_CONFIG[currentGuildTier].canBoostXP) perkBadges.push(`<span class="reward-perk-badge perk-xp">${reward.xpBoost} XP</span>`);

    item.innerHTML = `
      <div style="display: flex; align-items: center; gap: 12px; flex: 1; min-width: 0;">
        <span style="font-size: 1.3rem;">${reward.icon}</span>
        <div style="min-width: 0;">
          <div style="font-weight: 800; font-size: 0.88rem; color: ${reward.color};">${reward.name}</div>
          <div style="font-size: 0.75rem; color: var(--text-dim);">Level ${reward.level} • Auto-granted ${perkBadges.join(' ')}</div>
        </div>
      </div>
      <div style="display: flex; gap: 6px; flex-shrink: 0;">
        <button type="button" class="btn-sm btn-secondary milestone-edit-btn" data-id="${reward.id}" style="font-size: 0.75rem;">✏️ Edit</button>
        <button type="button" class="btn-sm btn-secondary milestone-delete-btn" data-id="${reward.id}" style="color: var(--red); border-color: rgba(239,68,68,0.3); font-size: 0.75rem;">✕</button>
      </div>
    `;
    list.appendChild(item);
  });

  // Bind edit/delete
  list.querySelectorAll('.milestone-edit-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const r = currentRoleRewards.find(rr => rr.id === btn.dataset.id);
      if (r) openMilestoneModal(r);
    });
  });
  list.querySelectorAll('.milestone-delete-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      currentRoleRewards = currentRoleRewards.filter(rr => rr.id !== btn.dataset.id);
      renderMilestoneList();
      updateTierUI();
      showUnsavedChangesBar();
    });
  });
}

function openMilestoneModal(reward) {
  const modal = document.getElementById('milestone-modal');
  if (!modal) return;

  const title = document.getElementById('milestone-modal-title');
  const editId = document.getElementById('milestone-edit-id');
  const levelIn = document.getElementById('milestone-level');
  const nameIn = document.getElementById('milestone-role-name');
  const iconIn = document.getElementById('milestone-icon');
  const colorIn = document.getElementById('milestone-color');
  const stackIn = document.getElementById('milestone-stack-roles');
  const dmIn = document.getElementById('milestone-dm-notify');
  const xpIn = document.getElementById('milestone-xp-boost');

  if (reward) {
    if (title) title.textContent = '✏️ Edit Milestone Role Reward';
    if (editId) editId.value = reward.id;
    if (levelIn) levelIn.value = reward.level;
    if (nameIn) nameIn.value = reward.name;
    if (iconIn) iconIn.value = reward.icon;
    if (colorIn) colorIn.value = reward.color;
    if (stackIn) stackIn.checked = reward.stack;
    if (dmIn) dmIn.checked = reward.dmNotify;
    if (xpIn) xpIn.value = reward.xpBoost || '1.0x';
  } else {
    if (title) title.textContent = '🏆 Configure Milestone Role Reward';
    if (editId) editId.value = '';
    if (levelIn) levelIn.value = 10;
    if (nameIn) nameIn.value = '';
    if (iconIn) iconIn.value = '⚡';
    if (colorIn) colorIn.value = '#00f2ff';
    if (stackIn) stackIn.checked = true;
    if (dmIn) dmIn.checked = false;
    if (xpIn) xpIn.value = '1.0x';
  }

  updateTierUI();
  modal.style.display = 'flex';
}

function closeMilestoneModal() {
  const modal = document.getElementById('milestone-modal');
  if (modal) modal.style.display = 'none';
}

function saveMilestoneFromModal() {
  const editId = document.getElementById('milestone-edit-id')?.value;
  const level = parseInt(document.getElementById('milestone-level')?.value) || 10;
  const name = document.getElementById('milestone-role-name')?.value.trim();
  const icon = document.getElementById('milestone-icon')?.value || '⚡';
  const color = document.getElementById('milestone-color')?.value || '#00f2ff';
  const stack = document.getElementById('milestone-stack-roles')?.checked ?? true;
  const dmNotify = document.getElementById('milestone-dm-notify')?.checked ?? false;
  const xpBoost = document.getElementById('milestone-xp-boost')?.value || '1.0x';

  if (!name) {
    showToast('⚠️ Please enter a role name!');
    return;
  }

  if (editId) {
    const idx = currentRoleRewards.findIndex(r => r.id === editId);
    if (idx !== -1) {
      currentRoleRewards[idx] = { ...currentRoleRewards[idx], level, name, icon, color, stack, dmNotify, xpBoost };
    }
  } else {
    const newId = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    currentRoleRewards.push({ id: newId, level, name, icon, color, stack, dmNotify, xpBoost });
  }

  closeMilestoneModal();
  renderMilestoneList();
  updateTierUI();
  showUnsavedChangesBar();
  showToast('🏆 Milestone saved!');
}

// ==========================================
// SERVER ECONOMY & CUSTOM STORE SYSTEM
// ==========================================
function initEconomySystem() {
  renderStoreItems();
  updateEcoLabels();
  updateEcoMasterUI();

  // Master switch
  document.getElementById('toggle-economy-master')?.addEventListener('change', () => {
    updateEcoMasterUI();
    showUnsavedChangesBar();
  });

  // Currency symbol & name dynamic syncing
  document.getElementById('eco-currency-symbol')?.addEventListener('input', () => {
    updateEcoLabels();
    renderStoreItems();
    showUnsavedChangesBar();
  });

  document.getElementById('eco-currency-name')?.addEventListener('input', () => {
    updateEcoLabels();
    showUnsavedChangesBar();
  });

  document.getElementById('eco-require-approval')?.addEventListener('change', () => {
    showUnsavedChangesBar();
  });

  // Add shop item button
  document.getElementById('add-store-item-btn')?.addEventListener('click', () => {
    openStoreItemModal(null);
  });

  // Modal close buttons
  document.getElementById('close-store-modal-btn')?.addEventListener('click', closeStoreItemModal);
  document.getElementById('close-store-cancel-btn')?.addEventListener('click', closeStoreItemModal);

  // Overlay click to close
  document.getElementById('modal-store-item')?.addEventListener('click', (e) => {
    if (e.target.id === 'modal-store-item') closeStoreItemModal();
  });

  // Save item from modal
  document.getElementById('save-store-item-btn')?.addEventListener('click', saveStoreItemFromModal);
}

function updateEcoMasterUI() {
  const isEnabled = document.getElementById('toggle-economy-master')?.checked ?? true;
  const banner = document.getElementById('eco-disabled-banner');
  const container = document.getElementById('eco-controls-container');

  if (banner) banner.style.display = isEnabled ? 'none' : 'flex';
  if (container) {
    container.style.opacity = isEnabled ? '1' : '0.4';
    container.style.pointerEvents = isEnabled ? 'auto' : 'none';
  }
}

function updateEcoLabels() {
  const sym = document.getElementById('eco-currency-symbol')?.value.trim() || '🪙';
  const name = document.getElementById('eco-currency-name')?.value.trim() || 'Coins';

  // Update all unit labels
  const unitLabels = document.querySelectorAll('#tab-economy .eco-unit-label');
  if (unitLabels.length >= 4) {
    unitLabels[0].textContent = `${sym} / msg`;
    unitLabels[1].textContent = `${sym} / 5 min`;
    unitLabels[2].textContent = `${sym} / day`;
    unitLabels[3].textContent = `${sym} max bet`;
  }

  // Update modal label & symbol
  const modalSym = document.getElementById('store-modal-currency-symbol');
  const modalName = document.getElementById('store-modal-currency-label');
  if (modalSym) modalSym.textContent = sym;
  if (modalName) modalName.textContent = name;

  // Update sidebar badge
  const sidebarBadge = document.getElementById('sidebar-eco-badge');
  if (sidebarBadge) sidebarBadge.textContent = sym;
}

function renderStoreItems() {
  const grid = document.getElementById('store-items-grid');
  if (!grid) return;
  grid.innerHTML = '';

  const sym = document.getElementById('eco-currency-symbol')?.value.trim() || '🪙';

  if (!currentStoreItems || currentStoreItems.length === 0) {
    grid.innerHTML = '<div style="grid-column: 1 / -1; color: var(--text-muted); font-size: 0.85rem; font-style: italic; padding: 1rem 0;">No store items configured yet. Click "➕ Add Shop Item" to create your first server perk!</div>';
    return;
  }

  currentStoreItems.forEach(item => {
    const card = document.createElement('div');
    card.className = 'role-reward-item';
    card.style.cssText = 'flex-direction: column; align-items: stretch; gap: 8px; position: relative; border-radius: 8px; background: rgba(255, 255, 255, 0.03); border: 1px solid var(--border-color); padding: 12px;';

    const isApproval = item.delivery === 'owner_approval';
    const badgeHtml = isApproval
      ? '<span style="font-size: 0.7rem; font-weight: 700; color: #fbbf24; background: rgba(245, 158, 11, 0.15); border: 1px solid rgba(245, 158, 11, 0.35); padding: 2px 8px; border-radius: 999px; align-self: flex-start; display: inline-flex; align-items: center; gap: 4px;">👑 Owner Approval</span>'
      : '<span class="reward-auto-badge" style="align-self: flex-start;">⚡ Instant Delivery</span>';

    card.innerHTML = `
      <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 8px;">
        <span style="font-weight: 800; font-size: 0.92rem; color: #fff; word-break: break-word;">${item.name}</span>
        <span style="font-weight: 800; color: #f59e0b; font-size: 0.9rem; white-space: nowrap;">${Number(item.price).toLocaleString()} ${sym}</span>
      </div>
      <span style="font-size: 0.78rem; color: var(--text-dim); line-height: 1.35;">${item.description || 'No description provided.'}</span>
      <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 4px; padding-top: 6px; border-top: 1px solid rgba(255, 255, 255, 0.05);">
        ${badgeHtml}
        <div style="display: flex; gap: 6px;">
          <button type="button" class="btn-sm btn-secondary store-item-edit-btn" data-id="${item.id}" style="font-size: 0.72rem; padding: 2px 8px;">✏️ Edit</button>
          <button type="button" class="btn-sm btn-secondary store-item-del-btn" data-id="${item.id}" style="color: var(--red); border-color: rgba(239,68,68,0.3); font-size: 0.72rem; padding: 2px 8px;">✕</button>
        </div>
      </div>
    `;

    grid.appendChild(card);
  });

  // Bind edit & delete buttons
  grid.querySelectorAll('.store-item-edit-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const item = currentStoreItems.find(i => i.id === btn.dataset.id);
      if (item) openStoreItemModal(item);
    });
  });

  grid.querySelectorAll('.store-item-del-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      currentStoreItems = currentStoreItems.filter(i => i.id !== btn.dataset.id);
      renderStoreItems();
      showUnsavedChangesBar();
      showToast('🗑️ Item removed from shop catalog');
    });
  });
}

function openStoreItemModal(item = null) {
  const modal = document.getElementById('modal-store-item');
  if (!modal) return;

  const titleEl = document.getElementById('store-modal-title');
  const editIdEl = document.getElementById('store-item-edit-id');
  const nameEl = document.getElementById('store-item-name');
  const priceEl = document.getElementById('store-item-price');
  const descEl = document.getElementById('store-item-desc');
  const deliveryEl = document.getElementById('store-item-delivery');

  updateEcoLabels();

  if (item) {
    if (titleEl) titleEl.textContent = '✏️ Edit Shop Item';
    if (editIdEl) editIdEl.value = item.id;
    if (nameEl) nameEl.value = item.name;
    if (priceEl) priceEl.value = item.price;
    if (descEl) descEl.value = item.description || '';
    if (deliveryEl) deliveryEl.value = item.delivery || 'owner_approval';
  } else {
    if (titleEl) titleEl.textContent = '🛍️ Configure Custom Shop Item';
    if (editIdEl) editIdEl.value = '';
    if (nameEl) nameEl.value = '';
    if (priceEl) priceEl.value = 5000;
    if (descEl) descEl.value = '';
    if (deliveryEl) deliveryEl.value = 'owner_approval';
  }

  modal.style.display = 'flex';
}

function closeStoreItemModal() {
  const modal = document.getElementById('modal-store-item');
  if (modal) modal.style.display = 'none';
}

function saveStoreItemFromModal() {
  const editId = document.getElementById('store-item-edit-id')?.value;
  const name = document.getElementById('store-item-name')?.value.trim();
  const price = parseInt(document.getElementById('store-item-price')?.value) || 1000;
  const description = document.getElementById('store-item-desc')?.value.trim();
  const delivery = document.getElementById('store-item-delivery')?.value || 'owner_approval';

  if (!name) {
    showToast('⚠️ Please enter an item name!');
    return;
  }

  if (editId) {
    const idx = currentStoreItems.findIndex(i => i.id === editId);
    if (idx !== -1) {
      currentStoreItems[idx] = { ...currentStoreItems[idx], name, price, description, delivery };
    }
  } else {
    const newId = 'item_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
    currentStoreItems.push({ id: newId, name, price, description, delivery });
  }

  closeStoreItemModal();
  renderStoreItems();
  showUnsavedChangesBar();
  showToast('🛍️ Shop item saved successfully!');
}

// ==========================================
// REACTION ROLES & ONBOARDING SYSTEM
// ==========================================
function initReactionRolesSystem() {
  renderReactionRolesGrid();
  syncReactionRolePreview();

  // Live preview sync for title/desc inputs
  document.getElementById('reaction-role-title')?.addEventListener('input', syncReactionRolePreview);
  document.getElementById('reaction-role-desc')?.addEventListener('input', syncReactionRolePreview);

  // Add new reaction role
  document.getElementById('add-reaction-role-btn')?.addEventListener('click', () => {
    const newId = 'rr_' + Date.now().toString(36);
    currentReactionRoles.push({ id: newId, emoji: '🎮', label: 'New Role', color: '#00f2ff', style: 'PRIMARY' });
    renderReactionRolesGrid();
    syncReactionRolePreview();
    showUnsavedChangesBar();
  });

  // Deploy button
  document.getElementById('deploy-reaction-roles-btn')?.addEventListener('click', () => {
    showToast('🚀 Reaction role message deployed to Discord! (Demo Mode)');
  });
}

function renderReactionRolesGrid() {
  const grid = document.getElementById('reaction-roles-grid');
  if (!grid) return;
  grid.innerHTML = '';

  currentReactionRoles.forEach(role => {
    const card = document.createElement('div');
    card.className = 'role-reward-item';
    card.style.cssText = 'flex-direction: column; align-items: stretch; gap: 8px;';
    card.innerHTML = `
      <div style="display: flex; justify-content: space-between; align-items: center;">
        <div style="display: flex; align-items: center; gap: 8px;">
          <span style="font-size: 1.2rem;">${role.emoji}</span>
          <input type="text" class="form-input rr-label-input" data-id="${role.id}" value="${role.label}" style="max-width: 160px; font-weight: 700; font-size: 0.85rem; padding: 4px 8px;">
        </div>
        <button type="button" class="btn-sm btn-secondary rr-delete-btn" data-id="${role.id}" style="color: var(--red); border-color: rgba(239,68,68,0.3); font-size: 0.72rem;">✕</button>
      </div>
      <div style="display: flex; gap: 8px; align-items: center;">
        <select class="form-select rr-emoji-select" data-id="${role.id}" style="max-width: 60px; font-size: 1rem; text-align: center; padding: 2px 4px;">
          <option value="☕" ${role.emoji === '☕' ? 'selected' : ''}>☕</option>
          <option value="🪨" ${role.emoji === '🪨' ? 'selected' : ''}>🪨</option>
          <option value="⚔️" ${role.emoji === '⚔️' ? 'selected' : ''}>⚔️</option>
          <option value="🏗️" ${role.emoji === '🏗️' ? 'selected' : ''}>🏗️</option>
          <option value="🔔" ${role.emoji === '🔔' ? 'selected' : ''}>🔔</option>
          <option value="📢" ${role.emoji === '📢' ? 'selected' : ''}>📢</option>
          <option value="🎮" ${role.emoji === '🎮' ? 'selected' : ''}>🎮</option>
          <option value="🎯" ${role.emoji === '🎯' ? 'selected' : ''}>🎯</option>
          <option value="🛡️" ${role.emoji === '🛡️' ? 'selected' : ''}>🛡️</option>
          <option value="💎" ${role.emoji === '💎' ? 'selected' : ''}>💎</option>
        </select>
        <select class="form-select rr-style-select" data-id="${role.id}" style="max-width: 120px; font-size: 0.78rem; padding: 4px 6px;">
          <option value="PRIMARY" ${role.style === 'PRIMARY' ? 'selected' : ''}>Blurple</option>
          <option value="SECONDARY" ${role.style === 'SECONDARY' ? 'selected' : ''}>Gray</option>
          <option value="SUCCESS" ${role.style === 'SUCCESS' ? 'selected' : ''}>Green</option>
          <option value="DANGER" ${role.style === 'DANGER' ? 'selected' : ''}>Red</option>
        </select>
      </div>
    `;
    grid.appendChild(card);
  });

  // Bind inputs
  grid.querySelectorAll('.rr-label-input').forEach(inp => {
    inp.addEventListener('input', () => {
      const r = currentReactionRoles.find(rr => rr.id === inp.dataset.id);
      if (r) { r.label = inp.value; syncReactionRolePreview(); showUnsavedChangesBar(); }
    });
  });
  grid.querySelectorAll('.rr-emoji-select').forEach(sel => {
    sel.addEventListener('change', () => {
      const r = currentReactionRoles.find(rr => rr.id === sel.dataset.id);
      if (r) { r.emoji = sel.value; renderReactionRolesGrid(); syncReactionRolePreview(); showUnsavedChangesBar(); }
    });
  });
  grid.querySelectorAll('.rr-style-select').forEach(sel => {
    sel.addEventListener('change', () => {
      const r = currentReactionRoles.find(rr => rr.id === sel.dataset.id);
      if (r) { r.style = sel.value; syncReactionRolePreview(); showUnsavedChangesBar(); }
    });
  });
  grid.querySelectorAll('.rr-delete-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      currentReactionRoles = currentReactionRoles.filter(rr => rr.id !== btn.dataset.id);
      renderReactionRolesGrid();
      syncReactionRolePreview();
      showUnsavedChangesBar();
    });
  });
}

function syncReactionRolePreview() {
  const previewTitle = document.getElementById('preview-rr-title');
  const previewDesc = document.getElementById('preview-rr-desc');
  const previewBtns = document.getElementById('preview-rr-buttons');

  const titleInput = document.getElementById('reaction-role-title');
  const descInput = document.getElementById('reaction-role-desc');

  if (previewTitle && titleInput) previewTitle.textContent = titleInput.value || 'Role Selection';
  if (previewDesc && descInput) previewDesc.textContent = descInput.value || 'Click the buttons below to assign your roles!';

  if (previewBtns) {
    previewBtns.innerHTML = '';
    const styleColors = { PRIMARY: '#5865F2', SECONDARY: '#4f545c', SUCCESS: '#3ba55c', DANGER: '#ed4245' };
    currentReactionRoles.forEach(role => {
      const btn = document.createElement('button');
      btn.style.cssText = `background: ${styleColors[role.style] || '#5865F2'}; color: #fff; border: none; padding: 6px 14px; border-radius: 3px; font-size: 0.8rem; font-weight: 600; cursor: default; display: inline-flex; align-items: center; gap: 5px;`;
      btn.innerHTML = `${role.emoji} ${role.label}`;
      previewBtns.appendChild(btn);
    });
  }
}

// ==========================================
// WELCOME CARD DESIGNER (Live Preview)
// ==========================================
// 🖼️ AUTHENTIC HUD WELCOME CARD DESIGNER (v6.0)
// ==========================================
function initWelcomeCardDesigner() {
  const themeSelect = document.getElementById('welcome-card-theme');
  const headingInput = document.getElementById('welcome-card-heading');
  const subInput = document.getElementById('welcome-card-sub');
  const glowCheck = document.getElementById('welcome-avatar-glow');
  const canvas = document.getElementById('welcome-canvas-mock');
  const previewTitle = document.getElementById('welcome-preview-title');
  const previewCounter = document.getElementById('welcome-preview-counter');
  const avatarHalo = document.getElementById('welcome-avatar-halo');
  const systemTag = document.getElementById('welcome-preview-system-tag');
  const usernameTag = document.getElementById('welcome-preview-username');
  const corners = document.querySelectorAll('.hud-corner');

  const themeStyles = {
    'cyber-cyan': {
      bg: 'radial-gradient(circle at 85% 30%, rgba(0, 242, 255, 0.12) 0%, transparent 60%), linear-gradient(135deg, #090e18 0%, #03060c 100%)',
      borderColor: 'rgba(0, 242, 255, 0.45)',
      accent: '#00f2ff',
      glow: 'rgba(0, 242, 255, 0.6)',
      tagColor: '#00f2ff',
      badgeBg: 'rgba(0, 242, 255, 0.12)',
      badgeBorder: 'rgba(0, 242, 255, 0.4)'
    },
    'ksmp-space': {
      bg: 'radial-gradient(circle at 85% 30%, rgba(139, 92, 246, 0.18) 0%, transparent 60%), linear-gradient(135deg, #130a24 0%, #06020c 100%)',
      borderColor: 'rgba(139, 92, 246, 0.45)',
      accent: '#c084fc',
      glow: 'rgba(139, 92, 246, 0.65)',
      tagColor: '#a855f7',
      badgeBg: 'rgba(139, 92, 246, 0.15)',
      badgeBorder: 'rgba(139, 92, 246, 0.4)'
    },
    'matrix-green': {
      bg: 'radial-gradient(circle at 85% 30%, rgba(16, 185, 129, 0.15) 0%, transparent 60%), linear-gradient(135deg, #051810 0%, #020905 100%)',
      borderColor: 'rgba(16, 185, 129, 0.45)',
      accent: '#34d399',
      glow: 'rgba(16, 185, 129, 0.65)',
      tagColor: '#10b981',
      badgeBg: 'rgba(16, 185, 129, 0.15)',
      badgeBorder: 'rgba(16, 185, 129, 0.4)'
    },
    'crimson-red': {
      bg: 'radial-gradient(circle at 85% 30%, rgba(239, 68, 68, 0.18) 0%, transparent 60%), linear-gradient(135deg, #200808 0%, #090202 100%)',
      borderColor: 'rgba(239, 68, 68, 0.45)',
      accent: '#f87171',
      glow: 'rgba(239, 68, 68, 0.65)',
      tagColor: '#ef4444',
      badgeBg: 'rgba(239, 68, 68, 0.15)',
      badgeBorder: 'rgba(239, 68, 68, 0.4)'
    },
    'obsidian-dark': {
      bg: 'radial-gradient(circle at 85% 30%, rgba(245, 158, 11, 0.1) 0%, transparent 60%), linear-gradient(135deg, #141416 0%, #080809 100%)',
      borderColor: 'rgba(245, 158, 11, 0.4)',
      accent: '#fbbf24',
      glow: 'rgba(245, 158, 11, 0.55)',
      tagColor: '#f59e0b',
      badgeBg: 'rgba(245, 158, 11, 0.12)',
      badgeBorder: 'rgba(245, 158, 11, 0.4)'
    }
  };

  function updateWelcomePreview() {
    const theme = themeSelect?.value || 'cyber-cyan';
    const style = themeStyles[theme] || themeStyles['cyber-cyan'];

    if (canvas) {
      canvas.style.background = style.bg;
      canvas.style.borderColor = style.borderColor;
      canvas.style.boxShadow = `0 16px 40px rgba(0, 0, 0, 0.7), inset 0 0 24px ${style.badgeBg}`;
    }

    if (previewTitle) {
      previewTitle.textContent = (headingInput?.value || 'WELCOME TO KSMP').toUpperCase();
      previewTitle.style.textShadow = `0 0 12px ${style.glow}`;
    }

    if (usernameTag) {
      usernameTag.style.color = style.accent;
    }

    if (systemTag) {
      systemTag.style.color = style.tagColor;
    }

    if (previewCounter) {
      const rawSub = subInput?.value || 'You are our #{count}th Member!';
      const match = rawSub.match(/#\{count\}/) || rawSub.includes('{count}');
      if (match) {
        previewCounter.textContent = rawSub.replace('{count}', '1,248');
      } else {
        previewCounter.textContent = rawSub;
      }
      previewCounter.style.background = style.badgeBg;
      previewCounter.style.borderColor = style.badgeBorder;
      previewCounter.style.color = style.accent;
    }

    if (avatarHalo) {
      const showGlow = glowCheck?.checked ?? true;
      avatarHalo.style.display = showGlow ? 'block' : 'none';
      avatarHalo.style.borderColor = style.accent;
      avatarHalo.style.boxShadow = showGlow ? `0 0 16px ${style.glow}, inset 0 0 10px ${style.badgeBg}` : 'none';
    }

    corners.forEach(c => {
      c.style.borderColor = style.accent;
    });
  }

  themeSelect?.addEventListener('change', updateWelcomePreview);
  headingInput?.addEventListener('input', updateWelcomePreview);
  subInput?.addEventListener('input', updateWelcomePreview);
  glowCheck?.addEventListener('change', updateWelcomePreview);

  updateWelcomePreview();
}

function setGuildColors(primaryColor = '#00f2ff', rankColor = '#00f2ff') {
  const primaryInput = document.getElementById('primary-color-picker');
  const rankInput = document.getElementById('rank-color-picker');

  if (primaryInput) primaryInput.value = primaryColor;
  if (rankInput) rankInput.value = rankColor;

  updateLivePreviews(primaryColor, rankColor);
}

function updateLivePreviews(primaryColor, rankColor) {
  const embedHex = document.getElementById('embed-color-hex');
  const rankHex = document.getElementById('rank-color-hex');
  if (embedHex) embedHex.innerText = primaryColor.toUpperCase();
  if (rankHex) rankHex.innerText = rankColor.toUpperCase();

  // Discord Embed Preview
  const embedPreview = document.getElementById('discord-embed-preview');
  const embedTitle = document.getElementById('preview-embed-title');
  if (embedPreview) embedPreview.style.borderLeftColor = primaryColor;
  if (embedTitle) embedTitle.style.color = primaryColor;

  // Discord Rank Card Preview
  const avatarMock = document.getElementById('rank-avatar-mock');
  const rankTag = document.getElementById('rank-tag-mock');
  const rankFill = document.getElementById('rank-bar-fill');
  const rankXp = document.getElementById('rank-xp-mock');

  if (avatarMock) {
    avatarMock.style.borderColor = rankColor;
    avatarMock.style.boxShadow = `0 0 14px ${rankColor}80`;
  }
  if (rankTag) rankTag.style.color = rankColor;
  if (rankXp) rankXp.style.color = rankColor;
  if (rankFill) {
    rankFill.style.background = `linear-gradient(90deg, ${primaryColor}, ${rankColor})`;
    rankFill.style.boxShadow = `0 0 8px ${rankColor}99`;
  }
}

function logout() {
  localStorage.removeItem('discord_access_token');
  localStorage.removeItem('krims_discord_user');
  localStorage.removeItem('demo_mode_active');
  document.body.classList.remove('in-dashboard');
  isDemo = false;
  selectedGuildId = null;

  // Close mobile drawer if open
  const sidebar = document.getElementById('sidebar');
  const backdrop = document.getElementById('sidebar-backdrop');
  if (sidebar) sidebar.classList.remove('open');
  if (backdrop) backdrop.classList.remove('active');
  document.body.classList.remove('sidebar-drawer-open');

  document.getElementById('header-profile').style.display = 'none';
  const topLoginBtn = document.getElementById('top-nav-login-btn');
  if (topLoginBtn) topLoginBtn.style.display = 'inline-flex';
  const loginBtnSpan = document.querySelector('#login-btn span');
  if (loginBtnSpan) loginBtnSpan.textContent = 'Login with Discord (OAuth2)';
  document.getElementById('dashboard-screen').style.display = 'none';
  document.getElementById('header-server-pill').style.display = 'none';
  document.getElementById('login-screen').style.display = 'flex';
  
  const bottomFooter = document.querySelector('.bottom-footer');
  if (bottomFooter) bottomFooter.style.display = 'none';
  
  
  const quickLinks = document.getElementById('dash-quick-links');
  if (quickLinks) quickLinks.style.display = 'none';

  const notifymeLinks = document.getElementById('notifyme-top-links');
  if (notifymeLinks) notifymeLinks.style.display = 'flex';

  window.scrollTo({ top: 0, behavior: 'smooth' });
  showToast('Logged out successfully.');
}
window.logout = logout;

// ==========================================
// PROFESSIONAL SESSION IDLE / EXPIRY GUARD
// ==========================================
const SESSION_IDLE_LIMIT_MS = 60 * 60 * 1000; // 60 minutes idle timeout
let lastActivityTs = Date.now();
let sessionExpiredShown = false;

function showSessionExpiredModal(reason = 'Your dashboard session timed out due to inactivity.') {
  if (sessionExpiredShown) return;
  sessionExpiredShown = true;

  localStorage.removeItem('discord_access_token');
  localStorage.removeItem('krims_discord_user');

  const existing = document.getElementById('krims-session-expired-modal');
  if (existing) {
    existing.style.display = 'flex';
    return;
  }

  const overlay = document.createElement('div');
  overlay.id = 'krims-session-expired-modal';
  overlay.style.cssText =
    'position:fixed;inset:0;z-index:99999;background:rgba(5,8,17,0.86);backdrop-filter:blur(10px);display:flex;align-items:center;justify-content:center;padding:20px;';
  overlay.innerHTML = `
    <div style="max-width:440px;width:100%;background:#0d1220;border:1px solid rgba(0,242,255,0.35);border-radius:16px;padding:28px;text-align:center;box-shadow:0 24px 60px rgba(0,0,0,0.65);">
      <div style="font-size:2rem;margin-bottom:10px;">🔒</div>
      <h3 style="color:#fff;font-size:1.25rem;font-weight:800;margin-bottom:8px;">Session Timed Out</h3>
      <p style="color:#94a3b8;font-size:0.92rem;line-height:1.55;margin-bottom:22px;">${reason}</p>
      <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;">
        <button id="session-relogin-btn" style="padding:10px 18px;border-radius:10px;border:none;cursor:pointer;font-weight:700;background:linear-gradient(135deg,#00f2ff,#3b82f6);color:#050811;">Reconnect Discord</button>
        <button id="session-home-btn" style="padding:10px 18px;border-radius:10px;border:1px solid rgba(255,255,255,0.16);cursor:pointer;font-weight:700;background:rgba(255,255,255,0.06);color:#fff;">Return Home</button>
      </div>
    </div>
  `;
  document.body.appendChild(overlay);

  document.getElementById('session-relogin-btn')?.addEventListener('click', () => {
    overlay.remove();
    sessionExpiredShown = false;
    loginWithDiscord();
  });
  document.getElementById('session-home-btn')?.addEventListener('click', () => {
    overlay.remove();
    sessionExpiredShown = false;
    logout();
  });
}

['mousemove', 'keydown', 'click', 'scroll', 'touchstart'].forEach((evt) => {
  window.addEventListener(evt, () => { lastActivityTs = Date.now(); }, { passive: true });
});

setInterval(() => {
  if (!document.body.classList.contains('in-dashboard')) return;
  if (Date.now() - lastActivityTs >= SESSION_IDLE_LIMIT_MS) {
    showSessionExpiredModal('You have been inactive for 60 minutes. Please reconnect your Discord account to continue.');
  }
}, 60 * 1000);

// ==========================================
// CUSTOM BOT PERSONALIZER (BYOT & MADE BY US)
// ==========================================
function initCustomBotPersonalizer() {
  const tokenInput = document.getElementById('custom-bot-token');
  const toggleBtn = document.getElementById('toggle-token-visibility');
  const deployBtn = document.getElementById('btn-deploy-custom-bot');
  const resultBox = document.getElementById('custom-bot-result');
  const botAvatarImg = document.getElementById('deployed-bot-avatar');
  const botNameEl = document.getElementById('deployed-bot-name');
  const inviteBtn = document.getElementById('deployed-bot-invite-btn');

  if (toggleBtn && tokenInput) {
    toggleBtn.addEventListener('click', () => {
      if (tokenInput.type === 'password') {
        tokenInput.type = 'text';
        toggleBtn.textContent = '🔒';
      } else {
        tokenInput.type = 'password';
        toggleBtn.textContent = '👁️';
      }
    });
  }

  if (deployBtn) {
    deployBtn.addEventListener('click', async () => {
      const token = (tokenInput ? tokenInput.value : '').trim();
      const botName = (document.getElementById('custom-bot-name')?.value || '').trim();
      const aiPersona = (document.getElementById('custom-bot-persona')?.value || '').trim();
      const activityName = (document.getElementById('custom-bot-activity')?.value || '').trim();

      if (!token) {
        showToast('⚠️ Please enter your Discord Bot Token!', 'warning');
        if (tokenInput) tokenInput.focus();
        return;
      }

      deployBtn.disabled = true;
      deployBtn.innerHTML = '<span>⏳ Validating & Connecting to Discord...</span>';

      try {
        const res = await fetch('/api/custom-bots', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            token,
            guildId: selectedGuildId || 'global',
            botName,
            aiPersona,
            activityName
          })
        });

        const data = await res.json();

        if (!res.ok) {
          throw new Error(data.error || 'Failed to connect bot.');
        }

        showToast(`🎉 Bot "${data.botUser?.username || 'Custom Bot'}" connected successfully!`, 'success');

        if (resultBox) {
          resultBox.style.display = 'block';
          if (botAvatarImg) {
            botAvatarImg.src = data.botUser?.avatar || '/logo.png';
          }
          if (botNameEl) {
            botNameEl.textContent = `Connected: ${data.botUser?.username || 'Custom Bot'} (Slot #${data.founderSlotAssigned || '91'})`;
          }
          if (inviteBtn) {
            inviteBtn.href = data.inviteUrl || '#';
          }
          const portalBtn = document.getElementById('deployed-bot-portal-btn');
          if (portalBtn && data.botUser?.id) {
            portalBtn.href = `/custombot/${data.botUser.id}`;
          }
        }

        // Update progress counter
        const claimedEl = document.getElementById('founder-claimed-slots');
        const progressBar = document.getElementById('founder-progress-bar');
        updateFounderSlotUI(data.founderSlotAssigned || (Number(document.getElementById('founder-claimed-slots')?.textContent || 91) + 1));

      } catch (err) {
        console.error('Bot deploy error:', err);
        showToast(`❌ ${err.message}`, 'error');
      } finally {
        deployBtn.disabled = false;
        deployBtn.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z"></path><path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z"></path><path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0"></path><path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5"></path></svg><span>Deploy Bot to Krims Cloud</span>';
      }
    });
  }
}

// Welcome Guide, Rules ("I Agree") & Role Picker Builder
(() => {
  const guideInput = document.getElementById('wg-guide-input');
  const rulesInput = document.getElementById('wg-rules-input');
  const rolesInput = document.getElementById('wg-roles-input');
  const guidePrev = document.getElementById('wg-preview-guide');
  const rulesPrev = document.getElementById('wg-preview-rules');
  const rolesPrev = document.getElementById('wg-preview-roles');
  const copyWgBtn = document.getElementById('btn-copy-wg-cmd');
  const copyRolesBtn = document.getElementById('btn-copy-roles-cmd');
  if (!guideInput || !rulesInput || !rolesInput) return;

  const renderWgPreview = () => {
    if (guidePrev) {
      guidePrev.textContent = guideInput.value.trim() || 'Welcome! Read the rules below, click I Agree, and pick your roles to unlock the server.';
    }
    if (rulesPrev) {
      const lines = (rulesInput.value.trim() || 'Be respectful to everyone\nNo spam, scams, or self-promo\nKeep chats SFW and follow Discord ToS')
        .split('\n')
        .map(s => s.trim())
        .filter(Boolean);
      rulesPrev.textContent = lines.map((l, i) => `${i + 1}. ${l}`).join('\n');
    }
    if (rolesPrev) {
      const roleNames = (rolesInput.value || '')
        .split(',')
        .map(s => s.trim())
        .filter(Boolean)
        .slice(0, 5);
      rolesPrev.innerHTML = '';
      roleNames.forEach((name) => {
        const chip = document.createElement('span');
        chip.textContent = name;
        chip.style.cssText = 'background:rgba(148,163,184,0.2); border:1px solid rgba(148,163,184,0.35); color:#f8fafc; font-size:0.8rem; font-weight:600; padding:0.32rem 0.7rem; border-radius:6px;';
        rolesPrev.appendChild(chip);
      });
    }
  };

  [guideInput, rulesInput, rolesInput].forEach(el => el.addEventListener('input', renderWgPreview));
  renderWgPreview();

  copyWgBtn?.addEventListener('click', async () => {
    const g = guideInput.value.trim();
    const r = rulesInput.value.split('\n').map(s => s.trim()).filter(Boolean).join(' | ');
    let cmd = '/verifypanel welcomeguide';
    if (r) cmd += ` rules:${r}`;
    if (g) cmd += ` guide:${g}`;
    await navigator.clipboard?.writeText(cmd).catch(() => {});
    if (typeof showToast === 'function') showToast('📋 Copied /verifypanel welcomeguide command!', 'success');
  });

  copyRolesBtn?.addEventListener('click', async () => {
    const cmd = '/verifypanel roles';
    await navigator.clipboard?.writeText(cmd).catch(() => {});
    if (typeof showToast === 'function') showToast('🎭 Copied /verifypanel roles command!', 'success');
  });
})();

// Krims Font Studio (Unicode + KrimsDisplay.ttf live preview)
(() => {
  const textInput = document.getElementById('fs-text-input');
  const emojiInput = document.getElementById('fs-emoji-input');
  const titleCaseChk = document.getElementById('fs-titlecase');
  const grid = document.getElementById('fs-outputs-grid');
  const ttfPreview = document.getElementById('fs-ttf-preview');
  if (!textInput || !grid) return;

  const mapRange = (str, upperBase, lowerBase, digitBase = null) => {
    let out = '';
    for (const ch of str) {
      const c = ch.codePointAt(0);
      if (c >= 65 && c <= 90) out += String.fromCodePoint(upperBase + (c - 65));
      else if (c >= 97 && c <= 122) out += String.fromCodePoint(lowerBase + (c - 97));
      else if (digitBase !== null && c >= 48 && c <= 57) out += String.fromCodePoint(digitBase + (c - 48));
      else out += ch;
    }
    return out;
  };

  const SMALL_CAPS = {
    a:'ᴀ',b:'ʙ',c:'ᴄ',d:'ᴅ',e:'ᴇ',f:'ғ',g:'ɢ',h:'ʜ',i:'ɪ',j:'ᴊ',k:'ᴋ',l:'ʟ',m:'ᴍ',
    n:'ɴ',o:'ᴏ',p:'ᴘ',q:'ǫ',r:'ʀ',s:'s',t:'ᴛ',u:'ᴜ',v:'ᴠ',w:'ᴡ',x:'x',y:'ʏ',z:'ᴢ'
  };

  const toKrimsSignature = (s) =>
    [...s].map((c) => {
      const code = c.codePointAt(0);
      if (code >= 65 && code <= 90) return String.fromCodePoint(0x1D5D4 + (code - 65)); // Bold Sans Capital
      if (code >= 97 && code <= 122) return SMALL_CAPS[c] || c; // Small Caps Lowercase
      if (code >= 48 && code <= 57) return String.fromCodePoint(0x1D7EC + (code - 48)); // Bold Sans Digit
      return c;
    }).join('');

  const STYLES = [
    { id: 'signature', label: 'Krims Signature (UTF-8)', fn: toKrimsSignature },
    { id: 'sans', label: 'Krims Sans (HQ Channels)', fn: (s) => mapRange(s, 0x1D5A0, 0x1D5BA, 0x1D7E2) },
    { id: 'bold', label: 'Krims Bold Sans', fn: (s) => mapRange(s, 0x1D5D4, 0x1D5EE, 0x1D7EC) },
    { id: 'italic', label: 'Krims Sans Italic', fn: (s) => mapRange(s, 0x1D608, 0x1D622) },
    { id: 'mono', label: 'Krims Monospace', fn: (s) => mapRange(s, 0x1D670, 0x1D68A, 0x1D7F6) },
    { id: 'smallcaps', label: 'Krims Small Caps', fn: (s) => [...s].map(c => SMALL_CAPS[c.toLowerCase()] && c === c.toLowerCase() ? SMALL_CAPS[c] : c).join('') },
    { id: 'script', label: 'Krims Script', fn: (s) => mapRange(s, 0x1D4D0, 0x1D4EA) },
    { id: 'double', label: 'Krims Double-Struck', fn: (s) => mapRange(s, 0x1D538, 0x1D552, 0x1D7D8) },
    { id: 'fullwidth', label: 'Krims Cyber Wide', fn: (s) => mapRange(s, 0xFF21, 0xFF41, 0xFF10) },
  ];

  const applyTitleCase = (str) => str.replace(/(^|[\s\-_])([a-z])/g, (_, sep, ch) => sep + ch.toUpperCase());

  const render = () => {
    const raw = textInput.value || 'krims-code';
    const base = titleCaseChk?.checked ? applyTitleCase(raw) : raw;
    const emoji = emojiInput?.value?.trim() || '';
    const prefix = emoji ? `${emoji}・` : '';

    if (ttfPreview) {
      ttfPreview.textContent = raw || 'KRIMS CODE STUDIO';
    }

    grid.innerHTML = '';
    STYLES.forEach((st) => {
      const formatted = `${prefix}${st.fn(base)}`;
      const card = document.createElement('div');
      card.style.cssText = 'background:rgba(15,23,42,0.85); border:1px solid rgba(255,255,255,0.08); border-radius:10px; padding:0.75rem 0.9rem; display:flex; align-items:center; justify-content:space-between; gap:0.65rem;';

      const left = document.createElement('div');
      left.style.minWidth = '0';
      const lbl = document.createElement('div');
      lbl.textContent = st.label;
      lbl.style.cssText = 'font-size:0.74rem; color:#94a3b8; margin-bottom:0.2rem;';
      const val = document.createElement('div');
      val.textContent = formatted;
      val.style.cssText = 'font-size:0.98rem; color:#f8fafc; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;';
      left.appendChild(lbl);
      left.appendChild(val);

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = 'Copy';
      btn.className = 'btn btn-secondary';
      btn.style.cssText = 'padding:0.35rem 0.7rem; font-size:0.78rem; flex-shrink:0;';
      btn.addEventListener('click', async () => {
        await navigator.clipboard?.writeText(formatted).catch(() => {});
        if (typeof showToast === 'function') showToast(`📋 Copied: ${formatted}`, 'success');
      });

      card.appendChild(left);
      card.appendChild(btn);
      grid.appendChild(card);
    });
  };

  [textInput, emojiInput].forEach(el => el?.addEventListener('input', render));
  titleCaseChk?.addEventListener('change', render);
  document.querySelectorAll('.fs-weight-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (ttfPreview) {
        ttfPreview.style.fontWeight = btn.dataset.weight || '400';
        ttfPreview.style.fontStyle = btn.dataset.style || 'normal';
      }
      document.querySelectorAll('.fs-weight-btn').forEach((b) => {
        b.classList.toggle('btn-primary', b === btn);
        b.classList.toggle('btn-secondary', b !== btn);
      });
    });
  });
  render();
})();

