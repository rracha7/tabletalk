import { html, money, raw } from "../lib/dom.js";
import { icons, vegMark, itemMark } from "../lib/icons.js";
import { openSheet } from "./overlays.js";
import { getState, setState, clearCart } from "../store.js";
import { navigate } from "../router.js";
import { config } from "../config.js";

// Small drawn stand-ins for add-on photos; an add-on with an `image` uses that instead.
const addOnArt = {
  hot: `<svg viewBox="0 0 64 64" aria-hidden="true"><ellipse cx="30" cy="52" rx="21" ry="5" fill="#ececee"/><path d="M14 27h32v10c0 8-7 14-16 14s-16-6-16-14z" fill="#fff" stroke="#d9d4cf" stroke-width="1.6"/><path d="M46 31h3a5 5 0 0 1 0 10h-4" fill="none" stroke="#d9d4cf" stroke-width="2.4"/><ellipse cx="30" cy="27" rx="16" ry="3.5" fill="#b9773e"/><path d="M23 20c-2-3 2-5 0-8M30 21c-2-4 2-6 0-10M37 20c-2-3 2-5 0-8" stroke="#c9a98b" stroke-width="2" fill="none" stroke-linecap="round"/></svg>`,
  cold: `<svg viewBox="0 0 64 64" aria-hidden="true"><ellipse cx="32" cy="55" rx="15" ry="3.5" fill="#ececee"/><path d="M18 12h28l-3 38a4 4 0 0 1-4 4H25a4 4 0 0 1-4-4z" fill="#f4f8fb" stroke="#cfd8df" stroke-width="1.6"/><path d="M20.5 26h23l-2 24a3 3 0 0 1-3 2.6H25.5a3 3 0 0 1-3-2.6z" fill="#b9773e"/><rect x="24" y="22" width="9" height="9" rx="2" fill="#e8f3fa" stroke="#bfd6e4" transform="rotate(-12 28 26)"/><rect x="33" y="25" width="8" height="8" rx="2" fill="#e8f3fa" stroke="#bfd6e4" transform="rotate(10 37 29)"/><path d="M38 4l-4 22" stroke="#850408" stroke-width="2.4" stroke-linecap="round"/></svg>`,
  puffBase: `<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="9" y="17" width="46" height="34" rx="7" fill="#e9b25d"/><rect x="9" y="17" width="46" height="9" rx="4.5" fill="#f6d48f"/><path d="M14 33h36M14 40h36M14 46h30" stroke="#f8dfa8" stroke-width="2.6" stroke-linecap="round"/><path d="M16 26c4 2 8-2 12 0s8 2 12 0 8-2 10 0" stroke="#d38f3b" stroke-width="2" fill="none" stroke-linecap="round"/></svg>`,
  cheese: `<svg viewBox="0 0 64 64" aria-hidden="true"><ellipse cx="32" cy="45" rx="23" ry="7" fill="#e8e8ea"/><path d="M10 40c0-11 10-19 22-19s22 8 22 19c0 4-10 7-22 7s-22-3-22-7z" fill="#fff" stroke="#e4e4e8" stroke-width="1.5"/><path d="M15 36c2-6 6-9 9-9s3 4 6 4 4-6 8-6 6 4 8 4 4 3 4 6c-3 3-10 5-17 5s-15-1-18-4z" fill="#f7d45a"/><path d="M21 33l5-3M30 29l4 3M38 30l4-2M44 34l3-2M26 35l4-1" stroke="#e9b730" stroke-width="1.8" stroke-linecap="round"/></svg>`,
  chicken: `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M27 13c10-3 22 4 24 15 2 9-4 17-13 18-5 1-8 4-11 8l-5-5c4-3 7-6 8-11 1-6-11-8-9-17 1-4 3-7 6-8z" fill="#c8742f"/><path d="M30 17c7-2 15 3 17 10" stroke="#e39a52" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M22 49l-5 5" stroke="#f2e6d6" stroke-width="5" stroke-linecap="round"/><circle cx="14" cy="53" r="3.6" fill="#f2e6d6"/><circle cx="18" cy="57" r="3.6" fill="#f2e6d6"/></svg>`,
  veggies: `<svg viewBox="0 0 64 64" aria-hidden="true"><ellipse cx="32" cy="46" rx="22" ry="7" fill="#e8e8ea"/><circle cx="24" cy="30" r="9" fill="#4caf50"/><circle cx="31" cy="25" r="8" fill="#5fc15f"/><circle cx="20" cy="22" r="6" fill="#66bb6a"/><path d="M26 34v10" stroke="#3d8b40" stroke-width="4" stroke-linecap="round"/><circle cx="42" cy="36" r="8" fill="#e8463a"/><path d="M42 28c1-3 3-4 5-4" stroke="#3d8b40" stroke-width="2.4" fill="none" stroke-linecap="round"/><circle cx="37" cy="44" r="4.2" fill="#f2c230"/><circle cx="46" cy="45" r="3.6" fill="#f08a2a"/></svg>`,
};

