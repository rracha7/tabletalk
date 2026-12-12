import { config } from "../config.js";

export class ApiError extends Error {
  constructor(message, { status = 0, code = "network", details } = {}) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

let authToken = null;
export const setAuthToken = (t) => { authToken = t || null; };

/** Thin fetch wrapper: JSON in/out, timeout, bearer auth, typed errors. */
export async function request(path, { method = "GET", body, signal } = {}) {
  if (!config.apiBaseUrl) throw new ApiError("The menu service is not configured.", { code: "not_configured" });
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), config.requestTimeoutMs);
  signal?.addEventListener("abort", () => ctrl.abort(), { once: true });
  try {
    const res = await fetch(config.apiBaseUrl.replace(/\/$/, "") + path, {
      method,
      signal: ctrl.signal,
      headers: {
        Accept: "application/json",
        ...(body ? { "Content-Type": "application/json" } : {}),
        ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    });
    const data = res.status === 204 ? null : await res.json().catch(() => null);
    if (!res.ok) {
      throw new ApiError(data?.message || `Request failed (${res.status})`, { status: res.status, code: data?.code || "http_error", details: data });
    }
    return data;
  } catch (err) {
    if (err instanceof ApiError) throw err;
    if (err.name === "AbortError") throw new ApiError("The connection timed out. Check your network and try again.", { code: "timeout" });
    throw new ApiError("You seem to be offline. Check your connection and try again.", { code: "network" });
  } finally {
    clearTimeout(timer);
  }
}
