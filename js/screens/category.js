import { html, el } from "../lib/dom.js";
import { icons, vegMark } from "../lib/icons.js";
import { productCard, poweredBy, circleBtn, emptyState } from "../ui/components.js";
import { openSheet } from "../ui/overlays.js";
import { navigate } from "../router.js";
import { renderNotFound } from "./entry.js";

function hero(cat) {
  const nav = html`${circleBtn("back", icons.back(20), "Back", "cbtn--hero cbtn--l")}${html`<a class="cbtn cbtn--hero cbtn--r" href="#/search" aria-label="Search the menu">${icons.search(20)}</a>`}`;
  if (cat.hero && cat.heroHasTitle) {
    return html`<header class="chero chero--photo ${cat.id === "sandwiches" ? "chero--trim" : ""} ${cat.heroArc ? "chero--arc" : ""} ${cat.heroDome ? "chero--dome" : ""} ${cat.heroAspect ? "chero--fixed" : ""}" ${cat.heroAspect ? html`style="aspect-ratio: ${cat.heroAspect}"` : ""}>
      <img src="${cat.hero}" alt="" fetchpriority="high" />
      <h1 class="sr-only">${cat.name}</h1>
      ${nav}
    </header>`;
  }
  // Generated hero for categories without a designed banner: same composition as the Sandwiches header.
  return html`<header class="chero chero--gen">
    <h1 class="chero__t">${cat.name}</h1>
    <img class="chero__food" src="${cat.icon}" alt="" />
    <p class="chero__tag">${cat.tagline}</p>
    ${nav}
  </header>`;
}

export function render({ params, menu, state }) {
  const cat = menu.categories.find((c) => c.id === params.id);
  if (!cat) return renderNotFound();
  const own = menu.items.filter((i) => i.categoryId === cat.id);
  // A tab may list another category's dishes (fromCategory), e.g. Coffee page "Beverages" = Cold Beverages.
  const linked = (cat.subcategories || []).filter((sc) => sc.fromCategory).flatMap((sc) => menu.items.filter((i) => i.categoryId === sc.fromCategory).map((i) => ({ item: i, sub: sc.id })));
  const subOf = new Map([...own.map((i) => [i.id, i.subcategoryId]), ...linked.map((l) => [l.item.id, l.sub])]);
  const all = [...own, ...linked.map((l) => l.item)];
  const showVegFilter = cat.vegFilter !== false;
  const showEggFilter = showVegFilter && cat.eggFilter === true;
  let filter = state.vegMode ? "veg" : null; // null | "veg" | "nonveg" | "egg"
  const subs = (cat.subcategories || []).filter((sc) => all.some((i) => subOf.get(i.id) === sc.id));
  let sub = null; // null = All Items

  const node = el(html`<main class="screen cat">
    ${hero(cat)}
    ${subs.length ? html`<nav class="subtabs ${showVegFilter ? "" : "subtabs--plain"} no-scrollbar" aria-label="${cat.name} sections">
      <button class="subtabs__b" data-sub="" aria-pressed="true"><span class="subtabs__ic subtabs__ic--all">${icons.forkSpoon(26)}</span><span class="subtabs__l">All Items</span></button>
      ${subs.map((sc) => html`<button class="subtabs__b" data-sub="${sc.id}" aria-pressed="false"><span class="subtabs__ic"><img src="${sc.image}" alt="" decoding="async" /></span><span class="subtabs__l">${sc.name}</span></button>`)}
    </nav>` : ""}
    ${showVegFilter ? html`<div class="vfilter" role="group" aria-label="Filter dishes">
      <button class="vfilter__b" data-filter="veg" aria-pressed="false">${vegMark(true)}<span>Veg</span><span class="vfilter__x" aria-hidden="true"></span></button>
      <button class="vfilter__b" data-filter="nonveg" aria-pressed="false">${vegMark(false)}<span>Non-Veg</span><span class="vfilter__x" aria-hidden="true"></span></button>
      ${showEggFilter ? html`<button class="vfilter__b" data-filter="egg" aria-pressed="false"><span class="vm vm--egg" role="img" aria-label="Contains egg"><i></i></span><span>Egg</span><span class="vfilter__x" aria-hidden="true"></span></button>` : ""}
    </div>` : ""}
    <section class="grid" aria-live="polite" data-grid></section>
    <div class="menubtn-wrap"><button class="menubtn" data-menu aria-haspopup="dialog">${icons.cutlery(20)}<span>Menu</span></button></div>
    ${poweredBy(cat.footer || menu.restaurant.footerBanner)}
  </main>`);

  const grid = node.querySelector("[data-grid]");
  const paint = () => {
    node.querySelectorAll("[data-filter]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.filter === filter)));
    node.querySelectorAll("[data-sub]").forEach((b) => b.setAttribute("aria-pressed", String((b.dataset.sub || null) === sub)));
    const list = all.filter((i) => (!sub || subOf.get(i.id) === sub) && (filter === "veg" ? i.veg : filter === "nonveg" ? !i.veg : filter === "egg" ? i.egg === true : true));
    const label = (sub ? subs.find((sc) => sc.id === sub).name : cat.name).toLowerCase();
    grid.innerHTML = list.length
      ? String(html`${list.map((i, n) => productCard(i, { customization: cat.cardCustomization === true, lazy: n > 3 }))}`)
      : filter
        ? String(emptyState(`No ${{ veg: "veg", nonveg: "non-veg", egg: "egg" }[filter]} ${label} yet`, "Clear the filter to see everything in this section.", html`<button class="btn btn--ghost btn--sm" data-clear>Clear filter</button>`))
        : String(emptyState(`No ${label} on the menu yet`, "Dishes will appear here as soon as the cafe adds them."));
    grid.querySelector("[data-clear]")?.addEventListener("click", () => { filter = null; paint(); });
  };
  node.querySelectorAll("[data-sub]").forEach((b) => b.addEventListener("click", () => {
    sub = b.dataset.sub || null;
    paint();
  }));
  node.querySelectorAll("[data-filter]").forEach((b) => b.addEventListener("click", () => {
    filter = filter === b.dataset.filter ? null : b.dataset.filter;
    paint();
  }));
  paint();

  node.querySelector("[data-menu]").addEventListener("click", () => {
    openSheet({
      label: "Jump to a section",
      variant: "sheet--menu",
      content: String(html`<h2 class="sheet__title">Menu</h2>
        <ul class="jump">${menu.categories.map((c) => {
          const n = menu.items.filter((i) => i.categoryId === c.id && (!state.vegMode || i.veg)).length;
          return html`<li><button class="jump__row ${c.id === cat.id ? "is-current" : ""}" data-to="${c.id}" ${c.id === cat.id ? html`aria-current="page"` : ""}>
            <img src="${c.icon}" alt="" width="40" height="40" /><span>${c.name}</span><b>${n}</b>
          </button></li>`;
        })}</ul>`),
      onMount(panel, close) {
        panel.addEventListener("click", (e) => {
          const b = e.target.closest("[data-to]");
          if (!b) return;
          close();
          if (b.dataset.to !== cat.id) navigate(`/c/${b.dataset.to}`, { replace: true });
        });
      },
    });
  });

  return {
    el: node,
    onVegChange(on) { filter = on ? "veg" : null; paint(); },
  };
}
