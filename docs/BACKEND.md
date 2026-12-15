# RestoPlus · Dossier Backend et intégration

**Ayman Belhcen · ENSIASD Taroudant · Ingénierie logicielle**
Branche locale `feature/backend-ayman`, issue de `main` à `e996ebb`. Vérifications effectuées le 15 décembre 2026 sur Windows. Les [commandes d’installation, comptes fictifs et variables](../README.md) sont dans le README.

## Audit de départ

Le dépôt Git pointait vers `https://github.com/hanane5567/RestoPlus.git`. Le suivi de `main` était propre, sans branche de travail préexistante. Le rapport local ignoré par Git a servi à vérifier le tableau 3.1, les figures 5.1 à 5.4, le tableau 5.1 et les tests du tableau 6.1. L’audit porte sur ce rapport et le dépôt local. Aucun état en ligne de Taiga n’est attesté ici.

| État initial | Constat |
| --- | --- |
| Réel | Écrans des trois rôles, routes, formulaires, protections de navigation, filtres, tri, panier, suivi, indicateurs, gestion des erreurs et composants adaptatifs. |
| Simulé | Persistance `restoplus.v1.*`, mot de passe en clair, session par identifiant, faux délais, comptes et commandes de démonstration, calculs dans le navigateur. |
| Incomplet | Les règles existaient dans les services JavaScript. Elles pouvaient être contournées côté navigateur. La confirmation et le vidage constituaient deux écritures distinctes. |
| Absent | API, base relationnelle, autorisations serveur, transaction, partage multi-poste, tests exécutables, scripts de lint et de typage. Aucun écran indispensable manquant pour les 16 US. |
| Contraintes | React 18, Vite, services centralisés, identifiants texte, objets enrichis, USD, images locales et Unsplash, interfaces en anglais. Pas de Docker ni de technologie serveur imposée dans le dépôt ou le rapport. |

Le premier build a porté sur le Frontend d’origine. Les captures de référence ont été prises sur sa prévisualisation compilée après dépassement du délai en mode développement. Aucun fichier de style, d’image, de composant sous `src/components/` ou de route de navigation n’a été modifié.

## Matrice de traçabilité

Les noms de fichiers de la colonne métier sont relatifs à `backend/services/`, sauf indication contraire. Toutes les routes passent par `backend/app.js` et sont préfixées par `/api`. Chaque numéro TEST désigne une requête ou une série d’assertions exécutées par `backend/tests/api.test.js`. L’état indique la validation technique locale du Backend.

| Tâche | User Story | Fichiers métier | Endpoints | Tests réussis | État réel |
| --- | --- | --- | --- | --- | --- |
| BACK01 | US01 Créer un compte | auth.js | POST /auth/register | TEST01 création, TEST02 doublon | Implémentée et testée |
| BACK02 | US02 Se connecter et sortir | auth.js, ../app.js | POST /auth/login, /auth/logout, GET /auth/me | TEST03 connexion, TEST04 refus, TEST05 révocation | Implémentée et testée |
| BACK03 | US03 Consulter le menu | catalog.js, ../seed.js | GET /categories, /products | TEST06 menu public | Implémentée et testée |
| BACK04 | US04 Gérer les catégories | catalog.js | POST /categories, PUT et DELETE /categories/:id | TEST07 création et édition, TEST08 refus | Implémentée et testée |
| BACK05 | US05 Gérer les produits | catalog.js | POST /products, PUT, PATCH et DELETE /products/:id | TEST09 création et édition, TEST10 refus | Implémentée et testée |
| BACK06 | US06 Ajouter au panier | cart.js | POST /cart/items | TEST11 ajouts, TEST12 indisponibilité | Implémentée et testée |
| BACK07 | US07 Modifier le panier | cart.js | PUT et DELETE /cart/items/:id, DELETE /cart | TEST13 quantité, TEST14 retrait | Implémentée et testée |
| BACK08 | US08 Calculer le total | cart.js | GET /cart et mutations | TEST15 somme, TEST16 recalcul | Implémentée et testée |
| BACK09 | US09 Confirmer | orders.js, ../repositories/orders.js | POST /orders | TEST17 succès, TEST18 panier vide | Implémentée et testée |
| BACK10 | US10 Recevoir les commandes | orders.js | GET /admin/orders | TEST19 liste, TEST20 accès interdit | Implémentée et testée |
| BACK11 | US11 Modifier le statut | orders.js, src/utils/orderStatus.js | PATCH /admin/orders/:id/status | TEST21 transition, TEST22 refus | Implémentée et testée |
| BACK12 | US12 Suivre | orders.js | GET /orders/:id | TEST23 propriétaire, TEST24 autre client | Implémentée et testée |
| BACK13 | US13 Lire l’historique | orders.js | GET /orders/my | TEST25 historique, TEST26 liste vide | Implémentée et testée |
| BACK14 | US14 Consulter les statistiques | statistics.js | GET /admin/statistics | TEST27 indicateurs, TEST28 accès interdit | Implémentée et testée |
| BACK15 | US15 Classer les produits | statistics.js | GET /admin/popular-products | TEST29 classement, TEST30 liste vide | Implémentée et testée |
| BACK16 | US16 Lire une fiche | catalog.js | GET /products/:id | TEST31 fiche, TEST32 inconnu | Implémentée et testée |

