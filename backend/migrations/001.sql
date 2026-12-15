CREATE TABLE users (
  id TEXT PRIMARY KEY, name TEXT NOT NULL, email TEXT UNIQUE NOT NULL COLLATE NOCASE,
  passwordHash TEXT NOT NULL, role TEXT NOT NULL CHECK(role IN ('client','admin')),
  phone TEXT NOT NULL DEFAULT '', address TEXT NOT NULL DEFAULT '', createdAt TEXT NOT NULL
) STRICT;
CREATE TABLE sessions (
  digest TEXT PRIMARY KEY, userId TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires INTEGER NOT NULL
) STRICT;
CREATE INDEX expiry ON sessions(expires);
CREATE INDEX user_sessions ON sessions(userId);
CREATE TABLE categories (
  id TEXT PRIMARY KEY, name TEXT NOT NULL, description TEXT NOT NULL, icon TEXT NOT NULL,
  createdAt TEXT NOT NULL, deleted INTEGER NOT NULL DEFAULT 0 CHECK(deleted IN (0,1))
) STRICT;
CREATE UNIQUE INDEX category_name ON categories(lower(name)) WHERE deleted=0;
CREATE TABLE products (
  id TEXT PRIMARY KEY, name TEXT NOT NULL, description TEXT NOT NULL, image TEXT NOT NULL,
  cents INTEGER NOT NULL CHECK(cents BETWEEN 1 AND 1000000),
  categoryId TEXT NOT NULL REFERENCES categories(id),
  available INTEGER NOT NULL CHECK(available IN (0,1)),
  featured INTEGER NOT NULL CHECK(featured IN (0,1)), createdAt TEXT NOT NULL,
  deleted INTEGER NOT NULL DEFAULT 0 CHECK(deleted IN (0,1))
) STRICT;
CREATE INDEX menu ON products(categoryId,deleted);
CREATE TABLE carts (
  id INTEGER PRIMARY KEY, userId TEXT UNIQUE NOT NULL REFERENCES users(id), updatedAt TEXT NOT NULL
) STRICT;
CREATE TRIGGER client_cart BEFORE INSERT ON carts
WHEN (SELECT role FROM users WHERE id=NEW.userId) <> 'client'
BEGIN SELECT RAISE(ABORT,'Client required'); END;
CREATE TABLE cart_items (
  id INTEGER PRIMARY KEY, cartId INTEGER NOT NULL REFERENCES carts(id) ON DELETE CASCADE,
  productId TEXT NOT NULL REFERENCES products(id), quantity INTEGER NOT NULL CHECK(quantity BETWEEN 1 AND 99),
  UNIQUE(cartId,productId)
) STRICT;
CREATE INDEX in_carts ON cart_items(productId);
CREATE TABLE orders (
  id TEXT PRIMARY KEY, reference TEXT UNIQUE NOT NULL, userId TEXT NOT NULL REFERENCES users(id),
  customerName TEXT NOT NULL, customerEmail TEXT NOT NULL, customerPhone TEXT NOT NULL,
  deliveryNotes TEXT NOT NULL, totalCents INTEGER NOT NULL CHECK(totalCents>0),
  status TEXT NOT NULL CHECK(status IN ('pending','confirmed','preparing','ready','completed','cancelled')),
  createdAt TEXT NOT NULL, updatedAt TEXT NOT NULL,
  -- Un article de la commande doit exister au COMMIT, même en cas d'écriture directe.
  firstProductId TEXT NOT NULL,
  FOREIGN KEY(id,firstProductId) REFERENCES order_items(orderId,productId) DEFERRABLE INITIALLY DEFERRED
) STRICT;
CREATE INDEX personal_history ON orders(userId,createdAt DESC);
CREATE INDEX received ON orders(createdAt DESC);
CREATE TRIGGER client_order BEFORE INSERT ON orders
WHEN (SELECT role FROM users WHERE id=NEW.userId) <> 'client'
BEGIN SELECT RAISE(ABORT,'Client required'); END;
CREATE TABLE order_items (
  id INTEGER PRIMARY KEY, orderId TEXT NOT NULL REFERENCES orders(id),
  productId TEXT NOT NULL REFERENCES products(id), name TEXT NOT NULL, image TEXT NOT NULL,
  categoryName TEXT NOT NULL, unitCents INTEGER NOT NULL CHECK(unitCents BETWEEN 1 AND 1000000),
  quantity INTEGER NOT NULL CHECK(quantity BETWEEN 1 AND 99), UNIQUE(orderId,productId)
) STRICT;
CREATE INDEX sold ON order_items(productId);
CREATE TABLE status_history (
  id INTEGER PRIMARY KEY, orderId TEXT NOT NULL REFERENCES orders(id),
  status TEXT NOT NULL CHECK(status IN ('pending','confirmed','preparing','ready','completed','cancelled')),
  at TEXT NOT NULL, note TEXT NOT NULL, UNIQUE(orderId,status)
) STRICT;
