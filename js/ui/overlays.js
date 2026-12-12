import { el, esc, lockScroll, unlockScroll, qsa } from "../lib/dom.js";
import { icons } from "../lib/icons.js";

const root = () => document.getElementById("overlay-root");
const stack = [];

/**
 * Bottom sheet. `content` is HTML; `onMount(panel, close)` wires behaviour.
 * Returns { close }. Escape, backdrop tap and swipe-down all dismiss.
 */
export function openSheet({ content, label = "Dialog", variant = "", onMount, onClose, closeLabel = "Close" }) {
  const node = el(`<div class="sheet ${variant}" role="dialog" aria-modal="true" aria-label="${esc(label)}">
    <div class="sheet__scrim" data-sheet-close></div>
    <div class="sheet__panel" tabindex="-1">
      <div class="sheet__grip" aria-hidden="true"></div>
      <button class="sheet__x" data-sheet-close aria-label="${esc(closeLabel)}">${icons.close(12)}</button>
      <div class="sheet__body">${content}</div>
    </div>
  </div>`);
  const panel = node.querySelector(".sheet__panel");
  const opener = document.activeElement;
  let closed = false;

  function close() {
    if (closed) return;
    closed = true;
    node.classList.add("is-leaving");
    document.removeEventListener("keydown", onKey);
    const done = () => { node.remove(); unlockScroll(); stack.splice(stack.indexOf(api), 1); onClose?.(); opener?.focus?.({ preventScroll: true }); };
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    reduce ? done() : setTimeout(done, 220);
  }
  function onKey(e) {
    if (e.key === "Escape" && stack[stack.length - 1] === api) close();
    if (e.key === "Tab") {
      const f = qsa('button, [href], input, textarea, select, [tabindex]:not([tabindex="-1"])', panel).filter((x) => !x.disabled);
      if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    }
  }
  node.addEventListener("click", (e) => { if (e.target.closest("[data-sheet-close]")) close(); });

  // swipe down on the grip area to dismiss
  let startY = null;
  panel.addEventListener("touchstart", (e) => { if (panel.scrollTop <= 0 && e.target.closest(".sheet__grip, .sheet__head")) startY = e.touches[0].clientY; }, { passive: true });
  panel.addEventListener("touchmove", (e) => { if (startY === null) return; const dy = Math.max(0, e.touches[0].clientY - startY); panel.style.transform = `translateY(${dy}px)`; }, { passive: true });
  panel.addEventListener("touchend", (e) => {
    if (startY === null) return;
    const dy = e.changedTouches[0].clientY - startY; startY = null;
    panel.style.transform = "";
    if (dy > 90) close();
  });

  const api = { close, node, panel };
  stack.push(api);
  lockScroll();
  root().appendChild(node);
  document.addEventListener("keydown", onKey);
  onMount?.(panel, close);
  requestAnimationFrame(() => {
    const auto = panel.querySelector("[autofocus]");
    (auto || panel).focus({ preventScroll: true });
  });
  return api;
}

export function closeAllSheets() { [...stack].forEach((s) => s.close()); }

/* ---- Toast: dark pill with check, as in "Veg Mode Deactivated" ---- */
let toastTimer;
export function toast(message, { icon = "check", duration = 2200 } = {}) {
  const host = document.getElementById("toast-root");
  host.innerHTML = "";
  const t = el(`<div class="toast"><span class="toast__ic">${icon === "check" ? icons.check(14) : "!"}</span><span>${esc(message)}</span></div>`);
  host.appendChild(t);
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { t.classList.add("is-leaving"); setTimeout(() => t.remove(), 250); }, duration);
}
