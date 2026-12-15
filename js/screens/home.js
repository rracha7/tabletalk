import { html, el } from "../lib/dom.js";
import { icons } from "../lib/icons.js";
import { getState } from "../store.js";
import { config } from "../config.js";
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
    ${ordered.map((c) => {
      const inner = html`<span class="cats__img"><img src="${c.icon}" alt="" width="72" height="72" loading="lazy" decoding="async" />${c.backSoon ? html`<span class="cats__soon">Back soon</span>` : ""}</span>
      <span class="cats__n">${c.name}</span>`;
      // Not-yet-live categories show on the home grid but don't open.
      return c.backSoon
        ? html`<span class="cats__i cats__i--soon" aria-disabled="true" aria-label="${c.name}, back soon">${inner}</span>`
        : html`<a class="cats__i" href="#/c/${c.id}">${inner}</a>`;
    })}
  </nav>`;
}

// A section with timeSlots takes the header and dishes of the slot for the current hour (Home and Search).
export function timeSlotOf(sec, now = new Date()) {
  const h = now.getHours() + now.getMinutes() / 60;
  const slot = sec.timeSlots?.find((t) => h >= t.from && h < t.to);
  return slot ? { ...sec, ...slot } : sec;
}
// Milliseconds until a second past the section's next slot boundary, capped at an hour
// so the timer re-aims regularly (clock changes, a phone waking from sleep).
export function msToNextSlot(sec, now = new Date()) {
  const h = now.getHours() + now.getMinutes() / 60 + now.getSeconds() / 3600;
  const bounds = [...new Set((sec.timeSlots || []).flatMap((t) => [t.from, t.to]))].map((b) => (b > h ? b : b + 24));
  return bounds.length ? Math.min((Math.min(...bounds) - h) * 3600e3 + 1000, 3600e3) : 3600e3;
}

// iPhone Safari paints the strip behind the clock and battery with the page background
// (older Safari uses theme-color). On Home both take the banner's top maroon so the banner
// reads edge to edge; other screens keep the usual beige.
const HOME_TOP = "#841929";
function topTint(on) {
  document.documentElement.classList.toggle("top-home", on);
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", on ? HOME_TOP : "#861A2D");
}

export function render({ menu, state }) {
  const { restaurant, categories, items } = menu;
  const veg = state.vegMode;
  const visible = items.filter((i) => !veg || i.veg);
  const rawName = state.session?.user?.name?.trim() || "";
  const name = rawName && rawName[0].toUpperCase() + rawName.slice(1);

  const slotOf = timeSlotOf;
  const buildSection = (sec) => {
    if (sec.type === "promo") {
      const p = restaurant.promos.find((x) => x.id === sec.promoId);
      return p ? html`<section class="promo" aria-label="Offer"><img src="${p.image}" alt="${p.alt}" loading="lazy" decoding="async" width="2000" height="667" /></section>` : "";
    }
    const list = sec.items ? sec.items.map((id) => visible.find((i) => i.id === id)).filter(Boolean)
      : sec.tag ? visible.filter((i) => i.tags?.includes(sec.tag))
      : sec.badge ? visible.filter((i) => i.badge === sec.badge)
      : visible.filter((i) => i.categoryId === sec.categoryId);
    if (!list.length) return "";
    const sub = sec.style === "flourish" ? "" : sec.subtitle || `${list.length} items`;
    return html`<section class="hsec${sec.bg === "cream" || sec.bg === "cream-deep" ? " hsec--cream" : ""}${sec.bg === "cream-deep" ? " hsec--deep" : ""}${sec.animated ? " hsec--live" : ""}" aria-labelledby="sec-${sec.id}">
      <div class="hsec__head">
        ${sectionHead(sec.title, sub, { accent: sec.style === "accent", flourish: sec.style === "flourish", id: `sec-${sec.id}`, icon: sec.icon, iconHeight: sec.iconHeight, twinkle: sec.animated })}
        ${sec.categoryId ? html`<a class="hsec__all" href="#/c/${sec.categoryId}">See all ${icons.chevronRight(14)}</a>` : ""}
      </div>
      ${rail(sec.items ? list : list.slice(0, 8), { badge: !sec.badge, compact: !sec.badge })}
    </section>`;
  };
  const sections = restaurant.sections.map((sec) => sec.timeSlots
    ? html`<div class="hsec-timed" data-timed="${sec.id}" data-slot="${slotOf(sec).title}">${buildSection(slotOf(sec))}</div>`
    : buildSection(sec));

  const node = el(html`<main class="screen home">
    <header class="hero">
      <div class="hero__slides" aria-hidden="true">
        ${restaurant.heroes.map((h, i) => typeof h === "object" && h.video
          ? html`<video class="hero__img hero__vid ${i === 0 ? "is-on" : ""}" src="${h.video}" poster="${h.poster || ""}" muted playsinline webkit-playsinline disablepictureinpicture ${restaurant.heroes.length === 1 ? html`loop autoplay` : ""} preload="${i === 0 ? "auto" : "metadata"}"></video>`
          : html`<img class="hero__img ${i === 0 ? "is-on" : ""}" src="${h}" alt="" ${i ? html`loading="lazy"` : html`fetchpriority="high"`} decoding="async" />`)}
      </div>
      <h1 class="hero__welcome">Welcome to ${restaurant.name}</h1>
      <div class="hero__bar">
        ${searchBar({ hint: restaurant.searchHints[0], vegOn: veg })}
        ${config.tableBadgeTap
          ? html`<button class="tbadge" data-action="table-menu" aria-label="Table ${state.table}. Open your orders and account">
          ${icons.table(22)}<b>${state.table}</b>
        </button>`
          : html`<div class="tbadge tbadge--label" role="img" aria-label="Table ${state.table}">
          ${icons.table(22)}<b>${state.table}</b>
        </div>`}
      </div>
      <p class="sr-only">Made fresh everyday</p>
    </header>

    ${categoryGrid(categories)}

    ${visible.length ? sections : html`<div class="state"><p class="state__t">No veg dishes here yet</p><p class="state__s">Turn off Veg mode to see the full menu.</p></div>`}

    ${poweredBy(restaurant.footerBanner)}
  </main>`);

  /* hero crossfade + rotating search hint.
     Photos stay up 4s each; a video slide plays through once, then the rotation moves on. A lone video slide loops. */
  const slides = [...node.querySelectorAll(".hero__img")];
  const hintEl = node.querySelector("[data-hint]");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let n = 0, cur = 0, slideTimer = null, alive = true;
  const timer = setInterval(() => {
    if (document.hidden) return;
    n++;
    if (hintEl) {
      hintEl.classList.add("is-out");
      setTimeout(() => { hintEl.textContent = restaurant.searchHints[n % restaurant.searchHints.length]; hintEl.classList.remove("is-out"); }, 220);
    }
  }, 4000);
  // Starts a video slide. Safari refuses play() until the element is on the page, and Low Power Mode refuses
  // autoplay altogether, so a refusal is retried on the screen's first touch/scroll instead of being dropped.
  function playVideo(v, onRefused) {
    v.muted = true; v.defaultMuted = true; v.playsInline = true;
    const p = v.play();
    if (p?.catch) p.catch(() => { onRefused?.(); armGestureStart(v); });
  }
  let gestureArmed = false;
  function armGestureStart(v) {
    if (gestureArmed) return; gestureArmed = true;
    const kick = () => { if (alive && v.classList.contains("is-on") && v.paused) v.play().catch(() => {}); };
    ["touchstart", "pointerdown", "scroll", "keydown"].forEach((ev) => window.addEventListener(ev, kick, { once: true, passive: true }));
  }
  function show(i) {
    if (!alive) return;
    clearTimeout(slideTimer);
    slides.forEach((s, k) => s.classList.toggle("is-on", k === i));
    slides.forEach((s, k) => { if (k !== i && s.tagName === "VIDEO") s.pause(); });
    cur = i;
    const s = slides[i];
    if (slides.length === 1) { if (s.tagName === "VIDEO") playVideo(s); return; }   // lone slide: the video loops itself
    if (s.tagName === "VIDEO") {
      s.currentTime = 0;
      playVideo(s, () => { if (cur === i) slideTimer = setTimeout(next, 4000); });
      s.onended = () => { if (cur === i) next(); };
      slideTimer = setTimeout(next, Math.max(4000, ((s.duration || 30) + 2) * 1000)); // safety net if "ended" never fires
    } else {
      slideTimer = setTimeout(next, 4000);
    }
  }
  function next() { if (document.hidden) { slideTimer = setTimeout(next, 1000); return; } show((cur + 1) % slides.length); }
  // Coming back to the tab/app: Safari pauses background video, so resume it.
  const onVis = () => { const s = slides[cur]; if (!document.hidden && alive && s?.tagName === "VIDEO" && s.paused) playVideo(s); };
  document.addEventListener("visibilitychange", onVis);

  const undrag = dragScroll(node.querySelector(".cats"));

  // Time-of-day sections: swap to the next slot when its hour arrives, even with the page left open.
  // The timer aims at the next boundary; returning to the tab re-checks too (phones pause timers in the background).
  let slotTimer = null;
  const timed = restaurant.sections.filter((sec) => sec.timeSlots);
  function refreshSlots() {
    clearTimeout(slotTimer);
    if (!alive || !timed.length) return;
    const now = new Date();
    timed.forEach((sec) => {
      const box = node.querySelector(`[data-timed="${sec.id}"]`);
      const cur = slotOf(sec, now);
      if (box && box.dataset.slot !== cur.title) {
        box.innerHTML = String(buildSection(cur));
        box.dataset.slot = cur.title;
      }
    });
    slotTimer = setTimeout(refreshSlots, Math.min(...timed.map((sec) => msToNextSlot(sec, now))));
  }
  const onSlotVis = () => { if (!document.hidden) refreshSlots(); };
  document.addEventListener("visibilitychange", onSlotVis);
  refreshSlots();

  return {
    el: node,
    // Start the banner only once the screen is on the page (play() on a detached <video> is refused by Safari).
    afterMount() { topTint(true); if (!reduce && slides.length) show(0); },
    destroy: () => { topTint(false); clearTimeout(slotTimer); document.removeEventListener("visibilitychange", onSlotVis); alive = false; clearInterval(timer); clearTimeout(slideTimer); document.removeEventListener("visibilitychange", onVis); slides.forEach((s) => s.tagName === "VIDEO" && s.pause()); undrag(); },
  };
}
