import { html, el } from "../lib/dom.js";
import { icons } from "../lib/icons.js";
import { config } from "../config.js";
import { getState, setState } from "../store.js";
import { loadMenu } from "../services/index.js";
import { navigate } from "../router.js";
import { errorState } from "../ui/components.js";

/** QR landing: #/r/:rid/t/:table — validates the restaurant, seats the customer, moves on. */
export async function render({ params }) {
  const node = el(html`<main class="screen splash">
    <img class="splash__logo" src="assets/img/brand/lorella-logo.png" alt="" width="180" height="120" />
    <p class="splash__t">Getting table ${params.table} ready…</p>
    <span class="spinner" aria-hidden="true"></span>
  </main>`);

  const table = String(params.table).replace(/[^\w-]/g, "").slice(0, 8);
  queueMicrotask(async () => {
    try {
      await loadMenu(params.rid);
      const s = getState();
      const moved = s.restaurantId !== params.rid || s.table !== table;
      setState({ restaurantId: params.rid, table, ...(moved ? { cart: {}, note: "" } : {}) });
      navigate(getState().session || !config.loginRequired ? "/" : "/login", { replace: true });
    } catch (err) {
      node.innerHTML = String(errorState(err.message || "This QR code isn't working.", "go"));
      node.querySelector("[data-action=go]").dataset.to = `/r/${params.rid}/t/${table}`;
    }
  });
  return { el: node };
}

/** Shown when the app opens without a table (e.g. link shared without a QR). */
export function renderScan() {
  const s = getState();
  const node = el(html`<main class="screen scan">
    <div class="scan__art" aria-hidden="true">
      <div class="scan__frame"><span></span><span></span><span></span><span></span>${icons.table(52)}</div>
    </div>
    <h1 class="scan__t">Scan the QR code on your table</h1>
    <p class="scan__s">Point your phone camera at the code on your table to open the menu and order.</p>
    <form class="scan__form" novalidate>
      <label class="field__label" for="tableNo">Or enter your table number</label>
      <div class="scan__row">
        <input id="tableNo" class="field" inputmode="numeric" pattern="[0-9]*" maxlength="3" placeholder="Eg: 12" value="${s.table || ""}" autocomplete="off" />
        <button class="btn btn--maroon" type="submit">Open menu</button>
      </div>
      <p class="field__err" role="alert" hidden></p>
    </form>
  </main>`);
  const form = node.querySelector("form");
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const v = form.tableNo.value.trim();
    const err = form.querySelector(".field__err");
    if (!/^\d{1,3}$/.test(v) || Number(v) < 1) { err.textContent = "Enter the number printed on your table."; err.hidden = false; form.tableNo.focus(); return; }
    navigate(`/r/${s.restaurantId || config.defaultRestaurant}/t/${v}`);
  });
  return { el: node };
}

export function renderNotFound() {
  return {
    el: el(html`<main class="screen screen--center">
      <div class="state">
        <p class="state__t">This page isn't on the menu</p>
        <p class="state__s">The link may be old. Head back to the menu to keep ordering.</p>
        <button class="btn btn--maroon btn--sm" data-action="go" data-to="/">Back to menu</button>
      </div>
    </main>`),
  };
}
