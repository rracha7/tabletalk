import { html, el } from "../lib/dom.js";
import { icons } from "../lib/icons.js";
import { getState } from "../store.js";
import { sectionHead, rail, poweredBy } from "../ui/components.js";
import { dragScroll } from "../ui/drag-scroll.js";

export function vegToggle(on) {
  return html`<button class="vegtog ${on ? "is-on" : ""}" data-action="veg-toggle" role="switch" aria-checked="${on ? "true" : "false"}" aria-label="Veg only">
    <span class="vegtog__l">VEG</span><span class="vegtog__track"><span class="vegtog__knob"></span></span>
  </button>`;
}

export function searchBar({ hint, vegOn, asLink = true, value = "", back = false }) {
  return html`<div class="sbar${back ? " sbar--back" : ""}">
    ${back ? html`<button class="sbar__back" type="button" data-action="back" aria-label="Back">${icons.back(20)}</button>` : ""}
    ${asLink
      ? html`<a class="sbar__field" href="#/search" aria-label="Search the menu">${icons.search(20)}<span class="sbar__ph">Search “<span data-hint>${hint}</span>”</span></a>`
      : html`<label class="sbar__field">${back ? "" : icons.search(20)}<span class="sr-only">Search the menu</span><input class="sbar__in" type="search" enterkeyhint="search" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Search “${hint}”" value="${value}" autofocus /></label>`}
    ${vegToggle(vegOn)}
  </div>`;
}

export function categoryGrid(categories) {
  // Two-row grid flows column-first; interleave so row 1 holds the first half, row 2 the second.
  const half = Math.ceil(categories.length / 2);
  const ordered = categories.slice(0, half).flatMap((c, i) => (categories[half + i] ? [c, categories[half + i]] : [c]));
  return html`<nav class="cats no-scrollbar" aria-label="Menu categories">
    ${ordered.map((c) => html`<a class="cats__i" href="#/c/${c.id}">
      <span class="cats__img"><img src="${c.icon}" alt="" width="72" height="72" loading="lazy" decoding="async" /></span>
      <span class="cats__n">${c.name}</span>
    </a>`)}
  </nav>`;
}

export function render({ menu, state }) {
  const { restaurant, categories, items } = menu;
  const veg = state.vegMode;
  const visible = items.filter((i) => !veg || i.veg);
  const rawName = state.session?.user?.name?.trim() || "";
  const name = rawName && rawName[0].toUpperCase() + rawName.slice(1);

  const sections = restaurant.sections.map((sec) => {
    if (sec.type === "promo") {
      const p = restaurant.promos.find((x) => x.id === sec.promoId);
      return p ? html`<section class="promo" aria-label="Offer"><img src="${p.image}" alt="${p.alt}" loading="lazy" decoding="async" width="2000" height="667" /></section>` : "";
    }
    const list = sec.tag ? visible.filter((i) => i.tags?.includes(sec.tag))
      : sec.badge ? visible.filter((i) => i.badge === sec.badge)
      : visible.filter((i) => i.categoryId === sec.categoryId);
    if (!list.length) return "";
    const sub = sec.style === "flourish" ? "" : sec.subtitle || `${list.length} items`;
    return html`<section class="hsec${sec.bg === "cream" || sec.bg === "cream-deep" ? " hsec--cream" : ""}${sec.bg === "cream-deep" ? " hsec--deep" : ""}${sec.animated ? " hsec--live" : ""}" aria-labelledby="sec-${sec.id}">
      <div class="hsec__head">
        ${sectionHead(sec.title, sub, { accent: sec.style === "accent", flourish: sec.style === "flourish", id: `sec-${sec.id}`, icon: sec.icon, iconHeight: sec.iconHeight, twinkle: sec.animated })}
        ${sec.categoryId ? html`<a class="hsec__all" href="#/c/${sec.categoryId}">See all ${icons.chevronRight(14)}</a>` : ""}
      </div>
      ${rail(list.slice(0, 8), { badge: !sec.badge, compact: !sec.badge })}
    </section>`;
  });

  const node = el(html`<main class="screen home">
    <header class="hero">
      <div class="hero__slides" aria-hidden="true">
        ${restaurant.heroes.map((src, i) => html`<img class="hero__img ${i === 0 ? "is-on" : ""}" src="${src}" alt="" ${i ? html`loading="lazy"` : html`fetchpriority="high"`} decoding="async" />`)}
      </div>
      <div class="hero__top">
        <div class="hero__hi">
          <h1 class="hero__name">Hi ${name || "there"},</h1>
          <p class="hero__welcome">Welcome to ${restaurant.name}</p>
        </div>
        <button class="tbadge" data-action="table-menu" aria-label="Table ${state.table}. Open your orders and account">
          ${icons.table(21)}<b>${state.table}</b>
        </button>
      </div>
      ${searchBar({ hint: restaurant.searchHints[0], vegOn: veg })}
      <p class="sr-only">Made fresh everyday</p>
    </header>

    ${categoryGrid(categories)}

    ${visible.length ? sections : html`<div class="state"><p class="state__t">No veg dishes here yet</p><p class="state__s">Turn off Veg mode to see the full menu.</p></div>`}

    ${poweredBy(restaurant.footerBanner)}
  </main>`);

  /* hero crossfade + rotating search hint */
  const slides = [...node.querySelectorAll(".hero__img")];
  const hintEl = node.querySelector("[data-hint]");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let n = 0;
  const timer = setInterval(() => {
    if (document.hidden) return;
    n++;
    if (!reduce && slides.length > 1) { slides.forEach((s, i) => s.classList.toggle("is-on", i === n % slides.length)); }
    if (hintEl) {
      hintEl.classList.add("is-out");
      setTimeout(() => { hintEl.textContent = restaurant.searchHints[n % restaurant.searchHints.length]; hintEl.classList.remove("is-out"); }, 220);
    }
  }, 4000);

  const undrag = dragScroll(node.querySelector(".cats"));

  return { el: node, destroy: () => { clearInterval(timer); undrag(); } };
}
