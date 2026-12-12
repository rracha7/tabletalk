import { html, el, money } from "../lib/dom.js";
import { icons, vegMark } from "../lib/icons.js";
import { addControl, circleBtn, sectionHead, rail } from "../ui/components.js";
import { renderNotFound } from "./entry.js";

export function render({ params, menu, state }) {
  const item = menu.byId.get(params.id);
  if (!item) return renderNotFound();
  const cat = menu.categories.find((c) => c.id === item.categoryId);
  const more = menu.items.filter((i) => i.categoryId === item.categoryId && i.id !== item.id && (!state.vegMode || i.veg)).slice(0, 6);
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
      <div class="pd__chips">${vegMark(item.veg, "lg")}<span class="chip chip--blush">Serves ${item.serves}</span>${item.badge ? html`<span class="chip chip--butter${item.badge === "Bestseller" ? " shine" : ""}">${item.badge}</span>` : ""}</div>
      <h1 class="pd__t">${item.name}</h1>
      <p class="pd__d">${item.longDescription}</p>
      <div class="pd__buy">
        <p class="pd__p">${money(item.price)}</p>
        ${addControl(item, { size: "lg" })}
      </div>
      <button class="pd__custom" data-action="open-custom" data-id="${item.id}" aria-haspopup="dialog">${icons.note(18)}<span>Want it your way?</span>${icons.chevronRight(16)}</button>
    </section>
    ${rows.length ? html`<dl class="pd__facts">${rows.map(([k, v]) => html`<div class="pd__row"><dt>${k}</dt><dd>${v}</dd></div>`)}</dl>` : ""}
    ${more.length ? html`<section class="hsec pd__more">${sectionHead(`More ${cat?.name || "dishes"}`, null, { accent: true })}${rail(more)}</section>` : ""}
  </main>`);

  return { el: node };
}
