// Global Dashboard Background Music Player ("Chill Wave" — Kevin MacLeod)
// Remembers ON/OFF state & playback position across dashboard pages.
(() => {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  if (window.__krimsBgMusicInit) return;
  window.__krimsBgMusicInit = true;

  // /krylo has its own dedicated inline player & click-to-enter overlay
  const path = window.location.pathname.toLowerCase();
  if (path === '/krylo' || path === '/krylo.html' || path === '/maintenance' || path === '/kpb-vault') return;

  const STORAGE_ON = 'krims_bg_music_on';
  const STORAGE_TIME = 'krims_bg_music_time';

  const setup = () => {
    if (document.getElementById('krims-bg-music-btn')) return;

    const audio = document.createElement('audio');
    audio.id = 'krims-bg-music-audio';
    audio.src = '/audio/krims-theme.mp3';
    audio.loop = true;
    audio.preload = 'none';
    audio.volume = 0.25;
    document.body.appendChild(audio);

    const savedTime = parseFloat(localStorage.getItem(STORAGE_TIME) || '0');
    if (!Number.isNaN(savedTime) && savedTime > 0) {
      audio.addEventListener('loadedmetadata', () => {
        if (savedTime < audio.duration) audio.currentTime = savedTime;
      }, { once: true });
    }

    const btn = document.createElement('button');
    btn.id = 'krims-bg-music-btn';
    btn.type = 'button';
    btn.title = 'Toggle Chill Wave background music (CC BY 4.0)';
    btn.style.cssText = [
      'position:fixed',
      'bottom:18px',
      'right:18px',
      'z-index:9999',
      'display:inline-flex',
      'align-items:center',
      'gap:7px',
      'padding:9px 14px',
      'border-radius:999px',
      'border:1px solid rgba(0,242,255,0.35)',
      'background:rgba(10,14,26,0.86)',
      'backdrop-filter:blur(14px)',
      '-webkit-backdrop-filter:blur(14px)',
      'color:#e2e8f0',
      'font-family:"JetBrains Mono","Plus Jakarta Sans",sans-serif',
      'font-size:12px',
      'font-weight:700',
      'cursor:pointer',
      'box-shadow:0 8px 28px rgba(0,0,0,0.45),0 0 18px rgba(0,242,255,0.12)',
      'transition:transform 0.16s ease,border-color 0.16s ease,color 0.16s ease',
    ].join(';');

    let isOn = localStorage.getItem(STORAGE_ON) === 'true';

    const renderBtn = () => {
      btn.textContent = isOn ? '🔊 Chill Music: ON' : '🔇 Chill Music: OFF';
      btn.style.borderColor = isOn ? 'rgba(16,185,129,0.55)' : 'rgba(0,242,255,0.35)';
      btn.style.color = isOn ? '#34d399' : '#e2e8f0';
    };

    const tryPlay = () => {
      audio.play().catch(() => {
        // Browser autoplay blocked until first click; resume on first interaction
        const resumeOnce = () => {
          if (isOn) audio.play().catch(() => {});
          window.removeEventListener('pointerdown', resumeOnce);
        };
        window.addEventListener('pointerdown', resumeOnce, { once: true });
      });
    };

    btn.addEventListener('click', () => {
      isOn = !isOn;
      localStorage.setItem(STORAGE_ON, String(isOn));
      if (isOn) tryPlay();
      else audio.pause();
      renderBtn();
    });

    setInterval(() => {
      if (isOn && !audio.paused) {
        localStorage.setItem(STORAGE_TIME, String(Math.floor(audio.currentTime)));
      }
    }, 2000);

    window.addEventListener('beforeunload', () => {
      if (isOn) localStorage.setItem(STORAGE_TIME, String(audio.currentTime || 0));
    });

    renderBtn();
    document.body.appendChild(btn);
    if (isOn) tryPlay();
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', setup, { once: true });
  } else {
    setup();
  }
})();
