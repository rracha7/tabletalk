import { html, el } from "../lib/dom.js";
import { productCard, sectionHead, rail, emptyState } from "../ui/components.js";
import { searchBar, timeSlotOf, msToNextSlot } from "./home.js";
import { getState } from "../store.js";
import { replaceSilently } from "../router.js";

const norm = (s) => s.toLowerCase().normalize("NFKD").replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();

/** Ranks dishes: name prefix > name word > keyword/category > description. */
export function searchItems(menu, q, vegOnly) {
  const query = norm(q);
  if (!query) return [];
  const terms = query.split(" ");
  const catName = new Map(menu.categories.map((c) => [c.id, norm(c.name)]));
  return menu.items
    .filter((i) => !vegOnly || i.veg)
    .map((i) => {
      const name = norm(i.name);
      const hay = [name, norm(i.description), ...(i.keywords || []).map(norm), catName.get(i.categoryId)].join(" | ");
      if (!terms.every((t) => hay.includes(t))) return null;
      let score = 0;
      if (name.startsWith(query)) score += 6;
      if (name.includes(query)) score += 3;
      terms.forEach((t) => { if (name.split(" ").some((w) => w.startsWith(t))) score += 2; });
      if (i.badge) score += 0.5;
      return { i, score };
    })
    .filter(Boolean)
    .sort((a, b) => b.score - a.score)
    .map((x) => x.i);
}

export function render({ menu, query, state }) {
  const hint = menu.restaurant.searchHints[1] || menu.restaurant.searchHints[0];
  const node = el(html`<main class="screen search">
    <div class="search__bar">
      ${searchBar({ hint, vegOn: state.vegMode, asLink: false, value: query.q || "", back: true })}
    </div>
    <div class="search__body" data-body aria-live="polite"></div>
  </main>`);
  const input = node.querySelector(".sbar__in");
  const body = node.querySelector("[data-body]");

  const paint = () => {
    const q = input.value;
    const veg = getState().vegMode;
    replaceSilently(`/search${q.trim() ? `?q=${encodeURIComponent(q.trim())}` : ""}`);
    if (!q.trim()) {
      // Same time-of-day block as Home (icon, title, subtitle and that slot's dishes).
      const base = menu.restaurant.sections.find((x) => x.id === "breakfast");
      const sec = base && timeSlotOf(base);
      const ok = (i) => i && (!veg || i.veg);
      const picks = !sec ? []
        : sec.items ? sec.items.map((id) => menu.items.find((i) => i.id === id)).filter(ok)
        : menu.items.filter((i) => i.tags?.includes(sec.tag) && ok(i)).slice(0, 8);
      body.innerHTML = picks.length
        ? String(html`<section class="hsec search__best" aria-labelledby="search-sec-breakfast">${sectionHead(sec.title, sec.subtitle, { id: "search-sec-breakfast", icon: sec.icon })}${rail(picks, { compact: true })}</section>`)
        : "";
      return;
    }
    const results = searchItems(menu, q, veg);
    const cats = menu.categories.filter((c) => !c.backSoon && norm(c.name).includes(norm(q)));
    body.innerHTML = results.length || cats.length
      ? String(html`
        ${cats.length ? html`<div class="search__cats">${cats.map((c) => html`<a class="chip chip--outline" href="#/c/${c.id}"><img src="${c.icon}" alt="" width="20" height="20" />${c.name}</a>`)}</div>` : ""}
        <p class="search__count">${results.length} ${results.length === 1 ? "dish" : "dishes"} for “${q.trim()}”${veg ? " in Veg mode" : ""}</p>
        <div class="grid">${results.map((i) => productCard(i))}</div>`)
      : String(html`<div class="noresult">
          <img class="noresult__img" src="assets/img/empty/no-results-cloche.png" alt="" width="240" height="237" />
          <p class="noresult__t">Oops! We couldn’t find any dishes matching “${q.trim()}”</p>
          ${veg ? html`<p class="noresult__s">Veg mode is on, so non-veg dishes are hidden. Try turning it off.</p>` : ""}
        </div>`);
  };

  let t;
  input.addEventListener("input", () => { clearTimeout(t); t = setTimeout(paint, 120); });
  input.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); input.blur(); } });
  paint();

  // While the box is empty, swap the time-of-day block when its hour arrives (and on returning to the tab).
  const timedSec = menu.restaurant.sections.find((x) => x.id === "breakfast" && x.timeSlots);
  let slotTimer = null;
  const reslot = () => {
    clearTimeout(slotTimer);
    if (!node.isConnected) return;
    if (!input.value.trim()) paint();
    if (timedSec) slotTimer = setTimeout(reslot, msToNextSlot(timedSec));
  };
  if (timedSec) slotTimer = setTimeout(reslot, msToNextSlot(timedSec));
  const onVis = () => { if (!document.hidden && timedSec && !input.value.trim()) paint(); };
  document.addEventListener("visibilitychange", onVis);

  return {
    el: node,
    afterMount: () => { input.focus({ preventScroll: true }); const v = input.value; input.setSelectionRange(v.length, v.length); },
    onVegChange(on) {
      const b = node.querySelector(".vegtog");
      b.classList.toggle("is-on", on); b.setAttribute("aria-checked", String(on));
      paint();
    },
    destroy: () => { clearTimeout(t); clearTimeout(slotTimer); document.removeEventListener("visibilitychange", onVis); },
  };
}
