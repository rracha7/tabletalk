/**
 * Copy deterrents for the menu: no right-click / long-press menu, no dragging photos, no copying text.
 * Screenshots can't be blocked from a web page; this only removes the easy "Save image" and "Copy" routes.
 * Text boxes (search, phone, OTP) keep their normal menu so customers can paste.
 */
const isField = (t) => t instanceof Element && !!t.closest("input, textarea, [contenteditable='true']");
document.addEventListener("contextmenu", (e) => { if (!isField(e.target)) e.preventDefault(); });
document.addEventListener("dragstart", (e) => { if (e.target instanceof HTMLImageElement) e.preventDefault(); });
["copy", "cut"].forEach((t) => document.addEventListener(t, (e) => { if (!isField(e.target)) e.preventDefault(); }));