## Présenter l’architecture et les choix

1. **Présentation.** React envoie du JSON sur la même origine via `src/services/api.js`. Le proxy configuré dans `vite.config.js` transmet `/api` à Express et empêche le service direct du dossier Backend et du PDF. React restaure la session avant d’afficher une route privée. Les modifications déclenchent une relecture. BroadcastChannel prévient les autres onglets du même profil, sans transporter les données privées. La page visible actualise aussi les données toutes les cinq secondes et au retour sur l’onglet.
2. **Métier.** `backend/config.js`, `server.js` et `app.js` configurent l’instance, les middlewares et les contrôleurs HTTP. Les services appliquent les règles des quatre sprints avec `validation.js`. Node 24 permet de réutiliser le JavaScript du projet, ses primitives cryptographiques, son moteur de test et SQLite. Express 5 assure le routage et le traitement des erreurs asynchrones.
3. **Données.** Le module `backend/db.js` ouvre le fichier, active les clés étrangères, WAL et un délai d’attente de cinq secondes, puis vérifie `user_version`. Le script `migrations/001.sql` crée le schéma initial dans une transaction. Les requêtes utilisent des paramètres liés. Les lectures et écritures de commandes sont rassemblées dans `repositories/orders.js`. Pour ce restaurant mono-instance, le stockage local évite un service système supplémentaire.

### Du modèle TP2 à SQLite

| Classes | Tables et invariants |
| --- | --- |
| Utilisateur, Client, Administrateur | Une table `users` et un discriminant `role` limité à client/admin représentent l’héritage. Email normalisé et unique. Une spécialisation n’ajoute aucun attribut obligatoire à la classe mère. |
| Categorie, Produit | `categories`, `products`. Clé étrangère obligatoire, prix en cents, drapeaux, icône et image. Les catégories actives ont un nom unique. La suppression logique protège les références. Une catégorie contenant des plats actifs ne peut pas être retirée. |
| Panier, LignePanier | `carts`, `cart_items`. Création au premier ajout, un seul panier par client, une ligne unique par couple panier/produit, de 1 à 99 unités. Un plat retiré est enlevé des paniers. Un plat temporairement indisponible reste signalé. |
| Commande, LigneCommande | `orders`, `order_items`. Chaque commande appartient à un client. Une clé étrangère composée différée vers sa première ligne exige au moins une ligne au COMMIT. Lignes et montants sont conservés, même après suppression du plat. |
| Tables techniques | `sessions` contient une empreinte et une échéance. `status_history` conserve les étapes datées sans répétition pour une commande. |

