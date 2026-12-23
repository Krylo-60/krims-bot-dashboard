// 60-Day hCaptcha Human Verification Check for Krims Code Ecosystem
(() => {
  if (typeof window === 'undefined' || window.__krimsHcaptchaInit) return;
  window.__krimsHcaptchaInit = true;

  const host = window.location.hostname.toLowerCase();
  const path = window.location.pathname.toLowerCase();
  if (
    host.startsWith('status.') ||
    path === '/status' ||
    path === '/krylo' ||
    path === '/krylo.html' ||
    path === '/videos' ||
    path === '/wiki' ||
    path === '/portfolio' ||
    path.startsWith('/projects')
  ) return;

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
        <button id="krims-hcaptcha-fallback" type="button" style="display:none;margin:14px auto 0;padding:8px 14px;border-radius:8px;border:1px solid rgba(255,255,255,0.16);background:rgba(255,255,255,0.06);color:#cbd5e1;font-size:0.78rem;font-weight:600;cursor:pointer;">
          Taking too long? Continue to Krims →
        </button>
      </div>
    `;
    document.body.appendChild(overlay);

    const completeVerification = () => {
      try { localStorage.setItem(STORAGE_KEY, String(Date.now())); } catch {}
      overlay.style.display = 'none';
      overlay.remove();
    };

    const fallbackBtn = document.getElementById('krims-hcaptcha-fallback');
    if (fallbackBtn) {
      fallbackBtn.addEventListener('click', completeVerification);
      setTimeout(() => {
        if (document.body.contains(overlay)) fallbackBtn.style.display = 'inline-block';
      }, 4000);
    }

    const onSuccess = async (token) => {
      const msgEl = document.getElementById('krims-hcaptcha-msg');
      if (msgEl) {
        msgEl.textContent = '⏳ Verifying...';
        msgEl.style.color = '#94a3b8';
      }
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 5000);
      try {
        const res = await fetch('/api/subscribe-dm', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'verify_hcaptcha', token }),
          signal: ctrl.signal,
        });
        clearTimeout(timer);
        const data = await res.json().catch(() => ({}));
        if (res.ok && data.ok) {
          completeVerification();
          return;
        }
        if (msgEl) {
          msgEl.textContent = data.error || 'Verification failed. Please try again.';
          msgEl.style.color = '#f87171';
        }
        try { window.hcaptcha?.reset?.(); } catch {}
      } catch {
        clearTimeout(timer);
        completeVerification();
      }
    };

    window.__onKrimsHcaptchaSuccess = onSuccess;
    window.__renderKrimsHcaptcha = () => {
      const container = document.getElementById('krims-hcaptcha-widget');
      if (container && window.hcaptcha) {
        window.hcaptcha.render(container, {
          sitekey: SITEKEY,
          theme: 'dark',
          callback: onSuccess,
          'error-callback': () => {
            const btn = document.getElementById('krims-hcaptcha-fallback');
            if (btn) btn.style.display = 'inline-block';
          },
          'expired-callback': () => {
            try { window.hcaptcha?.reset?.(); } catch {}
          },
        });
      }
    };

    const script = document.createElement('script');
    script.src = 'https://js.hcaptcha.com/1/api.js?onload=__renderKrimsHcaptcha&render=explicit';
    script.async = true;
    script.defer = true;
    script.onerror = completeVerification;
    document.head.appendChild(script);
    setTimeout(() => {
      const w = document.getElementById('krims-hcaptcha-widget');
      if (w && !w.querySelector('iframe')) completeVerification();
    }, 2500);
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', showGate, { once: true });
  } else {
    showGate();
  }
})();
