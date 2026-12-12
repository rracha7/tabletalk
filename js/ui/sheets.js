import { html, money } from "../lib/dom.js";
import { icons } from "../lib/icons.js";
import { openSheet } from "./overlays.js";
import { getState, setState, clearCart } from "../store.js";
import { navigate } from "../router.js";

/** "Want it your way?" — per the Figma, customisation is handled by the waiter. */
export function openCustomization(item) {
  openSheet({
    label: `Customization for ${item.name}`,
    variant: "sheet--custom",
    content: String(html`
      <div class="custom__item sheet__head">
        <img src="${item.image}" alt="" width="72" height="72" />
        <div>
          <p class="custom__name">${item.name}</p>
          <p class="custom__serves">Serves ${item.serves}</p>
          <p class="custom__price">${money(item.price)}</p>
        </div>
      </div>
      <div class="custom__msg">
        <h2>Want it your way?</h2>
        <p>Tell our waiter your preferences while placing your order.</p>
      </div>`),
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
          <p class="tsheet__s">${name ? `Signed in as ${name}` : `Signed in`} with +91 ${s.session?.user?.phone || ""}</p>
        </div>
      </div>
      <nav class="tsheet__list">
        <button class="tsheet__row" data-sheet-close data-action="go" data-to="/orders">${icons.receipt()}<span>Your orders</span>${icons.chevronRight()}</button>
        <button class="tsheet__row tsheet__row--muted" data-signout>${icons.logout()}<span>Sign out</span>${icons.chevronRight()}</button>
      </nav>`),
    onMount(panel, close) {
      panel.querySelector("[data-signout]").addEventListener("click", () => {
        close();
        clearCart();
        setState({ session: null, pendingPhone: null, orderIds: [] });
        navigate("/login", { replace: true });
      });
    },
  });
}
