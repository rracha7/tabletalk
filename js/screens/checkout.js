import { html, el, money, plural } from "../lib/dom.js";
import { icons, vegMark, itemMark } from "../lib/icons.js";
import { getState, setState, subscribe, cartLines, cartCount, clearCart } from "../store.js";
import { orders, ApiError } from "../services/index.js";
import { addControl, circleBtn, emptyState } from "../ui/components.js";
import { openSheet, toast } from "../ui/overlays.js";
import { navigate } from "../router.js";
import { config } from "../config.js";

const NOTE_MAX = 100;

function header(table) {
  return html`<header class="ck__head">
    ${circleBtn("back", icons.back(20), "Back to menu", "cbtn--blush")}
    <h1 class="ck__title">Checkout</h1>
    <span class="ck__table">TABLE ${table}</span>
  </header>`;
}

export function render({ menu, state }) {
  const node = el(html`<main class="screen ck">${header(state.table)}<div data-body></div></main>`);
  const body = node.querySelector("[data-body]");
  let quote = null, quoteErr = null, quoteSeq = 0, placing = false;

  async function refreshQuote() {
    const lines = cartLines();
    if (!lines.length) return;
    const seq = ++quoteSeq;
    quote = null; quoteErr = null; paintBill();
    try {
      const q = await orders.quote(getState().restaurantId, lines);
      if (seq === quoteSeq) { quote = q; paintBill(); }
    } catch (err) {
      if (seq === quoteSeq) { quoteErr = err.message || "Couldn't calculate your bill."; paintBill(); }
    }
  }

  function paintBill() {
    const bill = node.querySelector("[data-bill]");
    const cta = node.querySelector("[data-place]");
    if (!bill) return;
    if (quoteErr) {
      bill.innerHTML = String(html`<p class="ck__billerr">${quoteErr}</p><button class="link" data-requote>Try again</button>`);
      bill.querySelector("[data-requote]").addEventListener("click", refreshQuote);
      cta.disabled = true;
      return;
    }
    if (!quote) {
      bill.innerHTML = String(html`<div class="sk sk--line"></div><div class="sk sk--line sk--short"></div><div class="sk sk--line"></div>`);
      cta.disabled = true;
      cta.querySelector("[data-total]").textContent = "";
      return;
    }
    bill.innerHTML = String(html`
      <div class="bill__row"><span>Item total</span><span>${money(quote.subtotal)}</span></div>
      ${quote.taxes.map((t) => html`<div class="bill__row bill__row--mute"><span>${t.label}</span><span>${money(t.amount)}</span></div>`)}
      <div class="bill__row bill__row--total"><span>To pay</span><span>${money(quote.total)}</span></div>`);
    cta.disabled = placing;
    cta.querySelector("[data-total]").textContent = money(quote.total);
  }

  function paint() {
    const s = getState();
    const lines = cartLines().map((l) => ({ ...l, item: menu.byId.get(l.itemId) })).filter((l) => l.item);
    if (!lines.length) {
      body.innerHTML = String(emptyState("Your order is empty", "Add a few dishes from the menu and they'll show up here.", html`<button class="btn btn--maroon btn--sm" data-action="go" data-to="/">Browse the menu</button>`));
      return;
    }
    body.innerHTML = String(html`
      <section class="ck__card" aria-labelledby="yo">
        <h2 class="ck__h" id="yo">Your order</h2>
        <p class="ck__sub">${plural(cartCount(), "item")}</p>
        <ul class="ck__lines">
          ${lines.map(({ item, qty }) => html`<li class="ck__line">
            ${config.dishPages ? html`<a href="#/i/${item.id}" class="ck__thumb"><img src="${item.image}" alt="" width="72" height="72" loading="lazy" /></a>` : html`<span class="ck__thumb"><img src="${item.image}" alt="" width="72" height="72" loading="lazy" /></span>`}
            <div class="ck__info">
              <p class="ck__name">${itemMark(item, "xs")} ${item.name}</p>
              <p class="ck__price">${money(item.price * qty)}${qty > 1 ? html` <span>(${money(item.price)} each)</span>` : ""}</p>
            </div>
            ${addControl(item, { size: "ck" })}
          </li>`)}
        </ul>
        <a class="ck__more" href="#/">${icons.plus(12)} Add more items</a>
      </section>

      <button class="ck__note" data-note aria-haspopup="dialog">
        ${icons.note(18)}
        <span class="ck__note-t">${s.note ? html`<b>Note for the restaurant</b><em>${s.note}</em>` : "Add a note for the restaurant"}</span>
        <span class="ck__note-cta">${s.note ? "Edit" : icons.chevronRight(16)}</span>
      </button>

      <section class="ck__card ck__bill" aria-labelledby="bs">
        <h2 class="ck__h ck__h--sm" id="bs">Bill summary</h2>
        <div class="bill" data-bill aria-live="polite"></div>
      </section>
      <p class="ck__fine">Customisations? Tell our waiter when they come by, or add them in the note above.</p>

      <div class="ck__cta">
        <button class="btn btn--maroon btn--block btn--press-maroon" data-place><span>Place order</span><b data-total></b></button>
      </div>`);
    body.querySelector("[data-note]").addEventListener("click", openNote);
    body.querySelector("[data-place]").addEventListener("click", place);
    paintBill();
  }

  function openNote() {
    const current = getState().note || "";
    openSheet({
      label: "Add a note for the restaurant",
      variant: "sheet--note",
      closeLabel: "Close note",
      content: String(html`<h2 class="note__t sheet__head">Add a note for the restaurant</h2>
        <form class="note__form" novalidate>
          <div class="note__box">
            <label class="sr-only" for="note">Note</label>
            <textarea id="note" maxlength="${NOTE_MAX}" rows="4" placeholder="Eg: Make it less spicy" autofocus>${current}</textarea>
            <span class="note__count" aria-live="polite"><span data-count>${NOTE_MAX - current.length}</span></span>
          </div>
          <button class="btn btn--press btn--block note__save" type="submit"><span>Save</span></button>
        </form>`),
      onMount(panel, close) {
        const ta = panel.querySelector("textarea");
        const btn = panel.querySelector(".note__save");
        const count = panel.querySelector("[data-count]");
        const sync = () => {
          count.textContent = String(NOTE_MAX - ta.value.length);
          const changed = ta.value.trim() !== current.trim();
          btn.classList.toggle("is-ready", changed);
          btn.disabled = !changed;
        };
        ta.addEventListener("input", sync);
        sync();
        panel.querySelector("form").addEventListener("submit", (e) => {
          e.preventDefault();
          const v = ta.value.trim().slice(0, NOTE_MAX);
          setState({ note: v });
          close();
          toast(v ? "Note saved" : "Note removed");
          paint();
        });
        requestAnimationFrame(() => { ta.focus(); ta.setSelectionRange(ta.value.length, ta.value.length); });
      },
    });
  }

  async function place() {
    if (placing || !quote) return;
    placing = true;
    const btn = node.querySelector("[data-place]");
    btn.disabled = true; btn.classList.add("is-busy");
    btn.querySelector("span").textContent = "Placing order…";
    const s = getState();
    try {
      const order = await orders.placeOrder({ restaurantId: s.restaurantId, table: s.table, lines: cartLines(), note: s.note });
      setState({ orderIds: [{ id: order.id, placedAt: order.placedAt }, ...(s.orderIds || [])].slice(0, 20) });
      clearCart();
      showPlaced(order);
    } catch (err) {
      placing = false;
      btn.disabled = false; btn.classList.remove("is-busy");
      btn.querySelector("span").textContent = "Place order";
      toast(err instanceof ApiError ? err.message : "Couldn't place the order. Try again.", { icon: "alert", duration: 3500 });
    }
  }

  const unsub = subscribe((s, prev) => {
    if (s.cart !== prev.cart && !placing) {
      // Update quantities in place where possible; rebuild only if a line disappeared.
      const before = Object.keys(prev.cart).length, after = Object.keys(s.cart).length;
      if (before !== after) paint();
      else {
        node.querySelectorAll(".ck__line").forEach((li, idx) => {
          const line = cartLines()[idx];
          const item = line && menu.byId.get(line.itemId);
          if (item) li.querySelector(".ck__price").innerHTML = String(html`${money(item.price * line.qty)}${line.qty > 1 ? html` <span>(${money(item.price)} each)</span>` : ""}`);
        });
        const sub = node.querySelector(".ck__sub");
        if (sub) sub.textContent = plural(cartCount(), "item");
      }
      refreshQuote();
    }
  });

  paint();
  refreshQuote();
  return { el: node, destroy: unsub };
}

