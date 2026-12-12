# TableTalk — customer ordering app (Lorella Cafe)

QR-based table ordering web app. Plain HTML, CSS and ES modules. There are no dependencies and no build step.

## Run locally

```bash
python3 dev-server.py 5173
```

`dev-server.py` is the standard Python file server with caching turned off, so changes show on a normal reload.

Open `http://localhost:5173/?r=lorella&t=12` to simulate scanning the QR code on table 12.
In mock mode the OTP is **123456**.

To try it on a phone, run `python3 dev-server.py 5173 --lan`. The server then prints a link like `http://192.168.x.x:5173/?r=lorella&t=12`. Open it on a phone connected to the same Wi-Fi. If macOS asks whether to let Python accept incoming connections, allow it. Use `--lan` only on a network you trust.

## Flow

QR link → phone login → OTP → name (first visit only) → home → category / search / dish → checkout (+ note for the restaurant) → order placed → live tracking → order history.

| Route | Screen |
|---|---|
| `?r=:restaurant&t=:table` or `#/r/:rid/t/:table` | QR entry (seats the customer) |
| `#/scan` | No-table fallback (enter table number) |
| `#/login`, `#/otp`, `#/name` | Customer sign-in |
| `#/` | Home: hero, search, VEG toggle, category grid, rails, promo |
| `#/c/:id` | Category: banner, sub-section tabs (when the category has `subcategories`), Veg / Non-Veg filter, grid, Menu jump sheet |
| `#/i/:id` | Dish detail |
| `#/search?q=` | Search, showing Hearty Breakfast picks when the box is empty |
| `#/cart` | Checkout, note sheet, bill, place order |
| `#/orders`, `#/orders/:id` | Order history and tracking |

The table badge on home opens a sheet with **Your orders** and **Sign out**.

## Structure

```
index.html
css/  tokens.css (design tokens) · base.css · components.css · screens.css
js/
  main.js        routes, guards, delegated actions (add/remove, veg toggle, back)
  router.js      hash router + in-app back stack
  store.js       observable state persisted to localStorage (session, table, cart, note)
  config.js      runtime config (override with window.__TABLETALK_CONFIG__)
  services/
    index.js     the only import screens use; picks mock or live
    api.js       REST contract the backend must implement
    http.js      fetch wrapper: timeout, bearer token, typed ApiError
    mock.js      development mock with simulated latency
    mock/menu-data.js   development seed menu
  ui/            shared components, sheets, toast, order bar
  screens/       one module per screen
assets/img/      optimised images cut from the Figma exports
```

## Going live

1. Implement the endpoints listed in `js/services/api.js`.
2. Set `window.__TABLETALK_CONFIG__ = { apiBaseUrl: "https://…", useMocks: false }` before `main.js`.

No screen changes are needed. The mock tax line (5% GST) and order-status timings exist only in `mock.js`. Real values must come from the API.

## Notes on design coverage

- Built from the Figma exports: home, category (Sandwiches; Pizza & Pasta with Pizza / Pasta tabs; Coffee with Coffee / Beverages tabs, where Beverages lists the Cold Beverages drinks), customisation sheet, product detail, search active, veg-mode toast, login and checkout + note sheet.
- Designed to match but **not in Figma** (need design sign-off): OTP, name step, ADD button / quantity stepper on cards, order bar, order-placed confirmation, tracking, order history, table sheet, no-table screen and generated banners for categories without a designed one.
- Dish names, descriptions and prices in `menu-data.js` are placeholders.
- Voice ordering was removed at the client's request.
