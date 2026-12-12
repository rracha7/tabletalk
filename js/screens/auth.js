import { html, el } from "../lib/dom.js";
import { getState, setState } from "../store.js";
import { auth, ApiError } from "../services/index.js";
import { navigate } from "../router.js";
import { config } from "../config.js";

function layout(inner, { float = false } = {}) {
  return el(html`<main class="screen auth${float ? " auth--float" : ""}">
    <div class="auth__media">
      <video class="auth__video" muted loop playsinline preload="auto" disablepictureinpicture poster="assets/img/hero/login-bg-poster.jpg" aria-hidden="true">
        <source src="assets/video/login-bg-v2.mp4" type="video/mp4" />
      </video>
      <div class="auth__brand" role="img" aria-label="Powered by TableTalk">
        <svg class="auth__spark" viewBox="0 0 100 100" aria-hidden="true"><path d="M0 0C25 29 75 29 100 0C71 25 71 75 100 100C75 71 25 71 0 100C29 75 29 25 0 0Z" fill="currentColor"/></svg>
        <span class="auth__powered">Powered by</span>
        <span class="auth__word auth__word--shine">tabletalk</span>
      </div>
    </div>
    <section class="${float ? "auth__float" : "auth__panel"}">${inner}</section>
  </main>`);
}

// Keep the background video exactly where it was when the keyboard opens.
// The video layer is pinned (position: fixed) at the height measured on arrival, in px, so the keyboard
// never shrinks or re-crops it; only a real width change (rotation) re-measures it. iOS pans the page
// up when the keyboard opens, so the layer is moved by the same amount (visualViewport.offsetTop)
// to cancel the pan and keep the video still on screen.
function lockBg(node) {
  const media = node.querySelector(".auth__media");
  if (!media) return;
  const vv = window.visualViewport;
  const typing = () => node.contains(document.activeElement) && document.activeElement.matches("input, textarea");
  let baseW = 0, baseH = 0, raf = 0;
  const events = [[vv, "resize"], [vv, "scroll"], [window, "resize"], [window, "orientationchange"]].filter(([t]) => t);
  const measure = () => {
    raf = 0;
    if (!node.isConnected) { events.forEach(([t, e]) => t.removeEventListener(e, onChange)); return; }
    const w = window.innerWidth;
    const h = Math.max(window.innerHeight, vv ? vv.height + vv.offsetTop : 0);
    if (w !== baseW) { baseW = w; baseH = h; }   // first run or rotation
    else if (!typing() && h > baseH) baseH = h;  // browser bars collapsed: grow, never shrink for the keyboard
    media.style.setProperty("--auth-bg-h", `${baseH}px`);
    media.style.setProperty("--auth-bg-y", `${vv ? vv.offsetTop : 0}px`);
  };
  const onChange = () => { if (!raf) raf = requestAnimationFrame(measure); };
  events.forEach(([t, e]) => t.addEventListener(e, onChange, { passive: true }));
  measure();
}

