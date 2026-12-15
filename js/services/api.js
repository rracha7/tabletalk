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
  // restaurant.heroes: string image path, or { video, poster } (video slide, muted, plays through once)
  // Optional per category: backSoon (true → home tile shows a "Back soon" tag and doesn't open; the category is hidden from search and the Menu list)
  // Optional per category: noHero (true → category page has no banner; it opens on the top bar; display only)
  // Optional per category: nonVegFilter (false → hide the Non-Veg filter button; Veg/Egg stay; display only)
  // Optional per category: cardBadges (false → hide Bestseller / Chef's Special ribbons on this page only; home rows still use them)
  // Optional per category: smallVegMark (true → the veg mark on food photos uses the smaller 16px size; display only)
  // Optional per category: compactFilter (true → 10px above and below the Veg / Non-Veg filter row; display only)
  // Optional per subcategory: iconHeight (px; draws that section's tab icon smaller than the default 48px; display only)
  // Optional per category: subcategories [{ id, name, image, fromCategory?, showEmpty?, addOns? }] — addOns [{ id, name, price?, veg?, image?, icon? }]
  //   (an add-on without price or veg shows neither, e.g. Hot / Cold on coffees)
  // are listed in the Customisation sheet for that section's dishes; items carry subcategoryId, or a tab with
  // fromCategory lists that category's items (e.g. Coffee page "Beverages" tab shows Cold Beverages). No subcategories → no tabs.
  // Optional flags: vegFilter (default true), cardCustomization (default false: only categories that set it show the Customisation chip on cards;
  //   a single item can also set customisable: true, and addOns of its own to use instead of its section's;
  //   addOnsTitle, on a section or item, renames the sheet's "Add on" heading, e.g. "Temperature";
  //   addOnGroups [{ title, addOns }] on an item shows several groups, e.g. Temperature then Milk),
  // eggFilter (default false: adds an Egg button to the Veg / Non-Veg filter). Items may set egg: true to appear under it; such items show the yellow egg mark instead of veg / non-veg.
  // Optional per item: outOfStock (true → the card shows an "Out of Stock" strip, the dish can't be added, and placing an order with it fails with item_unavailable).
  getCategories: (rid) => request(`/restaurants/${encodeURIComponent(rid)}/categories`),
  getItems: (rid) => request(`/restaurants/${encodeURIComponent(rid)}/items`),
};

export const orderApi = {
  quote: (rid, lines) => request(`/restaurants/${encodeURIComponent(rid)}/quote`, { method: "POST", body: { lines } }), // -> { subtotal, taxes:[{label,amount}], total }
  placeOrder: (payload) => request("/orders", { method: "POST", body: payload }), // -> order
  getOrder: (id) => request(`/orders/${encodeURIComponent(id)}`),
  listOrders: () => request("/orders?mine=1"),
};
