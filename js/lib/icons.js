import { raw } from "./dom.js";

const svg = (body, { size = 24, vb = "0 0 24 24", stroke = 2, fill = "none" } = {}) =>
  raw(`<svg class="ic" width="${size}" height="${size}" viewBox="${vb}" fill="${fill}" stroke="currentColor" stroke-width="${stroke}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${body}</svg>`);

export const icons = {
  back: (s = 22) => svg('<path d="M15 5l-7 7 7 7"/>', { size: s, stroke: 2 }),
  search: (s = 22) => svg('<circle cx="10.5" cy="10.5" r="6.5"/><path d="M20 20l-4.6-4.6"/>', { size: s, stroke: 2.2 }),
  close: (s = 14) => svg('<path d="M6 6l12 12M18 6L6 18"/>', { size: s, stroke: 2.2 }),
  check: (s = 16) => svg('<path d="M5 12.5l4.5 4.5L19 7.5"/>', { size: s, stroke: 2.6 }),
  chevronDown: (s = 14) => svg('<path d="M5 9l7 7 7-7"/>', { size: s, stroke: 3 }),
  chevronRight: (s = 16) => svg('<path d="M9 5l7 7-7 7"/>', { size: s, stroke: 2.2 }),
  plus: (s = 14) => svg('<path d="M12 5v14M5 12h14"/>', { size: s, stroke: 2.6 }),
  minus: (s = 14) => svg('<path d="M5 12h14"/>', { size: s, stroke: 2.6 }),
  note: (s = 18) => svg('<path d="M5 4h10l4 4v12H5z"/><path d="M9 12h6M9 16h4"/>', { size: s, stroke: 1.8 }),
  clock: (s = 16) => svg('<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>', { size: s, stroke: 2 }),
  receipt: (s = 18) => svg('<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6"/>', { size: s, stroke: 1.8 }),
  logout: (s = 18) => svg('<path d="M14 4h4a2 2 0 012 2v12a2 2 0 01-2 2h-4M10 16l-4-4 4-4M6 12h10"/>', { size: s, stroke: 1.8 }),
  bag: (s = 18) => svg('<path d="M5 8h14l-1 12H6z"/><path d="M9 8V6a3 3 0 016 0v2"/>', { size: s, stroke: 1.9 }),
  forkSpoon: (s = 26) => raw(`<svg class="ic" width="${s}" height="${s}" viewBox="0 0 26 26" fill="currentColor" aria-hidden="true"><path d="M6.2 2.6c.5 0 .9.4.9.9v5h1V3.5a.9.9 0 011.8 0v5h1v-5a.9.9 0 011.8 0v6a3.4 3.4 0 01-2.6 3.3v9.6a1.5 1.5 0 01-3 0v-9.6a3.4 3.4 0 01-2.6-3.3v-6c0-.5.4-.9.9-.9z"/><path d="M18.4 2.6c1.8 0 3.1 2.1 3.1 4.9 0 2.3-1 4.2-2.3 4.7v10.2a1.5 1.5 0 01-3 0V12.2c-1.3-.5-2.3-2.4-2.3-4.7 0-2.8 1.3-4.9 3.1-4.9z"/></svg>`),
  cutlery: (s = 20) => raw(`<svg class="ic" width="${s}" height="${s}" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M6 2.5c.5 0 .9.4.9.9V8h.9V3.4a.9.9 0 011.8 0V8h.9V3.4a.9.9 0 011.8 0v5.4a3.3 3.3 0 01-2.5 3.2V21a1.4 1.4 0 01-2.8 0v-9a3.3 3.3 0 01-2.5-3.2V3.4c0-.5.4-.9.9-.9zM17.6 2.5c1.4 0 2.4 2.2 2.4 6.2 0 2.4-.8 3.5-1.9 3.9V21a1.4 1.4 0 01-2.8 0V4c0-.8.9-1.5 2.3-1.5z"/></svg>`),
  /** Table-and-chairs mark from the Figma table badge: filled silhouette, 44:30. `s` is the width in px. */
  table: (s = 21) => raw(`<svg class="ic ic--table" width="${s}" height="${Math.round(s * 490 / 712 * 10) / 10}" viewBox="108 92 712 490" fill="currentColor" aria-hidden="true" focusable="false">
    <g>
      <path d="M120 198a26 26 0 0152 0v180h126a24 24 0 0124 24l13 166a10 10 0 01-10 11h-18a10 10 0 01-10-8l-29-139h-98l-18 138a10 10 0 01-10 9h-20a9 9 0 01-9-10z"/>
      <path d="M258 268h94v70a24 24 0 01-24 24h-52a28 28 0 01-28-28c0-24 4-46 10-66z"/>
      <path d="M364 268h93v78a22 22 0 01-22 22h-49a22 22 0 01-22-22z"/>
    </g>
    <g transform="matrix(-1 0 0 1 927 0)">
      <path d="M120 198a26 26 0 0152 0v180h126a24 24 0 0124 24l13 166a10 10 0 01-10 11h-18a10 10 0 01-10-8l-29-139h-98l-18 138a10 10 0 01-10 9h-20a9 9 0 01-9-10z"/>
      <path d="M258 268h94v70a24 24 0 01-24 24h-52a28 28 0 01-28-28c0-24 4-46 10-66z"/>
      <path d="M364 268h93v78a22 22 0 01-22 22h-49a22 22 0 01-22-22z"/>
    </g>
    <circle cx="463.5" cy="104" r="9"/>
    <path d="M362 202c8-62 58-90 101.5-90s93.5 28 101.5 90z"/>
    <path d="M352 200h223a10 10 0 010 20H352a10 10 0 010-20z"/>
    <path d="M282 230h363a20 20 0 0120 15l3 25H259l3-25a20 20 0 0120-15z"/>
    <path d="M450 385a14 14 0 0128 0v140c0 10 30 18 52 30 10 6 10 23-4 23H402c-14 0-14-17-4-23 22-12 52-20 52-30z"/>
  </svg>`),
  spark: (s = 18) => raw(`<svg class="ic" width="${s}" height="${s}" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2c.6 4.9 3.1 7.4 8 8-4.9.6-7.4 3.1-8 8-.6-4.9-3.1-7.4-8-8 4.9-.6 7.4-3.1 8-8z"/></svg>`),
};

/** Veg / non-veg indicator square used across cards and detail. */
/** A dish's food-type mark: the yellow egg mark when it contains egg (item.egg), otherwise veg / non-veg. */
export function itemMark(item, size = "md") {
  return item.egg
    ? raw(`<span class="vm vm--egg vm--${size}" role="img" aria-label="Contains egg"><i></i></span>`)
    : vegMark(item.veg, size);
}

export function vegMark(isVeg, size = "md") {
  return raw(isVeg
    ? `<span class="vm vm--veg vm--${size}" role="img" aria-label="Vegetarian"><i></i></span>`
    : `<span class="vm vm--nonveg vm--${size}" role="img" aria-label="Non-vegetarian"><i></i></span>`);
}