Les identifiants exposés sont des chaînes pour préserver les routes et les références d’images. Les données importées gardent leurs clés historiques. Les nouveaux objets publics ont des UUID. La référence courte RP-XXXXXX est unique. Les horodatages ISO sont en UTC. Le calendrier des indicateurs suit le fuseau du serveur.

### Expliquer une confirmation au professeur

Pour deux Margherita à 16 USD, SQLite fournit 1 600 cents par unité. Le navigateur envoie les coordonnées et la version affichée du panier. Le serveur rejette les champs comme `total`, `items`, `userId` ou `status`. Sous `BEGIN IMMEDIATE`, il relit les produits, contrôle leur disponibilité et la version, puis calcule 2 × 1 600 = 3 200 cents. Il crée l’en-tête, les lignes avec leurs prix, noms, images et catégories figés, et la première entrée du suivi. Enfin il vide le panier et valide le tout. En cas d’échec, le rollback conserve le panier et retire toute écriture partielle. Une deuxième confirmation concurrente trouve le panier vide.

Le README initial et `src/utils/orderStatus.js` définissent l’automate, que le serveur réutilise directement. Le TP2 donne des exemples d’états. Le chemin retenu est **pending → confirmed → preparing → ready → completed**. L’annulation **cancelled** est possible depuis pending et confirmed seulement. Le PATCH compare l’état présenté avec celui en base et vérifie la transition avant l’écriture conditionnelle. Un écran périmé reçoit 409.

Le compteur global comprend les annulations. Le montant des ventes, la moyenne, la courbe et les produits populaires incluent pending, confirmed, preparing, ready et completed, conformément au calcul existant. Ce montant représente la valeur commandée hors annulations, sans notion d’encaissement. Le classement additionne les quantités par identifiant, puis départage les égalités par chiffre d’affaires décroissant et identifiant. Les libellés du classement proviennent de la dernière ligne retenue.

## Contrats REST et correspondance des écrans

Les réponses utilisent le JSON sans enveloppe. Les listes vides valent `[]`. Les lectures et mutations renvoient 200 sauf indication. Les corps sont limités à 16 Kio en JSON. Toute écriture exige `X-RestoPlus: 1` et une origine autorisée si le navigateur fournit Origin. Pas de CORS ouvert. Pour les actions privées, le cookie de session suffit à identifier le propriétaire.

| Écran et accès | Méthode et chemin sous /api | Entrée → sortie |
| --- | --- | --- |
| Inscription, public | POST /auth/register | `{name,email,password}` → 201 User, session ouverte. Nom de 2 à 80 caractères et mot de passe de 6 à 128, seuil du formulaire initial. |
| Connexion, public | POST /auth/login | `{email,password}` → User et nouveau cookie. |
| Déconnexion, tous | POST /auth/logout | Aucun champ → 204, suppression serveur et expiration du cookie. |
| Restauration, connecté | GET /auth/me | User ou 401. |
| Profil, client | PATCH /auth/me | Sous-ensemble de `{name,phone,address}` → User. Adresse de 200 caractères maximum, téléphone vide ou au moins sept chiffres. |
| Menu, public | GET /categories, GET /products | Category[] et Product[] par date de création. |
| Fiche, public | GET /products/:id | Product ou 404. |
| Catégories, admin | POST /categories, PUT /categories/:id | `{name,description?,icon?}` → Category, 201 pour la création. Nom de 2 à 40, description de 180 caractères maximum. |
| Produits, admin | POST /products, PUT /products/:id | `{name,description,price,categoryId,image?,available?,featured?}` → Product, 201 pour la création. Nom de 2 à 80, description de 10 à 400, URL HTTP(S) de 500 caractères maximum, prix de 0,01 à 10 000 USD avec deux décimales au plus. |
| Disponibilité, admin | PATCH /products/:id | `{available}` booléen → Product. |
| Retrait, admin | DELETE /products/:id, DELETE /categories/:id | 204, ou 409 si la catégorie contient encore des produits. |
| Panier, client | GET /cart, DELETE /cart | Cart actuel ou vidé. |
| Ajout, client | POST /cart/items | `{productId,quantity?}` → Cart, quantité par défaut 1. |
| Quantité, client | PUT /cart/items/:id, DELETE /cart/items/:id | `:id` est le produit. PUT reçoit `{quantity}`, DELETE retire la ligne → Cart. |
| Confirmation, client | POST /orders | `{phone?,deliveryNotes?,version?}` → 201 Order. Notes de 300 caractères maximum. React envoie la version du panier pour détecter un changement de prix ou de contenu. |
| Historique, client | GET /orders/my | Order[] du client par date décroissante. |
| Suivi, propriétaire ou admin | GET /orders/:id | Order ou 404 y compris pour une commande étrangère. |
| Réception, admin | GET /admin/orders | Order[] toutes commandes, récentes en premier. |
| Traitement, admin | PATCH /admin/orders/:id/status | `{expectedStatus,status}` → Order avec historique actualisé. |
| Indicateurs, admin | GET /admin/statistics | Statistics avec sept jours et six dernières commandes au plus. |
| Classement, admin | GET /admin/popular-products | `[{productId,name,image,quantity,revenue}]`. |
| Santé, public | GET /health | Lecture de la table users et vérification rapide SQLite. 200 si opérationnel, 503 en cas d’indisponibilité. |

