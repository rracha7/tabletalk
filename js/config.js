/**
 * Runtime configuration.
 *
 * Nothing secret lives here. Override per deployment by defining
 * `window.__TABLETALK_CONFIG__` in a small inline script before main.js loads:
 *
 *   <script>window.__TABLETALK_CONFIG__ = { apiBaseUrl: "https://api.example.com", useMocks: false };</script>
 */
const defaults = {
  /** Base URL of the TableTalk REST API. Empty while no backend exists. */
  apiBaseUrl: "",
  /** When true, every service resolves from the in-browser mock layer. */
  useMocks: true,
  /** Simulated network latency for mocks, in ms. */
  mockLatency: 450,
  /** Restaurant used when someone opens the app without scanning a table QR. */
  defaultRestaurant: "lorella",
  requestTimeoutMs: 12000,
};

export const config = Object.freeze({ ...defaults, ...(window.__TABLETALK_CONFIG__ || {}) });
