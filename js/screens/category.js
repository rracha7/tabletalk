import { html, el } from "../lib/dom.js";
import { icons, vegMark } from "../lib/icons.js";
import { productCard, poweredBy, circleBtn, emptyState } from "../ui/components.js";
import { openSheet } from "../ui/overlays.js";
import { navigate } from "../router.js";
import { renderNotFound } from "./entry.js";

// Hero banner. `.chero__m` is the media layer that drifts at half scroll speed (parallax);
// `.chero__s` is the sharp art and `.chero__b` a pre-blurred copy under it, so the blur is a
// cheap crossfade instead of an animated filter. The sticky `.cbar` mirrors the same layer.
function hero(cat) {
  if (cat.hero && cat.heroHasTitle) {
    return html`<header class="chero chero--photo ${cat.id === "sandwiches" ? "chero--trim" : ""} ${cat.heroArc ? "chero--arc" : ""} ${cat.heroDome ? "chero--dome" : ""} ${cat.heroAspect ? "chero--fixed" : ""}" ${cat.heroAspect ? html`style="aspect-ratio: ${cat.heroAspect}"` : ""}>
      <div class="chero__m" data-hero-m>
        <img class="chero__b" src="${cat.hero}" alt="" aria-hidden="true" />
        <img class="chero__s" src="${cat.hero}" alt="" fetchpriority="high" />
      </div>
      <h1 class="sr-only">${cat.name}</h1>
    </header>`;
  }
  // Generated hero for categories without a designed banner: same composition as the Sandwiches header.
  const art = html`<h2 class="chero__t">${cat.name}</h2>
      <img class="chero__food" src="${cat.icon}" alt="" />
      <p class="chero__tag">${cat.tagline}</p>`;
  return html`<header class="chero chero--gen">
    <div class="chero__m" data-hero-m>
      <div class="chero__b chero__art" aria-hidden="true">${art}</div>
      <div class="chero__s chero__art" aria-hidden="true">${art}</div>
    </div>
    <h1 class="sr-only">${cat.name}</h1>
  </header>`;
}

function topBar(cat) {
  return html`<div class="cbar" data-cbar>
    <div class="cbar__bg" aria-hidden="true"></div>
    ${circleBtn("back", icons.back(20), "Back", "cbtn--hero")}
    <p class="cbar__t" aria-hidden="true">${cat.name}</p>
    <a class="cbtn cbtn--hero" href="#/search" aria-label="Search the menu">${icons.search(20)}</a>
  </div>`;
}

// Scroll-linked collapse: progress p runs 0 -> 1 while the content travels up to the bar.
// Where the browser supports CSS scroll-driven animations (iOS Safari 26+, Chrome 115+) the
// motion runs on the compositor in lockstep with the scroll, and JS only measures the range.
// Driving it from scroll events instead lags behind iOS momentum scrolling and visibly judders,
// so that path is kept only as a fallback for older browsers.
const scrollDriven = typeof CSS !== "undefined" && CSS.supports?.("animation-timeline: scroll()");

