/**
 * Hash router. Hash routing keeps the app deployable as static files
 * (no server rewrite rules), which suits QR links printed on tables.
 */
const routes = [];
let notFound = null;
let onChange = () => {};

export function route(pattern, handler, meta = {}) {
  const keys = [];
  const re = new RegExp("^" + pattern.replace(/\/:(\w+)/g, (_, k) => { keys.push(k); return "/([^/]+)"; }) + "/?$");
  routes.push({ re, keys, handler, meta, pattern });
}
export function fallback(handler) { notFound = handler; }

export function parse(hash = location.hash) {
  const raw = hash.replace(/^#/, "") || "/";
  const [path, qs = ""] = raw.split("?");
  const query = Object.fromEntries(new URLSearchParams(qs));
  for (const r of routes) {
    const m = path.match(r.re);
    if (m) {
      const params = Object.fromEntries(r.keys.map((k, i) => [k, decodeURIComponent(m[i + 1])]));
      return { ...r, params, query, path };
    }
  }
  return { handler: notFound, params: {}, query, path, meta: {} };
}

export function navigate(path, { replace = false } = {}) {
  const target = "#" + path;
  if (location.hash === target) { onChange(); return; }
  if (replace) {
    const s = readStack(); s.pop(); writeStack(s);
    history.replaceState(null, "", target); onChange();
  }
  else location.hash = path;
}

/* In-app history stack, so "back" never exits to the camera / QR scanner page. */
const STACK_KEY = "tt.stack";
const readStack = () => { try { return JSON.parse(sessionStorage.getItem(STACK_KEY)) || []; } catch { return []; } };
const writeStack = (s) => { try { sessionStorage.setItem(STACK_KEY, JSON.stringify(s.slice(-40))); } catch { /* ignore */ } };
function track() {
  const cur = location.hash || "#/";
  const s = readStack();
  if (s[s.length - 1] === cur) return;
  if (s[s.length - 2] === cur) s.pop(); else s.push(cur);
  writeStack(s);
}
export const canGoBack = () => readStack().length > 1;

/** Silently rewrite the current URL (e.g. to keep a search query) without re-rendering. */
export function replaceSilently(path) {
  const target = "#" + path;
  if (location.hash === target) return;
  history.replaceState(null, "", target);
  const s = readStack(); s[s.length - 1] = target; writeStack(s);
}

/** Go back within the app, or to a sensible parent when there is no in-app history. */
export function back(fallbackPath = "/") {
  if (canGoBack()) history.back();
  else navigate(fallbackPath, { replace: true });
}

export function start(handler) {
  onChange = () => { track(); handler(); };
  window.addEventListener("hashchange", () => onChange());
  onChange();
}