/** Full-screen confirmation after the order reaches the kitchen. */
function showPlaced(order) {
  openSheet({
    label: "Order placed",
    variant: "sheet--placed",
    closeLabel: "Close and go to order tracking",
    content: String(html`<div class="placed">
      <div class="placed__mark" aria-hidden="true">
        <svg viewBox="0 0 120 120"><circle class="placed__ring" cx="60" cy="60" r="52"/><path class="placed__tick" d="M38 62l15 15 30-32"/></svg>
      </div>
      <h2 class="placed__t">Order placed</h2>
      <p class="placed__s">The kitchen has your order. We'll bring it to table ${order.table}.</p>
      <dl class="placed__meta">
        <div><dt>Order</dt><dd>${order.id}</dd></div>
        <div><dt>Items</dt><dd>${order.lines.reduce((a, l) => a + l.qty, 0)}</dd></div>
        <div><dt>Total</dt><dd>${money(order.total)}</dd></div>
      </dl>
      <button class="btn btn--maroon btn--block btn--press-maroon" data-track autofocus><span>Track order</span></button>
      <button class="link placed__menu" data-menu>Back to menu</button>
    </div>`),
    onMount(panel, close) {
      panel.querySelector("[data-track]").addEventListener("click", () => { close(); navigate(`/orders/${order.id}`, { replace: true }); });
      panel.querySelector("[data-menu]").addEventListener("click", () => { close(); navigate("/", { replace: true }); });
    },
    onClose() { if (location.hash.startsWith("#/cart")) navigate(`/orders/${order.id}`, { replace: true }); },
  });
}
