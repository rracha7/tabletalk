import { html, el, money } from "../lib/dom.js";
import { icons, vegMark, itemMark } from "../lib/icons.js";
import { addControl, circleBtn } from "../ui/components.js";
import { renderNotFound } from "./entry.js";

// Drinks keep the original dish page; every food category uses the reference layout below.
const DRINK_CATEGORIES = new Set(["hot-coffee", "cold-beverages"]);

const DISCLAIMER = "All nutritional information shown is based on a 100 g / 100 mL serving. Actual values may change and can vary slightly from what is shown. We can't guarantee the real-time accuracy of these figures.";

export function render({ params, menu }) {
  const item = menu.byId.get(params.id);
  if (!item) return renderNotFound();
  return DRINK_CATEGORIES.has(item.categoryId) ? drinkPage(item) : foodPage(item);
}

/* ---------- Drinks: unchanged layout ---------- */
function drinkPage(item) {
  const rows = [
    ["Serving Size", item.details?.servingSize],
    ["Temperature", item.details?.temperature],
    ["Allergens", item.details?.allergens],
    ["Nutritional Value", item.details?.nutrition && `Macro; ${item.details.nutrition}`],
  ].filter(([, v]) => v);

  const node = el(html`<main class="screen pd">
    <div class="pd__media">
      <img class="${item.imageFit === "contain" ? "is-contain" : ""}" src="${item.image}" alt="${item.name}" fetchpriority="high" />
      ${circleBtn("back", icons.back(20), "Back", "cbtn--float")}
    </div>
    <section class="pd__body">
      <div class="pd__chips">${itemMark(item, "lg")}<span class="chip chip--blush">Serves ${item.serves}</span>${item.badge ? html`<span class="chip chip--butter${item.badge === "Bestseller" ? " shine" : ""}">${item.badge}</span>` : ""}</div>
      <h1 class="pd__t">${item.name}</h1>
      ${item.longDescription ? html`<p class="pd__d">${item.longDescription}</p>` : ""}
      <div class="pd__buy">
        <p class="pd__p">${money(item.price)}</p>
        ${addControl(item, { size: "lg" })}
      </div>
    </section>
    ${rows.length ? html`<dl class="pd__facts">${rows.map(([k, v]) => html`<div class="pd__row"><dt>${k}</dt><dd>${v}</dd></div>`)}</dl>` : ""}
  </main>`);

  return { el: node };
}

/* ---------- Food: reference layout ----------
   Full-bleed photo, veg mark + grey "Serves" chip, name, description, price, a striped facts table
   (always shown), and a top bar that fills in with a blurred copy of
   the photo plus the dish name and "price · serves" once the photo scrolls away. */
function foodPage(item) {
  const diet = item.egg ? "Egg" : item.veg ? "Veg" : "Non-Veg";
  const rows = [
    ["Serving Size", item.details?.servingSize],
    ["Temperature", item.details?.temperature],
    ["Allergens", item.details?.allergens],
    ["Dietary Preference", diet],
    ["Nutritional Value", item.details?.nutrition && `Macros: ${item.details.nutrition}`],
    ["Disclaimer", item.details?.nutrition && DISCLAIMER],
  ].filter(([, v]) => v);
  const serves = `Serves ${item.serves}`;

  const node = el(html`<main class="screen pd pd--food">
    <header class="pdbar" aria-hidden="true">
      <div class="pdbar__bg"><img src="${item.image}" alt="" /></div>
      <div class="pdbar__txt"><p class="pdbar__t">${item.name}</p><p class="pdbar__s">${money(item.price)} <span>·</span> ${serves}</p></div>
    </header>
    ${circleBtn("back", icons.back(20), "Back", "cbtn--float pd__back")}
    <div class="pd__media">
      <img class="${item.imageFit === "contain" ? "is-contain" : ""}" src="${item.image}" alt="${item.name}" fetchpriority="high" />
    </div>
    <section class="pd__body">
      <div class="pd__chips">${itemMark(item, "md")}<span class="pd__serves">${serves}</span>${item.badge ? html`<span class="chip chip--butter${item.badge === "Bestseller" ? " shine" : ""}">${item.badge}</span>` : ""}</div>
      <h1 class="pd__t">${item.name}</h1>
      ${item.longDescription ? html`<p class="pd__d">${item.longDescription}</p>` : ""}
      <div class="pd__buy">
        <p class="pd__p">${money(item.price)}</p>
        ${addControl(item, { size: "lg" })}
      </div>
    </section>
    ${rows.length ? html`<dl class="pd__facts" id="pd-facts-${item.id}">${rows.map(([k, v]) => html`<div class="pd__row"><dt>${k}</dt><dd>${v}</dd></div>`)}</dl>` : ""}
  </main>`);

  // Top bar: fades in over the last 70px before the photo leaves the screen.
  const bar = node.querySelector(".pdbar");
  const media = node.querySelector(".pd__media");
  let raf = 0;
  const update = () => {
    raf = 0;
    const end = media.offsetHeight - bar.offsetHeight;
    const t = Math.min(1, Math.max(0, (scrollY - (end - 70)) / 70));
    node.style.setProperty("--bar", t.toFixed(3));
    bar.setAttribute("aria-hidden", String(t < 0.5));
  };
  const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
  addEventListener("scroll", onScroll, { passive: true });
  addEventListener("resize", onScroll);

  return {
    el: node,
    afterMount: update,
    destroy() { removeEventListener("scroll", onScroll); removeEventListener("resize", onScroll); if (raf) cancelAnimationFrame(raf); },
  };
}