### Objets reçus par React

Les formes ci-dessous décrivent les champs disponibles. Les montants JSON sont des nombres en dollars. Les identifiants de route viennent de la propriété id de la ressource.

```text
User       { id, name, email, role, phone, address, createdAt }
Category   { id, name, description, icon, createdAt }
Product    { id, name, description, price, image, available, featured,
             categoryId, categoryName, categoryIcon, createdAt }
Cart       { count, subtotal, hasUnavailable, version,
             items: [{ product, productId, quantity, unitPrice, lineTotal }] }
Order      { id, reference, userId, customerName, customerEmail, customerPhone,
             deliveryNotes, subtotal, total, status, createdAt, updatedAt,
             items: [{ productId, name, image, categoryName, unitPrice, quantity, lineTotal }],
             statusHistory: [{ status, at, note }] }
Statistics { totalOrders, totalRevenue, averageOrderValue, activeOrders,
             pendingOrders, completedOrders, cancelledOrders, todayOrders, todayRevenue,
             statusCounts, revenueByDay: [{ date, label, revenue, orders }], recentOrders }
```

Pour conserver les composants existants, les vues de détail sélectionnent le produit ou la commande dans les listes déjà enrichies par le serveur. Les listes privées sont filtrées côté serveur avant tout envoi. Les deux GET individuels permettent une lecture directe et sont testés séparément. Le service de statistiques réunit le classement sous `topProducts` et les indicateurs.

### Erreurs et sécurité

Le format d’erreur usuel est `{"code":"VALIDATION_ERROR","message":"…","fieldErrors":{"price":"…"}}`. Le dernier champ est facultatif. La santé utilise `status` et `database`. Le client traite les réponses 204 sans conversion JSON, affiche les erreurs dans les formulaires et notifications existants et revient à l’état visiteur si la session expire.

- 400 pour une saisie invalide ou un champ imposé, 401 pour des identifiants ou une session invalides, 403 pour un rôle ou une origine interdits, 404 pour une ressource absente ou privée.
- 409 pour un doublon, une contrainte métier ou une version périmée, 413 pour un corps excessif, 429 pour trop de tentatives, 500 pour une erreur interne sans détail sensible.
- Scrypt asynchrone avec sel aléatoire de 16 octets, N = 131072, r = 8, p = 1 et comparaison à temps constant. L’API ne sérialise pas le hash.
- Chaque authentification remplace la session présentée. Le cookie aléatoire de 32 octets est HttpOnly, SameSite=Lax et Secure avec préfixe __Host- en production. Seule son empreinte SHA-256 est stockée. La session expire après 12 heures par défaut. La déconnexion supprime l’enregistrement.
- L’en-tête personnalisé et la vérification Origin protègent les écritures. Limitation en mémoire à 15 échecs ou demandes en cours par IP et par fenêtre de dix minutes pour inscription et connexion. Derrière le proxy, l’adresse observée peut être commune. Cette limite repart au redémarrage. Pour une diffusion publique, configurer les limites par adresse au niveau du proxy de confiance.
- La base de développement et les exemples publics sont réservés à une machine locale. Le test de production vérifie les attributs du cookie et l’isolement de configuration. Aucun déploiement HTTPS réel n’a été effectué.

