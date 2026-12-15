import { config } from "./config.js";
import "./lib/no-zoom.js";
import "./lib/no-copy.js";
import { route, fallback, start, parse, navigate, back } from "./router.js";
import { getState, setState, subscribe, addOne, removeOne, cartQty, cartCount } from "./store.js";
import { loadMenu, setAuthToken } from "./services/index.js";
import { qsa } from "./lib/dom.js";
import { addInner, errorState } from "./ui/components.js";
import { toast } from "./ui/overlays.js";
import { renderCartBar } from "./ui/cartbar.js";
import { openCustomization, openTableSheet } from "./ui/sheets.js";

import * as entry from "./screens/entry.js";
import * as authScreens from "./screens/auth.js";
import * as home from "./screens/home.js";
import * as category from "./screens/category.js";
import * as item from "./screens/item.js";
import * as search from "./screens/search.js";
import * as checkout from "./screens/checkout.js";
import * as orders from "./screens/orders.js";

const app = document.getElementById("app");

/* ---------- QR entry: support real QR URLs like /?r=lorella&t=12 ---------- */
(function captureQrQuery() {
  const p = new URLSearchParams(location.search);
  const r = p.get("r") || p.get("restaurant");
  const t = p.get("t") || p.get("table");
  if (t) {
    // Every scan starts a fresh visit at the login page: drop any earlier sign-in on this phone,
    // the same as "Sign out" (session, pending OTP, cart and this visit's orders).
    // A refresh or reopen without scanning keeps the customer signed in.
    setState({ session: null, pendingPhone: null, otpMeta: null, cart: {}, note: "", orderIds: [] });
    history.replaceState(null, "", location.pathname + `#/r/${encodeURIComponent(r || config.defaultRestaurant)}/t/${encodeURIComponent(t)}`);
  }
})();

setAuthToken(getState().session?.token);

/* ---------- Routes ---------- */
// meta.menu: needs menu loaded · meta.auth: needs a signed-in customer · meta.cartbar: shows order bar
route("/r/:rid/t/:table", entry.render, { bare: true });
route("/scan", entry.renderScan, { bare: true });
route("/login", authScreens.renderLogin, { table: true, login: true });
route("/otp", authScreens.renderOtp, { table: true, login: true });
route("/name", authScreens.renderName, { table: true, auth: true, login: true });
route("/", home.render, { table: true, auth: true, menu: true, cartbar: true });
route("/c/:id", category.render, { table: true, auth: true, menu: true, cartbar: true });
route("/i/:id", item.render, { table: true, auth: true, menu: true, cartbar: true, dish: true });
route("/search", search.render, { table: true, auth: true, menu: true, cartbar: true });
route("/cart", checkout.render, { table: true, auth: true, menu: true });
route("/orders", orders.renderList, { table: true, auth: true, menu: true });
route("/orders/:id", orders.renderDetail, { table: true, auth: true, menu: true });
fallback(entry.renderNotFound);

/* ---------- Rendering ---------- */
let current = null;      // { destroy }
let renderToken = 0;
const scrollMemory = new Map();

async function render({ keepScroll = false } = {}) {
  const r = parse();
  const state = getState();
  const token = ++renderToken;

  // Guards
  if (r.meta.table && !state.table) return navigate("/scan", { replace: true });
  if (!config.loginRequired && r.meta.login) return navigate("/", { replace: true }); // login is switched off
  if (!config.dishPages && r.meta.dish) return navigate("/", { replace: true }); // dish pages are switched off
  if (r.meta.auth && config.loginRequired && !state.session) return navigate(`/login?next=${encodeURIComponent(r.path)}`, { replace: true });

  const prevKey = app.dataset.key;
  if (prevKey) scrollMemory.set(prevKey, window.scrollY);
  const key = location.hash || "#/";

  let menu = null;
  if (r.meta.menu) {
    try {
      menu = await loadMenu(state.restaurantId);
    } catch (err) {
      if (token !== renderToken) return;
      app.innerHTML = `<main class="screen screen--center">${errorState(err.message || "Something went wrong.")}</main>`;
      app.dataset.key = key;
      app.querySelector('[data-action="retry"]')?.addEventListener("click", () => render());
      return;
    }
  }
  if (token !== renderToken) return; // a newer navigation won

  current?.destroy?.();
  current = null;
  const ctx = { params: r.params, query: r.query, menu, state, rerender: () => render({ keepScroll: true }) };
  try {
    const out = await r.handler(ctx);
    if (token !== renderToken) { out?.destroy?.(); return; }
    app.replaceChildren(out.el);
    current = out;
  } catch (err) {
    console.error(err);
    app.innerHTML = `<main class="screen screen--center">${errorState("Something went wrong on this screen.")}</main>`;
  }
  app.dataset.key = key;
  app.dataset.cartbar = r.meta.cartbar ? "1" : "";
  renderCartBar({ visible: !!r.meta.cartbar, menu });

  const y = keepScroll ? scrollMemory.get(key) ?? window.scrollY : (scrollMemory.has(key) && isBackNav ? scrollMemory.get(key) : 0);
  isBackNav = false;
  window.scrollTo(0, y);
  current?.afterMount?.();
  if (!keepScroll) document.title = pageTitle(menu);
}
let isBackNav = false;
window.addEventListener("popstate", () => { isBackNav = true; });

