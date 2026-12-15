/**
 * Shared presentational components. Each returns Raw HTML; behaviour is wired
 * through data-action attributes handled by the delegated listener in main.js.
 */
import { html, money } from "../lib/dom.js";
import { icons, vegMark, itemMark } from "../lib/icons.js";
import { cartQty } from "../store.js";
import { config } from "../config.js";

/** ADD button that becomes a − qty + stepper once the dish is in the order. */
export function addControl(item, { size = "md" } = {}) {
  // View-only menu: no ADD / stepper; an out-of-stock dish still says so.
  if (config.viewOnly) return item.outOfStock ? html`<span class="add__oos" role="status">Out of stock</span>` : "";
  const q = cartQty(item.id);
  return html`<div class="add add--${size}" data-add-for="${item.id}" data-size="${size}">${addInner(item, q)}</div>`;
}
export function addInner(item, q) {
  // Out-of-stock dishes can't be added: show a disabled label in place of ADD.
  if (item.outOfStock && !q) return html`<span class="add__oos" role="status">Out of stock</span>`;
  if (!q) {
    return html`<button class="add__btn" data-action="cart-add" data-id="${item.id}" aria-label="Add ${item.name} to order">ADD ${icons.plus(11)}</button>`;
  }
  return html`<div class="stepper" role="group" aria-label="${item.name} quantity">
    <button class="stepper__b" data-action="cart-dec" data-id="${item.id}" aria-label="Remove one ${item.name}">${icons.minus(12)}</button>
    <span class="stepper__q" aria-live="polite">${q}</span>
    <button class="stepper__b" data-action="cart-inc" data-id="${item.id}" aria-label="Add one more ${item.name}">${icons.plus(12)}</button>
  </div>`;
}

const badgeClass = (b) => (b === "Bestseller" ? "ribbon--best shine" : "ribbon--chef shine shine--light");

/**
 * Product card as drawn in the Figma rails and category grid:
 * square photo with ribbon + veg mark, Serves chip, (optional) Customization chip,
 * title, one-line description, price.
 */
// Opens the dish page when dish pages are on; otherwise the same block, not a link.
const dishLink = (cls, item, inner, attrs = "") => config.dishPages
  ? html`<a class="${cls}" href="#/i/${item.id}" ${attrs}>${inner}</a>`
  : html`<div class="${cls}">${inner}</div>`;

export function productCard(item, { customization = false, lazy = true, badge = true, compact = false } = {}) {
  return html`<article class="pcard${compact ? " pcard--compact" : ""}${item.outOfStock ? " pcard--oos" : ""}" data-item="${item.id}">
    <div class="pcard__media">
      ${dishLink("pcard__link", item, html`<img class="pcard__img ${item.imageFit === "contain" ? "is-contain" : ""}" src="${item.image}" alt="" width="300" height="300" ${lazy ? html`loading="lazy" decoding="async"` : ""} />`,
        html`aria-label="${item.name}, ${money(item.price)}${item.outOfStock ? ", out of stock" : ""}"`)}
      ${badge && item.badge && !item.outOfStock ? html`<span class="ribbon ${badgeClass(item.badge)}">${item.badge.replace(/'/g, "’")}</span>` : ""}
      <span class="pcard__veg">${itemMark(item, "sm")}</span>
      ${item.outOfStock ? html`<span class="ribbon ribbon--soon">Back soon</span>` : ""}
    </div>
    ${compact
      // Compact (3-up rails): name, serving size and price only.
      ? dishLink("pcard__body", item, html`
      <h3 class="pcard__title">${item.name}</h3>
      <p class="pcard__serves">Serves ${item.serves}</p>
      <p class="pcard__price">${money(item.price)}</p>`, html`tabindex="-1"`)
      : html`<div class="pcard__chips">
      <span class="chip chip--grey">Serves ${item.serves}</span>
      ${(customization || item.customisable) && !item.outOfStock ? html`<button class="chip chip--custom" data-action="open-custom" data-id="${item.id}" aria-haspopup="dialog">Customisation</button>` : ""}
    </div>
    ${dishLink("pcard__body", item, html`
      <h3 class="pcard__title">${item.name}</h3>
      ${item.description ? html`<p class="pcard__desc">${item.description}</p>` : ""}
      <p class="pcard__price">${money(item.price)}</p>`, html`tabindex="-1"`)}`}
  </article>`;
}

export function sectionHead(title, subtitle, { accent = false, flourish = false, id, icon, iconHeight, twinkle = false } = {}) {
  const text = html`<h2 class="shead__t" ${id ? html`id="${id}"` : ""}>${title}</h2>
    ${subtitle ? html`<p class="shead__s">${subtitle}</p>` : ""}`;
  // Flourish: free-standing icon, brown title and a hand-drawn stroke trailing off to the right.
  if (flourish) {
    return html`<header class="shead shead--flourish">
      ${icon ? html`<span class="shead__markwrap">
        <img class="shead__mark" src="${icon}" alt="" ${iconHeight ? html`style="height:${iconHeight}px"` : ""} decoding="async" />
        ${twinkle ? html`<i class="twinkle twinkle--1" aria-hidden="true"></i><i class="twinkle twinkle--2" aria-hidden="true"></i><i class="twinkle twinkle--3" aria-hidden="true"></i>` : ""}
      </span>` : ""}
      <h2 class="shead__t" ${id ? html`id="${id}"` : ""}>${title}</h2>
      <svg class="shead__swash" viewBox="0 0 300 34" aria-hidden="true"><path d="M8 26C30 25 55 18 78 8c8-3 9 1 5 7-4 7-4 11 14 12 55 3 125-8 193-23m0 0-9 13" /></svg>
    </header>`;
  }
  // With an icon: a small illustrated tile beside the title and a warm subtitle.
  return icon
    ? html`<header class="shead shead--icon ${accent ? "shead--accent" : ""}">
        <img class="shead__icon" src="${icon}" alt="" width="42" height="40" decoding="async" />
        <div class="shead__txt">${text}</div>
      </header>`
    : html`<header class="shead ${accent ? "shead--accent" : ""}">${text}</header>`;
}

export function rail(items, opts = {}) {
  return html`<div class="rail${opts.compact ? " rail--3" : ""} no-scrollbar" role="list">${items.map((i) => html`<div class="rail__cell" role="listitem">${productCard(i, opts)}</div>`)}</div>`;
}

export function poweredBy(image) {
  return html`<footer class="powered">
    <img src="${image}" alt="" loading="lazy" decoding="async" />
    <span class="sr-only">Powered by TableTalk</span>
  </footer>`;
}

export function circleBtn(action, icon, label, extra = "") {
  return html`<button class="cbtn ${extra}" data-action="${action}" aria-label="${label}">${icon}</button>`;
}

export function skeletonCards(n = 4) {
  return html`<div class="grid">${Array.from({ length: n }, () => html`<div class="sk-card"><div class="sk sk--img"></div><div class="sk sk--line"></div><div class="sk sk--line sk--short"></div></div>`)}</div>`;
}

export function errorState(message, retryAction = "retry") {
  return html`<div class="state">
    <p class="state__t">Couldn't load this</p>
    <p class="state__s">${message}</p>
    <button class="btn btn--maroon btn--sm" data-action="${retryAction}">Try again</button>
  </div>`;
}

export function emptyState(title, sub, cta) {
  return html`<div class="state">
    <p class="state__t">${title}</p>
    ${sub ? html`<p class="state__s">${sub}</p>` : ""}
    ${cta || ""}
  </div>`;
}