## Inventaire des modifications

Les fichiers créés sous `backend/` sont `config.js`, `server.js`, `app.js`, `db.js`, `validation.js`, `migrations/001.sql`, `catalogData.js`, `seed.js`, `repositories/orders.js`, les cinq services de la matrice et `tests/{api.test,browser}.js`. À la racine, `.env.example` fournit une configuration sans secret. Les changements dans `.gitignore` protègent les données, fichiers locaux, journaux et PDF. `package.json` et son verrou regroupent dépendances et commandes. Ce document complète le README.

| Fichiers de présentation | Justification technique |
| --- | --- |
| `src/main.jsx` | Retrait de l’initialisation du magasin simulé. |
| `src/App.jsx` | Le fournisseur d’authentification englobe les données pour permettre des requêtes selon le rôle. Arbre des routes inchangé. |
| `src/context/AuthContext.jsx` | Restauration asynchrone, expiration, synchronisation de session et chargeur existant. |
| `src/context/DataContext.jsx` | Lectures par rôle, erreurs, rechargement après mutation, protection contre les réponses obsolètes et séparation des utilisateurs. |
| `src/context/CartContext.jsx` | Réutilisation du panier serveur et des actions HTTP. |
| `src/services/api.js` ajouté | Fetch, cookies, protection des écritures, notifications entre onglets, erreurs et délai maximal. |
| `src/services/{auth,user,product,category,cart,order,statistics}Service.js` | Remplacement des opérations simulées par les appels REST indiqués plus haut. |
| `src/services/errors.js` | Conservation de ServiceError et de la validation d’email. Retrait des générateurs et arrondis du magasin local. |
| `src/services/{storage,database,seed}.js` retirés | Retrait des mocks et du magasin navigateur. Catalogue et références des photos repris dans le seed SQL via `backend/catalogData.js`. Les comptes de démonstration passent par le hachage serveur. Aucune commande fictive importée. |
| `src/pages/auth/LoginPage.jsx` | Préremplissage des mots de passe réservé au développement et restriction des redirections après connexion. |
| `src/pages/client/ProfilePage.jsx` | L’API déduit le compte à modifier de la session. |
| `src/pages/client/CheckoutPage.jsx` | Envoi de la version du panier et des coordonnées, sans objet utilisateur. |
| `src/pages/admin/AdminOrderDetailsPage.jsx` | Envoi de l’état observé avec la transition. |
| `src/pages/admin/AdminDashboardPage.jsx` | Lecture des indicateurs serveur au lieu des calculs locaux. |
| `vite.config.js` | Proxy même origine, protection des fichiers privés, exclusion des écritures SQLite de la surveillance et port fixe. |

## Vérification exécutée

