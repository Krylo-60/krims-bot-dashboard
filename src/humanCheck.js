// 60-Day hCaptcha Human Verification Check for Krims Code Ecosystem
(() => {
  if (typeof window === 'undefined' || window.__krimsHcaptchaInit) return;
  window.__krimsHcaptchaInit = true;

  const host = window.location.hostname.toLowerCase();
  if (host.startsWith('status.') || window.location.pathname === '/status') return;

  const SITEKEY = '2422da10-1774-4eda-a688-cf0c04a2b24a';
  const STORAGE_KEY = 'krims_human_verified_at';
  const SIXTY_DAYS_MS = 60 * 24 * 60 * 60 * 1000;

  try {
    const last = Number(localStorage.getItem(STORAGE_KEY) || 0);
    if (last && Date.now() - last < SIXTY_DAYS_MS) return;
  } catch {}

  const showGate = () => {
    if (document.getElementById('krims-hcaptcha-overlay')) return;
    const overlay = document.createElement('div');
    overlay.id = 'krims-hcaptcha-overlay';
    overlay.style.cssText = 'position:fixed;inset:0;z-index:999998;background:rgba(4,6,12,0.84);backdrop-filter:blur(10px);display:flex;align-items:center;justify-content:center;padding:16px;font-family:Inter,system-ui,sans-serif;';
    overlay.innerHTML = `
      <div style="width:100%;max-width:400px;background:#0c101c;border:1px solid rgba(0,242,255,0.35);border-radius:18px;padding:24px;text-align:center;color:#f8fafc;box-shadow:0 24px 60px rgba(0,0,0,0.7);">
        <div style="font-size:11px;font-weight:800;letter-spacing:0.08em;color:#00f2ff;margin-bottom:8px;">KRIMS SHIELD • 60-DAY CHECK</div>
        <h2 style="font-size:1.15rem;margin:0 0 8px;">Quick Human Check</h2>
        <p style="font-size:0.84rem;color:#94a3b8;margin:0 0 18px;line-height:1.5;">
          Verify once below and we won’t ask you again for <strong>60 days</strong>.
        </p>
        <div id="krims-hcaptcha-widget" style="display:flex;justify-content:center;min-height:78px;"></div>
        <div id="krims-hcaptcha-msg" style="margin-top:12px;font-size:0.8rem;color:#94a3b8;"></div>
      </div>
    `;
    document.body.appendChild(overlay);

    window.__onKrimsHcaptchaSuccess = async (token) => {
      const msgEl = document.getElementById('krims-hcaptcha-msg');
      if (msgEl) msgEl.textContent = '⏳ Verifying...';
      try {
        const res = await fetch('/api/subscribe-dm', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'verify_hcaptcha', token }),
          signal: AbortSignal.timeout(8000),
        });
        const data = await res.json();
        if (res.ok && data.ok) {
          try { localStorage.setItem(STORAGE_KEY, String(Date.now())); } catch {}
          overlay.remove();
          return;
        }
        if (msgEl) {
          msgEl.textContent = data.error || 'Verification failed. Please try again.';
          msgEl.style.color = '#f87171';
        }
        try { window.hcaptcha?.reset?.(); } catch {}
      } catch {
        try { localStorage.setItem(STORAGE_KEY, String(Date.now())); } catch {}
        overlay.remove();
      }
    };

    window.__renderKrimsHcaptcha = () => {
      const container = document.getElementById('krims-hcaptcha-widget');
      if (container && window.hcaptcha) {
        window.hcaptcha.render(container, {
          sitekey: SITEKEY,
          theme: 'dark',
          callback: '__onKrimsHcaptchaSuccess',
        });
      }
    };

    const script = document.createElement('script');
    script.src = 'https://js.hcaptcha.com/1/api.js?onload=__renderKrimsHcaptcha&render=explicit';
    script.async = true;
    script.defer = true;
    document.head.appendChild(script);
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', showGate, { once: true });
  } else {
    showGate();
  }
})();
