/**
 * DEVELOPMENT-ONLY mock backend. Mirrors api.js signature-for-signature so
 * switching config.useMocks to false needs no other code change.
 */
import { config } from "../config.js";
import { ApiError } from "./http.js";
import { restaurant, categories, items } from "./mock/menu-data.js";

const wait = (ms = config.mockLatency) => new Promise((r) => setTimeout(r, ms * (0.6 + Math.random() * 0.8)));
const clone = (v) => JSON.parse(JSON.stringify(v));
const DEV_OTP = "123456";
const ORDERS_KEY = "tt.mock.orders";

function readOrders() {
  try { return JSON.parse(localStorage.getItem(ORDERS_KEY)) || []; } catch { return []; }
}
function writeOrders(list) {
  try { localStorage.setItem(ORDERS_KEY, JSON.stringify(list)); } catch { /* storage unavailable: keep in memory only */ }
}
let memoryOrders = null;
const getOrders = () => (memoryOrders ??= readOrders());

function assertRestaurant(rid) {
  if (rid !== restaurant.id) throw new ApiError("We couldn't find this restaurant. Scan the QR code on your table again.", { status: 404, code: "restaurant_not_found" });
}

/** Kitchen progress is simulated from elapsed time. */
const STAGES = [
  { status: "placed", after: 0 },
  { status: "preparing", after: 20_000 },
  { status: "served", after: 120_000 },
];
function withStatus(order) {
  const elapsed = Date.now() - order.placedAt;
  const current = [...STAGES].reverse().find((s) => elapsed >= s.after);
  return { ...order, status: current.status, timeline: STAGES.map((s) => ({ status: s.status, at: elapsed >= s.after ? order.placedAt + s.after : null })) };
}

function quoteLines(lines) {
  const subtotal = lines.reduce((sum, l) => {
    const item = items.find((i) => i.id === l.itemId);
    if (!item) throw new ApiError("An item in your order is no longer available.", { status: 409, code: "item_unavailable" });
    if (item.outOfStock) throw new ApiError(`${item.name} is out of stock right now.`, { status: 409, code: "item_unavailable" });
    return sum + item.price * l.qty;
  }, 0);
  // Mock tax rule only (5% GST on restaurant food). The real figure must come from the backend.
  const gst = Math.round(subtotal * 0.05 * 100) / 100;
  return { subtotal, taxes: [{ label: "GST (5%)", amount: gst }], total: Math.round((subtotal + gst) * 100) / 100 };
}

export const authApi = {
  async requestOtp(phone) {
    await wait();
    if (!/^[6-9]\d{9}$/.test(phone)) throw new ApiError("Enter a valid 10-digit mobile number.", { status: 422, code: "invalid_phone" });
    return { sent: true, resendInSeconds: 30, devHint: `Mock mode: use ${DEV_OTP}` };
  },
  async verifyOtp(phone, code) {
    await wait();
    if (code !== DEV_OTP) throw new ApiError("That code doesn't match. Check the SMS and try again.", { status: 401, code: "otp_invalid" });
    const known = JSON.parse(localStorage.getItem("tt.mock.users") || "{}");
    const user = known[phone] || { id: `u_${phone.slice(-4)}`, phone, name: "" };
    return { token: `mock.${btoa(phone)}`, user };
  },
  async updateProfile(patch) {
    await wait(250);
    const known = JSON.parse(localStorage.getItem("tt.mock.users") || "{}");
    const user = { ...(known[patch.phone] || {}), ...patch };
    known[patch.phone] = user;
    try { localStorage.setItem("tt.mock.users", JSON.stringify(known)); } catch { /* ignore */ }
    return user;
  },
};

export const menuApi = {
  async getRestaurant(rid) { await wait(250); assertRestaurant(rid); return clone(restaurant); },
  async getCategories(rid) { await wait(200); assertRestaurant(rid); return clone(categories); },
  async getItems(rid) { await wait(300); assertRestaurant(rid); return clone(items); },
};

export const orderApi = {
  async quote(rid, lines) { await wait(200); assertRestaurant(rid); return quoteLines(lines); },
  async placeOrder({ restaurantId, table, lines, note }) {
    await wait(900);
    assertRestaurant(restaurantId);
    if (!lines?.length) throw new ApiError("Your order is empty.", { status: 422, code: "empty_order" });
    const pricing = quoteLines(lines);
    const list = getOrders();
    const order = {
      id: `LC${String(1040 + list.length + 1)}`,
      restaurantId,
      table,
      note: note || "",
      lines: lines.map((l) => {
        const item = items.find((i) => i.id === l.itemId);
        return { itemId: l.itemId, name: item.name, price: item.price, qty: l.qty, veg: item.veg, image: item.image };
      }),
      ...pricing,
      placedAt: Date.now(),
    };
    list.unshift(order);
    writeOrders(list);
    return withStatus(order);
  },
  async getOrder(id) {
    await wait(200);
    const o = getOrders().find((x) => x.id === id);
    if (!o) throw new ApiError("We couldn't find that order.", { status: 404, code: "order_not_found" });
    return withStatus(clone(o));
  },
  async listOrders() { await wait(300); return getOrders().map((o) => withStatus(clone(o))); },
};

