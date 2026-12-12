/** Escapes a value for safe interpolation into HTML text or attributes. */
export function esc(value) {
  if (value === null || value === undefined || value === false) return "";
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/** Marks a string as trusted HTML so `html` will not escape it. */
export class Raw { constructor(s) { this.s = s; } toString() { return this.s; } }
export const raw = (s) => new Raw(s);

/**
 * Tagged template that escapes every interpolation unless it is Raw
 * (or an array of Raw). Returns Raw so templates compose.
 */
export function html(strings, ...values) {
  let out = "";
  strings.forEach((str, i) => {
    out += str;
    if (i < values.length) out += serialize(values[i]);
  });
  return raw(out);
}
function serialize(v) {
  if (v instanceof Raw) return v.s;
  if (Array.isArray(v)) return v.map(serialize).join("");
  return esc(v);
}

export function el(markup) {
  const t = document.createElement("template");
  t.innerHTML = String(markup).trim();
  return t.content.firstElementChild;
}

export const qs = (sel, root = document) => root.querySelector(sel);
export const qsa = (sel, root = document) => Array.from(root.querySelectorAll(sel));

/** Formats a rupee amount as the designs do: "₹112". */
export function money(n) {
  const v = Math.round(Number(n) * 100) / 100;
  const s = Number.isInteger(v) ? v.toLocaleString("en-IN") : v.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return `₹${s}`;
}

export function plural(n, one, many = `${one}s`) { return `${n} ${n === 1 ? one : many}`; }

export function timeAgo(ts) {
  const m = Math.round((Date.now() - ts) / 60000);
  if (m < 1) return "Just now";
  if (m < 60) return `${m} min ago`;
  const d = new Date(ts);
  return d.toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
}

/** Lock body scroll while an overlay is open (iOS-safe). */
let lockCount = 0;
let lockY = 0;
export function lockScroll() {
  if (lockCount++ === 0) {
    lockY = window.scrollY;
    document.body.style.top = `-${lockY}px`;
    document.body.style.position = "fixed";
    document.body.style.width = "100%";
    document.body.classList.add("is-locked");
  }
}
export function unlockScroll() {
  if (lockCount === 0) return;
  if (--lockCount === 0) {
    document.body.style.position = "";
    document.body.style.top = "";
    document.body.style.width = "";
    document.body.classList.remove("is-locked");
    window.scrollTo(0, lockY);
  }
}
