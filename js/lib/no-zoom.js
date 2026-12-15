/**
 * Keeps the menu at its normal size: customers can scroll but not zoom.
 * The viewport tag and `touch-action` in base.css cover most phones; iPhone Safari ignores
 * both for pinches, so its gesture events are blocked here too. Desktop Ctrl/Cmd + wheel or +/- too.
 */
const stop = (e) => e.preventDefault();
// iPhone / iPad Safari pinch.
["gesturestart", "gesturechange", "gestureend"].forEach((t) => document.addEventListener(t, stop, { passive: false }));
// Any two-finger move (pinch) on other browsers.
document.addEventListener("touchmove", (e) => { if (e.touches.length > 1) e.preventDefault(); }, { passive: false });
// Double-tap zoom on older iPhones.
let lastTouchEnd = 0;
document.addEventListener("touchend", (e) => {
  const now = Date.now();
  if (now - lastTouchEnd < 300 && e.target.closest && !e.target.closest("input, textarea, select")) e.preventDefault();
  lastTouchEnd = now;
}, { passive: false });
// Desktop browsers: trackpad pinch / Ctrl + wheel, and Ctrl/Cmd with + - 0.
window.addEventListener("wheel", (e) => { if (e.ctrlKey) e.preventDefault(); }, { passive: false });
window.addEventListener("keydown", (e) => { if ((e.ctrlKey || e.metaKey) && ["+", "=", "-", "_", "0"].includes(e.key)) e.preventDefault(); });
