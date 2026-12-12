/**
 * Single entry point for data access. Screens import from here only and never
 * know whether data comes from the REST API or the development mocks.
 */
import { config } from "../config.js";
import * as live from "./api.js";
import * as mock from "./mock.js";

const impl = config.useMocks ? mock : live;

export const auth = impl.authApi;
export const orders = impl.orderApi;
export { ApiError, setAuthToken } from "./http.js";

/* ---- Menu, cached per restaurant for the session ---- */
const menuCache = new Map();

/** Loads restaurant, categories and items together; cached so navigation is instant. */
export function loadMenu(restaurantId, { force = false } = {}) {
  if (!force && menuCache.has(restaurantId)) return menuCache.get(restaurantId);
  const p = Promise.all([
    impl.menuApi.getRestaurant(restaurantId),
    impl.menuApi.getCategories(restaurantId),
    impl.menuApi.getItems(restaurantId),
  ]).then(([restaurant, categories, items]) => {
    const byId = new Map(items.map((i) => [i.id, i]));
    return { restaurant, categories, items, byId };
  });
  menuCache.set(restaurantId, p);
  p.catch(() => menuCache.delete(restaurantId));
  return p;
}

export function peekMenu(restaurantId) { return menuCache.get(restaurantId); }