// Background video: started from JS (not the autoplay attribute) so it stays still
// for people who ask for reduced motion; the poster frame shows until it plays.
function startBg(node) {
  lockBg(node);
  const v = node.querySelector(".auth__video");
  if (!v || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  v.muted = true;
  v.play()?.catch(() => {});
}

function setBusy(btn, busy, label) {
  btn.disabled = busy;
  btn.classList.toggle("is-busy", busy);
  if (label) btn.querySelector("span").textContent = label;
}
function showErr(node, msg) {
  const e = node.querySelector(".field__err");
  e.textContent = msg || "";
  e.hidden = !msg;
}
const nextPath = (q) => (q.next && q.next.startsWith("/") && !q.next.startsWith("//") ? q.next : "/");

/* ---------------- Phone ---------------- */
export function renderLogin({ query }) {
  const s = getState();
  if (s.session) { queueMicrotask(() => navigate(nextPath(query), { replace: true })); }
  // Floating bar over the video: pill number field + round arrow button, no sheet behind it.
  const node = layout(html`
    <h1 class="sr-only">Log in with your number</h1>
    <form class="lbar" novalidate>
      <div class="lbar__row">
        <label class="sr-only" for="phone">Mobile number</label>
        <div class="lbar__field">
          <span class="lbar__cc">+91</span><span class="lbar__div" aria-hidden="true"></span>
          <input id="phone" name="phone" class="lbar__in" type="tel" inputmode="numeric" autocomplete="tel-national" maxlength="10" placeholder="Enter phone number" value="${s.pendingPhone || ""}" autofocus />
        </div>
        <button class="lbar__go" type="submit" aria-label="Continue" disabled>
          <svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path d="M4 12h15.5M13 5.5 19.5 12 13 18.5" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>
        </button>
      </div>
      <p class="field__err lbar__err" role="alert" hidden></p>
      <p class="lbar__note">Just one quick step to get your table ready!</p>
    </form>`, { float: true });
  const form = node.querySelector("form");
  const input = form.phone;
  const btn = form.querySelector("button");
  const sync = () => {
    input.value = input.value.replace(/\D/g, "").slice(0, 10);
    const ok = /^[6-9]\d{9}$/.test(input.value);
    btn.disabled = !ok;
    btn.classList.toggle("is-ready", ok);
    if (input.value.length === 10 && !ok) showErr(node, "Indian mobile numbers start with 6, 7, 8 or 9.");
    else showErr(node, "");
  };
  input.addEventListener("input", sync);
  sync();
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (btn.disabled) return;
    setBusy(btn, true);
    btn.setAttribute("aria-label", "Sending code");
    try {
      const res = await auth.requestOtp(input.value);
      setState({ pendingPhone: input.value, otpMeta: { sentAt: Date.now(), resendIn: res.resendInSeconds || 30, devHint: res.devHint } });
      navigate(`/otp${query.next ? `?next=${encodeURIComponent(query.next)}` : ""}`);
    } catch (err) {
      showErr(node, err instanceof ApiError ? err.message : "Couldn't send the code. Try again.");
      setBusy(btn, false);
      btn.setAttribute("aria-label", "Continue");
      btn.disabled = false;
    }
  });
  return { el: node, afterMount: () => { startBg(node); input.focus({ preventScroll: true }); } };
}

