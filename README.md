# RestoPlus

Application web de commande et de gestion d’un restaurant. Le Frontend React 18 dialogue avec une API Express 5. Les comptes, les sessions, le catalogue, les paniers et les commandes résident dans SQLite.

Le [dossier Backend](docs/BACKEND.md) contient les contrats REST, les choix techniques, la matrice BACK01–BACK16, les résultats des tests et le déroulé de soutenance. Les fonctionnalités et la liste de vérification du Frontend sont conservées ci-dessous.

## Démarrage sous Windows

Utiliser Node.js 24.12 ou plus récent de la branche 24, avec npm. Les commandes ont été exécutées sous PowerShell avec Node 24.19.0 et npm 11.17.0. SQLite est fourni par Node. Aucun serveur de base de données ni Docker à installer.

Dans le premier terminal, depuis la racine du dépôt, installer puis initialiser la démonstration locale.

```powershell
npm.cmd ci
npm.cmd run migrate
npm.cmd run demo
npm.cmd run api
```

Dans un second terminal, à la même racine, démarrer l’interface.

```powershell
npm.cmd run dev
```

Ouvrir [RestoPlus](http://localhost:5173) et [la santé via le proxy](http://localhost:5173/api/health). L’API écoute sur [127.0.0.1:3001](http://127.0.0.1:3001/api/health). Utiliser le même hôte pour toutes les pages du navigateur. Arrêter chaque processus avec Ctrl+C. Aux lancements suivants, seules les commandes `npm.cmd run api` et `npm.cmd run dev` sont nécessaires.

### Base de données et comptes de démonstration

- `npm.cmd run migrate` applique les migrations manquantes. L’API le fait aussi au démarrage, sans vider ni réensemencer la base.
- `npm.cmd run seed` importe uniquement les 6 catégories et 23 plats d’origine avec leurs identifiants et images. Une nouvelle exécution conserve les changements et les suppressions logiques.
- `npm.cmd run demo` inclut le catalogue et crée les comptes fictifs manquants en développement. Les identifiants suivants sont publics et exclusivement destinés à une machine locale. Ne pas déployer la base de démonstration.
- Les commandes sont créées par les clients. Le tableau de bord est donc vide au premier lancement. Les anciennes clés du prototype restent dans leur navigateur d’origine, sans être lues, effacées ni importées.
- L’inscription publique crée uniquement un client. La page de connexion préremplit les identifiants de démonstration en développement. Les mots de passe de démonstration sont exclus du bundle de production.

| Rôle | Email | Mot de passe local |
| --- | --- | --- |
| Administrateur | `admin@restoplus.com` | `admin123` |
| Client | `client@restoplus.com` | `client123` |
| Second client | `sofia@restoplus.com` | `sofia123` |

### Configuration

Le fichier `.env` est facultatif. Copier `.env.example` s’il faut personnaliser les valeurs. En son absence, le message de Node indiquant que le fichier manque est normal.

| Variable | Valeur et effet |
| --- | --- |
| `NODE_ENV` | Développement par défaut, fichier `backend/data/restoplus.sqlite`. En `production`, fichier distinct `backend/data/production.sqlite`, cookie Secure et comptes de démo désactivés. |
| `PORT` | Port API 3001, lu également par le proxy Vite. Redémarrer les deux processus après modification. |
| `SESSION_HOURS` | Durée absolue en heures, 12 par défaut, de 60 secondes à 7 jours. |
| `APP_ORIGIN` | Origine publique exacte sans barre finale, obligatoire en HTTPS en production. Par défaut, localhost et 127.0.0.1 sur les ports 5173, 4173 et celui de l’API en développement. |

En cas de port occupé, examiner `Get-NetTCPConnection -State Listen -LocalPort 3001,5173`. Pour déplacer Vite, utiliser par exemple `npm.cmd run dev -- --port 5180` et définir `APP_ORIGIN=http://localhost:5180` dans le fichier local avant de démarrer l’API.

### Tests et compilation

```powershell
npm.cmd test
npm.cmd run test:e2e
npm.cmd run build
npm.cmd run preview
```

Les tests HTTP utilisent un fichier temporaire. Les tests Playwright démarrent une instance Vite sur 5188, une API sur un port libre, une base SQLite en mémoire et des profils Chrome isolés. Chrome doit être installé. Pour Edge, définir `$env:BROWSER_CHANNEL = 'msedge'` dans ce terminal. Le serveur de prévisualisation attend l’API locale et sert le build sur [localhost:4173](http://localhost:4173).

Pour un déploiement, servir uniquement `dist/` derrière HTTPS avec retour vers `index.html` sur les routes React et acheminer `/api` vers l’API locale. Garder la base sur disque persistant et prévoir sa sauvegarde. L’administrateur de production doit être provisionné hors inscription publique. Aucun compte de production n’est livré.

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
- Catalogue and status changes are refreshed after writes, on return to the tab and every five seconds in visible tabs.

### Shared behaviour
- Role-based routing: clients cannot enter `/admin`, administrators are kept out of client ordering pages, and guests are redirected to sign in with a safe return path.
- Tabs in one browser profile share a session. Use separate profiles to demonstrate the client and administrator simultaneously.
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

## Architecture

- **Présentation.** React 18, React Router 7, Vite 7 et les composants CSS existants. Les services de `src/services/` passent par `api.js`. Les contextes gèrent le chargement et invalident leurs données lors des changements de session.
- **Métier.** `backend/server.js` démarre Express. `backend/app.js` associe routes, permissions et services. Les règles de `backend/services/` valident les demandes côté serveur. Les transitions sont partagées avec `src/utils/orderStatus.js`.
- **Données.** `backend/db.js` encapsule SQLite, les transactions et les migrations. `backend/migrations/001.sql` définit les relations, `backend/repositories/orders.js` enregistre et reconstruit les commandes. `backend/seed.js` exécute les imports explicites depuis `backend/catalogData.js`.
- **Qualité.** `backend/tests/api.test.js` vérifie les routes et la persistance. `backend/tests/browser.js` valide les parcours dans le navigateur.

### Périmètre

Une seule instance locale et un seul restaurant. Les notes et coordonnées accompagnent la commande. Aucun paiement, GPS, envoi d’email ou programme de fidélité. Les photos Unsplash nécessitent un accès réseau. Le composant FoodImage d’origine affiche son état de remplacement en cas d’indisponibilité.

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
