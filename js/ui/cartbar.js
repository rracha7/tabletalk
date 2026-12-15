import { html, money, plural } from "../lib/dom.js";
import { icons } from "../lib/icons.js";
import { getState, cartCount } from "../store.js";
import { config } from "../config.js";

let host;
function ensureHost() {
  if (host) return host;
  host = document.createElement("div");
  host.className = "dock";
  document.getElementById("app").after(host);
  return host;
}

const ACTIVE_WINDOW_MS = 3 * 60 * 60 * 1000;

/** Bottom dock: "View order" bar, or a track-order pill after ordering. */
export function renderCartBar({ visible, menu }) {
  const h = ensureHost();
  if (!visible || !menu || config.viewOnly) { h.innerHTML = ""; h.hidden = true; document.body.classList.remove("has-dock"); return; }
  const s = getState();
  const count = cartCount();
  const total = Object.entries(s.cart).reduce((sum, [id, q]) => sum + (menu.byId.get(id)?.price || 0) * q, 0);
  const recent = (s.orderIds || []).find((o) => Date.now() - o.placedAt < ACTIVE_WINDOW_MS);

  let bar = "";
  if (count > 0) {
    bar = html`<a class="cartbar" href="#/cart">
      <span class="cartbar__l"><span class="cartbar__n">${plural(count, "item")} added</span><span class="cartbar__p">${money(total)}</span></span>
      <span class="cartbar__cta">View order ${icons.chevronRight(16)}</span>
    </a>`;
  } else if (recent) {
    bar = html`<a class="trackpill" href="#/orders/${recent.id}">${icons.clock(16)} <span>Order ${recent.id} is with the kitchen</span><b>Track</b></a>`;
  }
  h.hidden = false;
  h.innerHTML = String(html`<div class="dock__inner">
    ${bar}
  </div>`);
  document.body.classList.toggle("has-dock", !!bar);
}