/* ---------------- OTP ---------------- */
export function renderOtp({ query }) {
  const s = getState();
  if (!s.pendingPhone) { queueMicrotask(() => navigate("/login", { replace: true })); }
  const phone = s.pendingPhone || "";
  const masked = phone ? `+91 ${phone.slice(0, 5)} ${phone.slice(5)}` : "";
  const node = layout(html`
    <h1 class="auth__t">Enter the 6-digit code</h1>
    <p class="auth__s">Sent to ${masked} <button class="link" type="button" data-action="go" data-to="/login">Change</button></p>
    <form class="auth__form" novalidate>
      <label class="sr-only" for="otp">One-time code</label>
      <div class="otp" data-otp>
        <input id="otp" name="otp" class="otp__in" type="text" inputmode="numeric" autocomplete="one-time-code" maxlength="6" pattern="[0-9]*" autofocus />
        <div class="otp__boxes" aria-hidden="true">${Array.from({ length: 6 }, () => html`<span class="otp__box"></span>`)}</div>
      </div>
      <p class="field__err" role="alert" hidden></p>
      <button class="btn btn--press" type="submit" disabled><span>Verify</span></button>
      <p class="auth__fine"><span data-resend-label></span> <button class="link" type="button" data-resend hidden>Resend code</button></p>
      ${config.useMocks && s.otpMeta?.devHint ? html`<p class="auth__dev">${s.otpMeta.devHint}</p>` : ""}
    </form>`);
  const form = node.querySelector("form");
  const input = form.otp;
  const btn = form.querySelector("button[type=submit]");
  const boxes = [...node.querySelectorAll(".otp__box")];
  const paint = () => {
    input.value = input.value.replace(/\D/g, "").slice(0, 6);
    boxes.forEach((b, i) => { b.textContent = input.value[i] || ""; b.classList.toggle("is-active", i === Math.min(input.value.length, 5) && document.activeElement === input); });
    btn.disabled = input.value.length !== 6;
    btn.classList.toggle("is-ready", input.value.length === 6);
  };
  input.addEventListener("input", () => { showErr(node, ""); node.querySelector(".otp").classList.remove("is-error"); paint(); if (input.value.length === 6) form.requestSubmit(); });
  input.addEventListener("focus", paint);
  input.addEventListener("blur", paint);
  node.querySelector("[data-otp]").addEventListener("click", () => input.focus());
  paint();

  // resend countdown
  const label = node.querySelector("[data-resend-label]");
  const resend = node.querySelector("[data-resend]");
  let timer;
  const tick = () => {
    const meta = getState().otpMeta || { sentAt: 0, resendIn: 0 };
    const left = Math.ceil((meta.sentAt + meta.resendIn * 1000 - Date.now()) / 1000);
    if (left > 0) { label.textContent = `Didn't get it? Resend in 0:${String(left).padStart(2, "0")}`; resend.hidden = true; }
    else { label.textContent = "Didn't get it?"; resend.hidden = false; clearInterval(timer); }
  };
  tick();
  timer = setInterval(tick, 1000);
  resend.addEventListener("click", async () => {
    resend.disabled = true;
    try {
      const res = await auth.requestOtp(phone);
      setState({ otpMeta: { sentAt: Date.now(), resendIn: res.resendInSeconds || 30, devHint: res.devHint } });
      clearInterval(timer); timer = setInterval(tick, 1000); tick();
    } catch (err) { showErr(node, err.message); }
    resend.disabled = false;
  });

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (input.value.length !== 6 || btn.classList.contains("is-busy")) return;
    setBusy(btn, true, "Verifying…");
    try {
      const { token, user } = await auth.verifyOtp(phone, input.value);
      setState({ session: { token, user }, pendingPhone: null, otpMeta: null });
      navigate(user.name ? nextPath(query) : `/name${query.next ? `?next=${encodeURIComponent(query.next)}` : ""}`, { replace: true });
    } catch (err) {
      showErr(node, err instanceof ApiError ? err.message : "Couldn't verify the code. Try again.");
      node.querySelector(".otp").classList.add("is-error");
      setBusy(btn, false, "Verify");
      input.value = ""; paint(); input.focus();
    }
  });
  return { el: node, destroy: () => clearInterval(timer), afterMount: () => { startBg(node); input.focus({ preventScroll: true }); } };
}

/* ---------------- Name (first visit only) ---------------- */
export function renderName({ query }) {
  const s = getState();
  const node = layout(html`
    <h1 class="auth__t">What should we call you?</h1>
    <p class="auth__s">So the staff can greet you by name</p>
    <form class="auth__form" novalidate>
      <label class="sr-only" for="name">Your name</label>
      <input id="name" name="name" class="field" type="text" autocomplete="given-name" maxlength="40" placeholder="Your first name" value="${s.session?.user?.name || ""}" autofocus />
      <p class="field__err" role="alert" hidden></p>
      <button class="btn btn--press is-ready" type="submit"><span>Continue</span></button>
      <button class="link auth__skip" type="button" data-skip>Skip for now</button>
    </form>`);
  const form = node.querySelector("form");
  const btn = form.querySelector("button[type=submit]");
  const finish = () => navigate(nextPath(query), { replace: true });
  node.querySelector("[data-skip]").addEventListener("click", finish);
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const name = form.name.value.trim().replace(/\s+/g, " ").replace(/(^|\s)(\p{L})/gu, (m, sp, c) => sp + c.toUpperCase());
    if (name.length < 2) { showErr(node, "Enter at least 2 letters, or skip for now."); form.name.focus(); return; }
    setBusy(btn, true, "Saving…");
    try {
      const user = await auth.updateProfile({ ...s.session.user, name });
      setState({ session: { ...getState().session, user } });
      finish();
    } catch (err) {
      showErr(node, err.message || "Couldn't save your name.");
      setBusy(btn, false, "Continue");
    }
  });
  return { el: node, afterMount: () => { startBg(node); form.name.focus({ preventScroll: true }); } };
}
