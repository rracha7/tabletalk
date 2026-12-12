/**
 * REST implementations of each service. These define the contract the
 * backend is expected to expose; until it exists, config.useMocks = true
 * routes every call to ./mock instead. Signatures must stay identical.
 */
import { request } from "./http.js";

export const authApi = {
  requestOtp: (phone) => request("/auth/otp", { method: "POST", body: { phone } }),
  verifyOtp: (phone, code) => request("/auth/otp/verify", { method: "POST", body: { phone, code } }), // -> { token, user }
  updateProfile: (patch) => request("/me", { method: "PATCH", body: patch }), // -> user
};

export const menuApi = {
  getRestaurant: (rid) => request(`/restaurants/${encodeURIComponent(rid)}`),
  // Optional per category: subcategories [{ id, name, image, fromCategory? }]; items carry subcategoryId, or a tab with
  // fromCategory lists that category's items (e.g. Coffee page "Beverages" tab shows Cold Beverages). No subcategories → no tabs.
  // Optional flags: vegFilter (default true), cardCustomization (default false: only categories that set it show the Customisation chip on cards),
  // eggFilter (default false: adds an Egg button to the Veg / Non-Veg filter). Items may set egg: true to appear under it.
  getCategories: (rid) => request(`/restaurants/${encodeURIComponent(rid)}/categories`),
  getItems: (rid) => request(`/restaurants/${encodeURIComponent(rid)}/items`),
};

export const orderApi = {
  quote: (rid, lines) => request(`/restaurants/${encodeURIComponent(rid)}/quote`, { method: "POST", body: { lines } }), // -> { subtotal, taxes:[{label,amount}], total }
  placeOrder: (payload) => request("/orders", { method: "POST", body: payload }), // -> order
  getOrder: (id) => request(`/orders/${encodeURIComponent(id)}`),
  listOrders: () => request("/orders?mine=1"),
};