/** Customisation sheet: the dish, a link to its page, and its option groups, e.g. "Add on" (Puff Base, Cheese)
 *  or "Temperature" (Hot / Cold) then "Milk". Groups after the first sit below a grey line.
 *  Dishes without options keep the original "tell our waiter" note. */
export function openCustomization(item, groups = []) {
  const size = item.serves ? `Serves ${item.serves}` : ""; // under the dish name, e.g. "Serves 2"
  const shown = groups.filter((g) => g.addOns?.length);
  const mark = (a) => (a.veg === undefined ? "" : vegMark(a.veg, "xs"));
  const row = (a) => {
    const art = a.image ? html`<img src="${a.image}" alt="" width="56" height="56" />` : a.icon ? raw(addOnArt[a.icon] || "") : "";
    // Priced with a picture (Puff Base, Cheese): picture with veg mark, name, price.
    if (art && a.price != null) return html`<li class="cz__row"><span class="cz__img">${art}${mark(a)}</span><span class="cz__n">${a.name}</span><b class="cz__p">${money(a.price)}</b></li>`;
    // Otherwise (Hot / Cold, milks): veg mark, name, then the picture or price on the right.
    return html`<li class="cz__row cz__row--choice">${mark(a)}<span class="cz__n">${a.name}</span>${art ? html`<span class="cz__img">${art}</span>` : ""}${a.price != null ? html`<b class="cz__p">${money(a.price)}</b>` : ""}</li>`;
  };
  openSheet({
    label: `Customisation for ${item.name}`,
    variant: "sheet--custom",
    content: String(html`
      <div class="cz__head sheet__head">
        <span class="cz__thumb"><img src="${item.image}" alt="" width="64" height="64" />${itemMark(item, "xs")}</span>
        <div class="cz__info">
          ${config.dishPages ? html`<a class="cz__more" href="#/i/${item.id}" data-sheet-close>View details${icons.chevronRight(12)}</a>` : ""}
          <p class="cz__name">${item.name}</p>
          ${size ? html`<p class="cz__size">${size}</p>` : ""}
        </div>
      </div>
      ${shown.length
        ? shown.map((g) => html`<section class="cz__group"><h2 class="cz__t">${g.title || "Add on"}</h2><ul class="cz__list">${g.addOns.map(row)}</ul></section>`)
        : html`<div class="custom__msg">
            <h2>Want it your way?</h2>
            <p>Tell our waiter your preferences while placing your order.</p>
          </div>`}`),
  });
}

/** Table badge sheet: where the customer is seated, their orders, sign out. */
export function openTableSheet() {
  const s = getState();
  const name = s.session?.user?.name;
  openSheet({
    label: `Table ${s.table}`,
    variant: "sheet--table",
    content: String(html`
      <div class="tsheet__head sheet__head">
        <span class="tsheet__badge">${icons.table(23)}<b>${s.table}</b></span>
        <div>
          <p class="tsheet__t">You're at table ${s.table}</p>
          ${s.session ? html`<p class="tsheet__s">${name ? `Signed in as ${name}` : `Signed in`} with +91 ${s.session.user?.phone || ""}</p>` : ""}
        </div>
      </div>
      <nav class="tsheet__list">
        <button class="tsheet__row" data-sheet-close data-action="go" data-to="/orders">${icons.receipt()}<span>Your orders</span>${icons.chevronRight()}</button>
        ${config.loginRequired ? html`<button class="tsheet__row tsheet__row--muted" data-signout>${icons.logout()}<span>Sign out</span>${icons.chevronRight()}</button>` : ""}
      </nav>`),
    onMount(panel, close) {
      panel.querySelector("[data-signout]")?.addEventListener("click", () => {
        close();
        clearCart();
        setState({ session: null, pendingPhone: null, orderIds: [] });
        navigate("/login", { replace: true });
      });
    },
  });
}
