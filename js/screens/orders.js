import { html, el, money, plural, timeAgo } from "../lib/dom.js";
import { icons, vegMark } from "../lib/icons.js";
import { orders } from "../services/index.js";
import { emptyState, errorState } from "../ui/components.js";

const STATUS = {
  placed: { label: "Order received", short: "Received", detail: "The kitchen has your order and will start on it shortly." },
  preparing: { label: "Being prepared", short: "Preparing", detail: "Your food is on the stove. Sit back, it'll be at your table soon." },
  served: { label: "Served", short: "Served", detail: "Enjoy your meal! Want anything else? Order more from the menu." },
};
const STEPS = ["placed", "preparing", "served"];

function head(title, fallback = "/") {
  return html`<header class="ck__head">
    ${html`<button class="cbtn cbtn--blush" data-action="back" data-fallback="${fallback}" aria-label="Back">${icons.back(20)}</button>`}
    <h1 class="ck__title">${title}</h1>
    <span class="ck__head-spacer" aria-hidden="true"></span>
  </header>`;
}

const loading = () => html`<div class="ck__card"><div class="sk sk--line"></div><div class="sk sk--line sk--short"></div><div class="sk sk--line"></div></div>`;

/* ------------ Order history ------------ */
export function renderList() {
  const node = el(html`<main class="screen ck orders">${head("Your orders")}<div data-body>${loading()}</div></main>`);
  const body = node.querySelector("[data-body]");
  async function load() {
    body.innerHTML = String(loading());
    try {
      const list = await orders.listOrders();
      body.innerHTML = list.length
        ? String(html`<ul class="olist">${list.map((o) => html`<li><a class="ocard" href="#/orders/${o.id}">
            <div class="ocard__top"><b>Order ${o.id}</b><span class="status status--${o.status}">${STATUS[o.status].short}</span></div>
            <p class="ocard__items">${o.lines.map((l) => `${l.qty} × ${l.name}`).join(", ")}</p>
            <div class="ocard__foot"><span>${timeAgo(o.placedAt)} · Table ${o.table}</span><b>${money(o.total)}</b></div>
          </a></li>`)}</ul>`)
        : String(emptyState("No orders yet", "Orders you place at this table show up here.", html`<button class="btn btn--maroon btn--sm" data-action="go" data-to="/">Browse the menu</button>`));
    } catch (err) {
      body.innerHTML = String(errorState(err.message));
      body.querySelector("[data-action=retry]").addEventListener("click", load);
    }
  }
  load();
  return { el: node };
}

/* ------------ Order tracking ------------ */
export function renderDetail({ params }) {
  const node = el(html`<main class="screen ck track">${head(`Order ${params.id}`, "/orders")}<div data-body>${loading()}</div></main>`);
  const body = node.querySelector("[data-body]");
  let timer, lastStatus;

  function paint(o) {
    const idx = STEPS.indexOf(o.status);
    const st = STATUS[o.status];
    body.innerHTML = String(html`
      <section class="ck__card track__hero ${o.status === "served" ? "is-done" : ""}" aria-live="polite">
        <p class="track__eyebrow">Table ${o.table} · ${timeAgo(o.placedAt)}</p>
        <h2 class="track__t">${st.label}</h2>
        <p class="track__s">${st.detail}</p>
        <ol class="steps">
          ${STEPS.map((s, i) => {
            const at = o.timeline.find((t) => t.status === s)?.at;
            return html`<li class="steps__i ${i < idx ? "is-done" : ""} ${i === idx ? "is-now" : ""}">
              <span class="steps__dot">${i < idx || (i === idx && s === "served") ? icons.check(12) : ""}</span>
              <span class="steps__l">${STATUS[s].short}</span>
              <span class="steps__time">${at ? new Date(at).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" }) : ""}</span>
            </li>`;
          })}
        </ol>
      </section>

      <section class="ck__card">
        <h2 class="ck__h ck__h--sm">${plural(o.lines.reduce((a, l) => a + l.qty, 0), "item")}</h2>
        <ul class="tlines">${o.lines.map((l) => html`<li class="tline">${vegMark(l.veg, "xs")}<span class="tline__n">${l.qty} × ${l.name}</span><span class="tline__p">${money(l.price * l.qty)}</span></li>`)}</ul>
        ${o.note ? html`<p class="tnote">${icons.note(16)} <span>${o.note}</span></p>` : ""}
        <div class="bill">
          <div class="bill__row"><span>Item total</span><span>${money(o.subtotal)}</span></div>
          ${o.taxes.map((t) => html`<div class="bill__row bill__row--mute"><span>${t.label}</span><span>${money(t.amount)}</span></div>`)}
          <div class="bill__row bill__row--total"><span>Total</span><span>${money(o.total)}</span></div>
        </div>
      </section>

      <div class="track__actions">
        <button class="btn btn--maroon btn--block btn--press-maroon" data-action="go" data-to="/"><span>Order more</span></button>
        <a class="link" href="#/orders">See all orders</a>
      </div>`);
  }

  async function load(first = false) {
    try {
      const o = await orders.getOrder(params.id);
      if (first || o.status !== lastStatus) paint(o);
      lastStatus = o.status;
      if (o.status === "served") clearInterval(timer);
    } catch (err) {
      clearInterval(timer);
      body.innerHTML = String(errorState(err.message));
      body.querySelector("[data-action=retry]").addEventListener("click", () => { body.innerHTML = String(loading()); start(); });
    }
  }
  function start() { load(true); clearInterval(timer); timer = setInterval(() => { if (!document.hidden) load(); }, 8000); }
  start();
  return { el: node, destroy: () => clearInterval(timer) };
}
