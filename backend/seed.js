import { openDatabase } from './db.js'
import { production } from './config.js'
import { seedCategories, seedProducts } from './catalogData.js'
import { hashPassword, insertUser } from './services/auth.js'
import { saveCategory, saveProduct } from './services/catalog.js'

export function seedCatalog(db) {
  db.transaction(() => {
    for (const { id, createdAt, ...data } of seedCategories) {
      if (!db.get('SELECT id FROM categories WHERE id=?', id)) {
        saveCategory(db, data, null, { id, createdAt })
      }
    }
    for (const { id, createdAt, ...data } of seedProducts) {
      if (!db.get('SELECT id FROM products WHERE id=?', id)) {
        saveProduct(db, data, null, { id, createdAt })
      }
    }
  })
}

export async function seedDemo(db) {
  if (production || !['development', 'test', undefined].includes(process.env.NODE_ENV)) {
    throw new Error('Demo accounts disabled')
  }
  // Public local examples shared with the original login cards. Never use on a deployed database.
  for (const [name, email, password, role] of [
    ['Marco Rossi','admin@restoplus.com','admin123','admin'],
    ['Alex Morgan','client@restoplus.com','client123','client'],
    ['Sofia Reyes','sofia@restoplus.com','sofia123','client'],
  ]) {
    if (!db.get('SELECT 1 FROM users WHERE email=?', email)) {
      insertUser(db, { name, email, passwordHash: await hashPassword(password) }, role)
    }
  }
}

if (import.meta.main) {
  const db = openDatabase()
  try {
    seedCatalog(db)
    if (process.argv.includes('--demo')) await seedDemo(db)
  } finally {
    db.close()
  }
}
