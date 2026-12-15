# RestoPlus

A complete restaurant management and online food-ordering frontend, built with **React 18**, **React Router**, **Vite**, and plain CSS. All data is simulated in the browser with a centralised service layer and `localStorage` persistence, so the full client and administrator experience works without a backend.

---

## Quick start

```bash
npm install
npm run dev
```

Open the printed local URL (by default `http://localhost:5173`).

```bash
npm run build     # production build
npm run preview   # preview the production build
```

The first run seeds the demo restaurant automatically. Seeded data is only written when a key is missing, so orders and catalogue edits survive refresh and are never silently overwritten.

### Demo credentials

| Role | Email | Password |
| --- | --- | --- |
| Administrator | `admin@restoplus.com` | `admin123` |
| Client | `client@restoplus.com` | `client123` |
| Client (additional) | `sofia@restoplus.com` | `sofia123` |

The sign-in page also has click-to-fill demo account cards.

### Resetting the demo

Open your browser devtools, delete every `localStorage` key that starts with `restoplus.v1.`, then reload. The original seed data is recreated.

---

## What is included

### Public storefront
- Branded home page with hero, category shortcuts, chef's picks, story section, and call to action.
- Menu page with a poster-style hero (oversized display headline, signature dish photo, gold "Chef's special" badge), category plate grid with badge callouts, keyword search, sorting, result count, empty state, and skeleton loading.
- Product details with imagery, description, price, availability, quantity picker, add-to-cart, and related dishes.
- Minimal public header on a rounded card over a rose backdrop: wordmark, text nav, cart button, account menu, gold "Order now" call to action, and a mobile navigation drawer.
- Accessible labels, focus states, skip link, semantic landmarks, and confirmation dialogs.

### Client area
- Register, sign in, sign out, and session persistence.
- Cart with quantity increase/decrease, remove, clear cart, unavailable-item warnings, and automatically recalculated line totals, subtotal, item count, and total.
- Checkout with contact/notes fields, validation, order summary, and a single confirmation action.
- Order confirmation with a unique `RP-XXXXXX` reference, success summary, and cleared cart.
- Order tracking with a visual status progress bar, status history timeline, saved item snapshots, contact details, and restaurant notes.
- Order history with status tabs and empty states, limited to the signed-in client's own orders.
- Profile editing for name, phone, and address.

### Administrator workspace
- Dark, dedicated admin shell with sidebar, mobile drawer, pending-order badge, and storefront shortcut.
- Dashboard derived from live order data:
  - total orders and orders placed today
  - total sales and average order value
  - orders in progress and pending confirmations
  - menu item and category counts
  - seven-day revenue chart
  - most-ordered products and status breakdown
- Received-orders list with status filters, search, responsive table/card views, and detail pages.
- Order detail with customer contact, item snapshots, status timeline, and only the status transitions allowed by the workflow.
- Category CRUD with validation, icon selection, product counts, and protection against deleting categories that still contain products.
- Product CRUD with validation, image preview, live menu-card preview, availability toggle, chef's-pick toggle, and search/category filtering.
- Immediate propagation of catalogue and status changes to the storefront and client order views.

### Shared behaviour
- Role-based routing: clients cannot enter `/admin`, administrators are kept out of client ordering pages, and guests are redirected to sign in with a safe return path.
- Cross-tab synchronisation: changes made in one tab (for example an admin status update) are reflected in other tabs.
- Toast feedback for success and failure, plus inline validation messages.
- Loading skeletons, empty states, error boundaries, 404 page, and cleanup of stale cart items.
- Fully responsive layouts at desktop, tablet, and mobile sizes with no horizontal overflow.
- Typography (Anton poster display, Fraunces headings, Manrope body), design tokens, poster/gold/blush accent scales, status colour tones, and consistent spacing/radius/shadow scales.

---

## Business rules enforced

- Every monetary value is calculated from unit price × quantity. Nothing is hardcoded.
- An order stores a snapshot of each item's name, image, unit price, and line totals, so later product edits or deletions do not change historical orders.
- New orders are created as `pending`, become visible to the client and administrator immediately, and clear the client's cart.
- The status workflow is `pending → confirmed → preparing → ready → completed`. Cancellation is only available from `pending` or `confirmed`.
- Only administrators can mutate categories, products, and order statuses.
- Only the owning client can view an order; other clients receive a safe "order not found" state.
- A category with products cannot be deleted; its products must be moved or removed first.
- Products marked unavailable stay visible on the menu but cannot be added to a cart, and checkout is blocked until they are removed.
- Dashboard statistics are computed from current order records, not static demo values.

---

## Project structure

