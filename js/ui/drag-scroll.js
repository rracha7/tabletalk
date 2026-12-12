/* Lets a mouse drag a horizontal scroller the way a finger swipes it.
   Touch and trackpads already scroll natively, so only mouse pointers are handled.
   A drag that moves more than a few pixels swallows the click that follows it,
   so letting go over a tile does not open it. */
const THRESHOLD = 5;

export function dragScroll(el) {
  let id = null, x0 = 0, s0 = 0, moved = false;

  const down = (e) => {
    if (e.pointerType !== "mouse" || e.button !== 0) return;
    id = e.pointerId; x0 = e.clientX; s0 = el.scrollLeft; moved = false;
  };
  const move = (e) => {
    if (e.pointerId !== id) return;
    const dx = e.clientX - x0;
    if (!moved && Math.abs(dx) > THRESHOLD) {
      moved = true;
      el.classList.add("is-dragging");
      el.setPointerCapture(id);
    }
    if (moved) el.scrollLeft = s0 - dx;
  };
  const up = (e) => {
    if (e.pointerId !== id) return;
    id = null;
    if (!moved) return;
    // Dropping the class turns scroll-snap back on, which settles on the nearest column.
    el.classList.remove("is-dragging");
    setTimeout(() => { moved = false; }, 0); // the click, if any, fires before this
  };
  const swallowClick = (c) => { if (moved) { c.preventDefault(); c.stopPropagation(); } };
  const noNativeDrag = (e) => e.preventDefault();

  el.addEventListener("pointerdown", down);
  el.addEventListener("pointermove", move);
  el.addEventListener("pointerup", up);
  el.addEventListener("pointercancel", up);
  el.addEventListener("dragstart", noNativeDrag);
  el.addEventListener("click", swallowClick, true);
  return () => {
    el.removeEventListener("pointerdown", down);
    el.removeEventListener("pointermove", move);
    el.removeEventListener("pointerup", up);
    el.removeEventListener("pointercancel", up);
    el.removeEventListener("dragstart", noNativeDrag);
    el.removeEventListener("click", swallowClick, true);
  };
}