function collapseHero(node) {
  const header = node.querySelector(".chero");
  const media = header.querySelector("[data-hero-m]");
  const bar = node.querySelector("[data-cbar]");
  const mirror = media.cloneNode(true);
  mirror.removeAttribute("data-hero-m");
  mirror.querySelectorAll("[fetchpriority]").forEach((i) => i.removeAttribute("fetchpriority"));
  bar.querySelector(".cbar__bg").append(mirror);
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  let H = 0, span = 1, top = 0, raf = 0, lastW = 0;

  const measure = () => {
    H = header.offsetHeight;
    top = 0; // layout offset (ignores the screen-in transform still running on first paint)
    for (let e = header; e; e = e.offsetParent) top += e.offsetTop;
    span = Math.max(1, H - bar.offsetHeight);
    lastW = innerWidth;
    node.style.setProperty("--hero-h", `${H}px`);
    node.style.setProperty("--hero-top", `${top}px`);
    node.style.setProperty("--span", `${span}px`);
    const pos = getComputedStyle(media.querySelector(".chero__s")).objectPosition;
    if (pos) node.style.setProperty("--hero-pos", pos);
  };
  const paint = () => {
    raf = 0;
    if (!node.isConnected) return stop();
    if (scrollDriven) return;
    const s = Math.max(0, scrollY - top);
    const p = Math.min(1, s / span);
    const k = still.matches ? 0 : 0.5;            // parallax rate: banner moves up at half speed
    const t = Math.min(1, Math.max(0, (p - 0.55) / 0.45)); // bar title arrives over the last stretch
    const st = node.style;
    st.setProperty("--p", p.toFixed(4));
    st.setProperty("--py", `${(k * Math.min(s, H)).toFixed(2)}px`);
    st.setProperty("--cy", `${(-(1 - k) * Math.min(s, span)).toFixed(2)}px`);
    // Sharp art fades out a little ahead of the shrink, so its edges never read as a seam.
    st.setProperty("--fade", Math.min(1, p * 1.5).toFixed(4));
    st.setProperty("--sc", still.matches ? "1" : (1 - 0.07 * p * p).toFixed(4));
    st.setProperty("--t", t.toFixed(4));
    bar.classList.toggle("is-solid", p >= 1);
  };
  const onScroll = () => { if (!raf) raf = requestAnimationFrame(paint); };
  const onResize = () => { if (innerWidth !== lastW) measure(); onScroll(); };
  const onLoad = () => { measure(); paint(); };
  function stop() {
    removeEventListener("scroll", onScroll);
    removeEventListener("resize", onResize);
    if (raf) cancelAnimationFrame(raf);
  }
  if (scrollDriven) node.classList.add("cat--sda");
  else addEventListener("scroll", onScroll, { passive: true });
  addEventListener("resize", onResize);
  media.querySelector("img.chero__s")?.addEventListener("load", onLoad, { once: true });
  measure();
  paint();
  return stop;
}