function pageTitle(menu) {
  const name = menu?.restaurant?.name || "TableTalk";
  return `${name} · TableTalk`;
}

/* ---------- Live updates of add buttons + cart bar ---------- */
subscribe((s, prev) => {
  if (s.cart !== prev.cart) {
    const menuP = s.restaurantId ? loadMenu(s.restaurantId) : null;
    menuP?.then((menu) => {
      qsa("[data-add-for]").forEach((node) => {
        const it = menu.byId.get(node.dataset.addFor);
        if (it) node.innerHTML = addInner(it, cartQty(it.id));
      });
      renderCartBar({ visible: app.dataset.cartbar === "1", menu });
    }).catch(() => {});
  }
  if (s.session?.token !== prev.session?.token) setAuthToken(s.session?.token);
});

/* ---------- Delegated actions ---------- */
document.addEventListener("click", async (e) => {
  const t = e.target.closest("[data-action]");
  if (!t) return;
  const a = t.dataset.action;
  const id = t.dataset.id;
  switch (a) {
    case "cart-add":
    case "cart-inc": {
      e.preventDefault();
      const wasEmpty = cartCount() === 0;
      addOne(id);
      if (wasEmpty && navigator.vibrate) navigator.vibrate(8);
      // move focus to the new + button so keyboard users keep their place
      requestAnimationFrame(() => document.querySelector(`[data-add-for="${CSS.escape(id)}"] [data-action="cart-inc"]`)?.focus({ preventScroll: true }));
      break;
    }
    case "cart-dec": {
      e.preventDefault();
      const willEmpty = cartQty(id) === 1;
      removeOne(id);
      if (willEmpty) requestAnimationFrame(() => document.querySelector(`[data-add-for="${CSS.escape(id)}"] [data-action="cart-add"]`)?.focus({ preventScroll: true }));
      break;
    }
    case "back":
      e.preventDefault();
      back(t.dataset.fallback || "/");
      break;
    case "go":
      e.preventDefault();
      navigate(t.dataset.to);
      break;
    case "veg-toggle": {
      e.preventDefault();
      const on = !getState().vegMode;
      setState({ vegMode: on });
      toast(on ? "Veg Mode Activated" : "Veg Mode Deactivated");
      current?.onVegChange ? current.onVegChange(on) : render({ keepScroll: true });
      break;
    }
    case "open-custom": {
      e.preventDefault();
      const menu = await loadMenu(getState().restaurantId);
      const it = menu.byId.get(id);
      if (!it) break;
      const sub = menu.categories.find((c) => c.id === it.categoryId)?.subcategories?.find((sc) => sc.id === it.subcategoryId);
      // A dish's own option groups win over its own add-ons, which win over its section's.
      const groups = it.addOnGroups
        || (it.addOns ? [{ title: it.addOnsTitle, addOns: it.addOns }] : [{ title: sub?.addOnsTitle, addOns: sub?.addOns || [] }]);
      openCustomization(it, groups);
      break;
    }
    case "table-menu":
      e.preventDefault();
      openTableSheet();
      break;
  }
});

start(() => render());

/* Expose for debugging in development only */
if (config.useMocks) window.__tt = { getState, setState, navigate };