- **43 tests réussis, 0 échec, 0 ignoré** avec `npm.cmd test`, dont TEST01 à TEST32. Les 11 tests supplémentaires contrôlent les rôles, entrées et profil, l’isolement des paniers et les montants falsifiés, la réévaluation du prix et de la disponibilité, le rollback, les deux courses concurrentes, les suppressions et prix historiques, les contraintes UML et les dépendances de présentation, le redémarrage, l’expiration et la limitation, le 503 et la configuration de production. L’erreur SQLite volontaire lors du rollback apparaît dans la sortie du test. Le test vérifie la restauration des lignes, du suivi, de la commande et du panier.
- **Persistance vérifiée** par arrêt du serveur HTTP de test, fermeture puis réouverture du même fichier temporaire. Retrouvé la session, le profil, le panier, la commande terminée et la suppression logique. Sur le fichier de développement, intégrité SQLite OK, aucune violation de clé étrangère, 6 catégories, 23 plats, 3 comptes, 0 commande après les tests.
- **Chrome et Vite** via `npm.cmd run test:e2e`. Deux profils, visite, filtre Pizza, fiche, inscription, connexion, profil et panier après actualisation, quantité, confirmation à 32 USD, suivi, historique, ajout de catégorie et de plat, réception, confirmation par l’admin, badge client actualisé, classement, ventes, déconnexion et session expirée. Les éditions et suppressions complètes du catalogue sont couvertes par HTTP. Le test initial attendait un lien de connexion après sortie d’une route privée. Il vérifie désormais aussi le formulaire affiché par la redirection.
- **Apparence** contrôlée sur cinq captures Chrome, images et polices distantes bloquées à l’identique pour isoler le rendu local. Accueil et connexion à 1 366 px identiques au pixel près. Dimensions identiques sur les cinq pages. Sur le menu et la fiche Margherita à 1 366 px, écarts de couleur limités à 10 niveaux par canal sur 255. Sur le menu à 390 px, 438 pixels différents sur le contour d’un badge. Aucune modification des feuilles de style ou des ressources. Pas de comparaison exhaustive des écrans privés, des polices et images en ligne ni des autres navigateurs.
- **Outillage**. L’accès initial au registre npm et la lecture du répertoire parent par esbuild étaient bloqués dans le bac à sable. Les commandes autorisées ont permis d’installer et de compiler. L’audit initial a signalé quatre alertes avec React Router 6, Vite 5 et esbuild. En l’absence de correction compatible signalée par npm, passage à React Router DOM 7.18.7 et Vite 7.3.8. React reste en 18.3.1. Audit npm final sans alerte, vérification syntaxique Node réussie, build de production réussi. Aucun script lint ou typecheck préexistant. Ce contrôle ne constitue pas une certification de sécurité.

## Démonstration devant le professeur

1. Montrer la santé via `http://localhost:5173/api/health`. Dans le profil A, consulter le menu, filtrer Pizza et ouvrir Margherita. Créer un client avec un email fictif unique, sortir puis se reconnecter.
2. Ajouter le plat, passer à deux unités et recharger le panier. Si le tarif d’origine est conservé, montrer les 32 USD. Confirmer, relever la référence et ouvrir le suivi. Montrer que le panier est vide.
3. Dans un profil B distinct, se connecter avec le compte administrateur de démonstration. Créer une catégorie et un plat, modifier le prix du plat commandé et ouvrir les commandes reçues. Retrouver la référence, vérifier le montant historique et confirmer la commande.
4. Revenir au profil A, attendre au plus un cycle d’actualisation en régime normal et montrer le badge Confirmed puis l’historique. Dans B, montrer les ventes et les quantités. Expliquer l’exclusion des annulations.
5. Déconnecter A, ouvrir la session Sofia et saisir l’URL de la commande du premier compte. Montrer la fiche introuvable et l’interdiction de l’espace admin. Présenter les tests de concurrence et de rollback sur la base isolée.

### Limites et livraison

Les listes sont complètes, sans pagination, avec actualisation périodique. Le dimensionnement cible une démonstration mono-restaurant. La validation du Tech Lead et du Product Owner, ainsi que toute mise à jour Taiga, appartiennent à l’équipe. Aucun commit, push ou merge n’a été effectué.

Après revue et autorisation de publication, vérifier le contenu de l’index avant de créer le commit. La dernière commande publie uniquement la branche personnelle.

```powershell
git status --short --branch
git diff --check
git add -- .gitignore .env.example README.md docs/BACKEND.md package.json package-lock.json vite.config.js backend src
git diff --cached --stat
git diff --cached
git commit -m "Implémenter BACK01 à BACK16 et intégrer le Frontend RestoPlus"
git push -u origin feature/backend-ayman
```