export function render({ params, menu, state }) {
  const cat = menu.categories.find((c) => c.id === params.id);
  if (!cat) return renderNotFound();
  if (cat.backSoon) { queueMicrotask(() => navigate("/", { replace: true })); return { el: document.createElement("main") }; } // not live yet
  const own = menu.items.filter((i) => i.categoryId === cat.id);
  // A tab may list another category's dishes (fromCategory), e.g. Coffee page "Beverages" = Cold Beverages.
  const linked = (cat.subcategories || []).filter((sc) => sc.fromCategory).flatMap((sc) => menu.items.filter((i) => i.categoryId === sc.fromCategory).map((i) => ({ item: i, sub: sc.id })));
  const subOf = new Map([...own.map((i) => [i.id, i.subcategoryId]), ...linked.map((l) => [l.item.id, l.sub])]);
  const all = [...own, ...linked.map((l) => l.item)];
  const showVegFilter = cat.vegFilter !== false;
  const showEggFilter = showVegFilter && cat.eggFilter === true;
  const showNonVegFilter = showVegFilter && cat.nonVegFilter !== false;
  let filter = state.vegMode ? "veg" : null; // null | "veg" | "nonveg" | "egg"
  const subs = (cat.subcategories || []).filter((sc) => sc.showEmpty || all.some((i) => subOf.get(i.id) === sc.id));
  let sub = null; // null = All Items

  const node = el(html`<main class="screen cat ${cat.noHero ? "cat--plain" : ""} ${cat.smallVegMark ? "cat--smallvm" : ""} ${cat.compactFilter ? "cat--compact" : ""} ${cat.tightTabs ? "cat--tighttabs" : ""}">
    ${topBar(cat)}
    ${cat.noHero ? html`<h1 class="sr-only">${cat.name}</h1>` : hero(cat)}
    ${subs.length || showVegFilter ? html`<div class="cat__rail">` : ""}
    ${subs.length ? html`<nav class="subtabs ${showVegFilter ? "" : "subtabs--plain"} ${subs.some((sc) => sc.twoLine) ? "subtabs--2l" : ""} no-scrollbar" aria-label="${cat.name} sections">
      <button class="subtabs__b" data-sub="" aria-pressed="true"><span class="subtabs__ic subtabs__ic--all">${icons.forkSpoon(26)}</span><span class="subtabs__l">All Items</span></button>
      ${subs.map((sc) => html`<button class="subtabs__b" data-sub="${sc.id}" aria-pressed="false"><span class="subtabs__ic"><img src="${sc.image}" alt="" decoding="async" ${sc.iconHeight ? html`style="height:${sc.iconHeight}px"` : ""} /></span><span class="subtabs__l">${sc.twoLine ? sc.name.replace(" ", "\n") : sc.name}</span></button>`)}
    </nav>` : ""}
    ${showVegFilter ? html`<div class="vfilter" role="group" aria-label="Filter dishes">
      <button class="vfilter__b" data-filter="veg" aria-pressed="false">${vegMark(true)}<span>Veg</span><span class="vfilter__x" aria-hidden="true"></span></button>
      ${showNonVegFilter ? html`<button class="vfilter__b" data-filter="nonveg" aria-pressed="false">${vegMark(false)}<span>Non-Veg</span><span class="vfilter__x" aria-hidden="true"></span></button>` : ""}
      ${showEggFilter ? html`<button class="vfilter__b" data-filter="egg" aria-pressed="false"><span class="vm vm--egg" role="img" aria-label="Contains egg"><i></i></span><span>Egg</span><span class="vfilter__x" aria-hidden="true"></span></button>` : ""}
    </div>` : ""}
    ${subs.length || showVegFilter ? html`</div>` : ""}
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
      ? String(html`${list.map((i, n) => productCard(i, { customization: cat.cardCustomization === true, lazy: n > 3, badge: cat.cardBadges !== false }))}`)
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

  const menuBtn = node.querySelector("[data-menu]");
  menuBtn.addEventListener("click", () => {
    // The card floats just above the Menu button, and the button's spot becomes the close (✕) button.
    const r = menuBtn.getBoundingClientRect();
    openSheet({
      label: "Jump to a section",
      variant: "sheet--menu",
      closeLabel: "Close menu",
      content: String(html`<ul class="jump">${menu.categories.filter((c) => !c.backSoon).map((c) => {
          const n = menu.items.filter((i) => i.categoryId === c.id && (!state.vegMode || i.veg)).length;
          return html`<li><button class="jump__row ${c.id === cat.id ? "is-current" : ""}" data-to="${c.id}" ${c.id === cat.id ? html`aria-current="page"` : ""}>
            <span>${c.name}</span><b>${n}</b>
          </button></li>`;
        })}</ul>`),
      onClose() { menuBtn.classList.remove("is-open"); },
      onMount(panel, close) {
        menuBtn.classList.add("is-open");
        const sheet = panel.closest(".sheet");
        sheet.style.setProperty("--mb-x", `${r.left + r.width / 2}px`);
        sheet.style.setProperty("--mb-bottom", `${Math.max(12, innerHeight - r.bottom)}px`);
        panel.addEventListener("click", (e) => {
          const b = e.target.closest("[data-to]");
          if (!b) return;
          close();
          if (b.dataset.to !== cat.id) navigate(`/c/${b.dataset.to}`, { replace: true });
        });
      },
    });
  });

  let stopCollapse = null;
  return {
    el: node,
    afterMount() { if (!cat.noHero) stopCollapse = collapseHero(node); },
    destroy() { stopCollapse?.(); },
    onVegChange(on) { filter = on ? "veg" : null; paint(); },
  };
}
