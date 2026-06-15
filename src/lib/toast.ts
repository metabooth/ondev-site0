/**
 * Minimal ephemeral toast used for browser-only fallbacks (e.g. host navigation when the page is
 * opened outside the app). Vanilla DOM so it can be fired from plain functions without React
 * context.
 */
let hideTimer: number | undefined;

export function showToast(message: string) {
  const id = 'app-toast';
  let el = document.getElementById(id);
  if (!el) {
    el = document.createElement('div');
    el.id = id;
    el.style.cssText = [
      'position:fixed',
      'left:50%',
      'bottom:32px',
      'transform:translateX(-50%) translateY(8px)',
      'z-index:9999',
      'max-width:90vw',
      'padding:12px 20px',
      'border-radius:9999px',
      'background:rgba(15,23,42,0.94)',
      'color:#e2e8f0',
      'font-size:14px',
      'line-height:1.4',
      'border:1px solid rgba(56,189,248,0.35)',
      'box-shadow:0 18px 50px rgba(2,6,23,0.6)',
      'backdrop-filter:blur(8px)',
      'opacity:0',
      'transition:opacity .2s ease, transform .2s ease',
      'pointer-events:none',
    ].join(';');
    document.body.appendChild(el);
  }

  el.textContent = message;
  requestAnimationFrame(() => {
    if (!el) return;
    el.style.opacity = '1';
    el.style.transform = 'translateX(-50%) translateY(0)';
  });

  if (hideTimer) window.clearTimeout(hideTimer);
  hideTimer = window.setTimeout(() => {
    if (!el) return;
    el.style.opacity = '0';
    el.style.transform = 'translateX(-50%) translateY(8px)';
  }, 2400);
}
