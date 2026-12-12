/**
 * App state: a tiny observable store with localStorage persistence.
 * Session data, table and cart survive a refresh so a customer who
 * locks their phone mid-meal comes back to the same order.
 */
const KEY = "tt.state.v1";

const initial = {
  restaurantId: null,
  table: null,
  session: null,          // { token, user: { id, phone, name } }
  pendingPhone: null,     // phone awaiting OTP
  vegMode: false,
  cart: {},               // { [itemId]: qty }
  note: "",
  orderIds: [],           // orders placed this visit, newest first
};

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    return saved ? { ...initial, ...saved } : { ...initial };
  } catch { return { ...initial }; }
}

let state = load();
const listeners = new Set();

export function getState() { return state; }

export function setState(patch) {
  const next = typeof patch === "function" ? patch(state) : patch;
  const prev = state;
  state = { ...state, ...next };
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* private mode: state stays in memory */ }
  listeners.forEach((fn) => fn(state, prev));
}

/** Subscribe; returns an unsubscribe function. */
export function subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn); }

/* ---- cart helpers ---- */
export const cartQty = (id) => state.cart[id] || 0;
export const cartCount = () => Object.values(state.cart).reduce((a, b) => a + b, 0);
export function cartLines() { return Object.entries(state.cart).map(([itemId, qty]) => ({ itemId, qty })); }

export function setQty(itemId, qty) {
  setState((s) => {
    const cart = { ...s.cart };
    const q = Math.max(0, Math.min(20, qty));
    if (q === 0) delete cart[itemId]; else cart[itemId] = q;
    return { cart };
  });
}
export const addOne = (id) => setQty(id, cartQty(id) + 1);
export const removeOne = (id) => setQty(id, cartQty(id) - 1);
export const clearCart = () => setState({ cart: {}, note: "" });