```text
src/
├─ App.jsx                  # Route tree and providers
├─ main.jsx                 # Entry point, store initialisation
├─ components/
│  ├─ admin/                # Dashboard widgets, chart, stat cards
│  ├─ auth/                 # Split auth layout
│  ├─ cart/                 # Cart line item
│  ├─ layout/               # Public/admin shells, header, footer, logo
│  ├─ orders/               # Order cards, totals, timeline, progress, list
│  ├─ product/              # Product card and category filter
│  ├─ ui/                   # Buttons, forms, modal, drawer, badges, states
│  ├─ ErrorBoundary.jsx
│  ├─ ProtectedRoute.jsx    # RequireRole / GuestOnly guards
│  └─ ScrollToTop.jsx
├─ context/                 # Auth, data, cart and toast providers
├─ hooks/usePageTitle.js
├─ pages/
│  ├─ auth/                 # Login, register
│  ├─ client/               # Cart, checkout, success, orders, profile
│  ├─ public/               # Home, menu, product details
│  ├─ admin/                # Dashboard, orders, categories, products
│  └─ NotFoundPage.jsx
├─ services/
│  ├─ storage.js            # localStorage adapter + pub/sub
│  ├─ database.js           # Keys, first-run seeding, re-exports
│  ├─ seed.js               # Demo categories, products, users, orders
│  ├─ authService.js
│  ├─ userService.js
│  ├─ categoryService.js
│  ├─ productService.js
│  ├─ cartService.js
│  ├─ orderService.js
│  ├─ statisticsService.js
│  └─ errors.js             # ServiceError, money helpers, validation
├─ styles/
│  ├─ tokens.css            # Design tokens and fonts
│  ├─ base.css              # Reset, utilities, container, keyframes
│  ├─ components.css        # Reusable component styles
│  └─ index.css             # Shell, page layouts, responsive rules
└─ utils/                   # Formatting, status workflow, category icons
```

---

## Architecture notes

- **Centralised service layer.** Pages and contexts never touch `localStorage` directly. They call services that mimic asynchronous API behaviour, return hydrated records, enforce business rules, and raise typed `ServiceError`s. Replacing the service internals with `fetch` calls is the intended path to a real backend.
- **Single source of truth.** Every write goes through `storage.js`, which notifies subscribers. `DataContext`, `AuthContext`, and `CartContext` re-read their slices, and a `storage` event listener keeps other tabs in sync.
- **No server authentication.** Sessions are a local user id in `localStorage`. This is deliberate for the demo and must be replaced with real server-side auth before production use.
- **Predictable route guards.** `RequireRole` and `GuestOnly` centralise access control, including admin/client separation and redirect-after-login.

---

## Limitations and assumptions

- This is a **frontend-only demo**. There is no backend, database, payment processing, email delivery, or server-side authorization.
- Passwords are stored in plain text inside the local demo store. Never use this approach in production.
- Delivery is represented by contact details and order notes only; there is no GPS tracking, courier assignment, or delivery fee calculation.
- Single restaurant only — no multi-restaurant or multi-branch support.
- No loyalty points, discounts, promo codes, or payment methods.
- Imagery uses remote Unsplash URLs. If a network blocks them, the `FoodImage` component shows a graceful placeholder.
- Demo data lives in the browser, so it is per-browser and per-origin. Clearing site data resets the restaurant.

---

## Manual testing checklist

### Authentication and access
- [ ] Register with valid details, confirm redirect and signed-in header.
- [ ] Try registering with a duplicate email, short password, and mismatched passwords.
- [ ] Sign in as client and administrator; confirm each lands in the correct area.
- [ ] Sign out from the public user menu and the admin sidebar/drawer.
- [ ] Visit `/admin` as a client, `/cart` as an admin, and protected routes as a guest.
- [ ] Refresh while signed in and confirm the session persists.

### Client flow
- [ ] Filter by category, search by keyword, clear filters, and change sort order.
- [ ] Open a product, change quantity, and add it to the cart.
- [ ] Increase, decrease, remove, and clear cart lines; verify all totals.
- [ ] Open checkout, confirm the order, copy the `RP-` reference, and confirm the cart is empty.
- [ ] Track the order, refresh, and confirm the status/history persists.
- [ ] Open order history, switch status tabs, and confirm empty states appear where expected.
- [ ] Update profile details and confirm they persist after refresh.
- [ ] Try to open another client's order id; confirm the safe not-found state.

### Administrator flow
- [ ] Confirm dashboard totals match the order list and update after new orders or status changes.
- [ ] Create, edit, and delete a category; confirm a category with products cannot be deleted.
- [ ] Create a product with empty/invalid fields and confirm validation messages.
- [ ] Create a valid product, edit it, toggle availability, and delete it.
- [ ] Confirm unavailable products cannot be added to a client cart.
- [ ] Open a received order and advance it through the allowed statuses only.
- [ ] Confirm the client sees the updated status and timeline.
- [ ] Confirm cancellation is only offered from pending/confirmed.

### Quality and responsiveness
- [ ] Check desktop, tablet, and mobile widths for horizontal overflow.
- [ ] Open the public mobile drawer and the admin mobile drawer.
- [ ] Confirm destructive actions show a confirmation dialog.
- [ ] Confirm loading skeletons, empty states, toasts, and error messages appear where expected.
- [ ] Refresh after structural changes (products, categories, statuses) and verify persistence.
