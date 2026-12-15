import { hasStore, readStore, writeStore, removeStore, subscribe, notify } from './storage'
import { seedCategories, seedOrders, seedProducts, seedUsers } from './seed'

export const KEYS = {
  users: 'users',
  categories: 'categories',
  products: 'products',
  orders: 'orders',
  carts: 'carts',
  session: 'session',
}

const DRINKS_REMOVED_KEY = 'migration.drinksRemoved'

let initialized = false

/**
 * Seeds localStorage the first time RestoPlus runs in a browser.
 * Existing data is never overwritten, so edits and orders survive refresh.
 */
export function initializeStore() {
  if (initialized) return
  if (!hasStore(KEYS.users)) writeStore(KEYS.users, seedUsers, { notify: false })
  if (!hasStore(KEYS.categories)) writeStore(KEYS.categories, seedCategories, { notify: false })
  if (!hasStore(KEYS.products)) writeStore(KEYS.products, seedProducts, { notify: false })
  if (!hasStore(KEYS.orders)) writeStore(KEYS.orders, seedOrders, { notify: false })
  if (!hasStore(KEYS.carts)) writeStore(KEYS.carts, {}, { notify: false })

  if (!hasStore(DRINKS_REMOVED_KEY)) {
    const categories = readStore(KEYS.categories, [])
    const nextCategories = categories.filter((category) => category.id !== 'drinks')
    if (nextCategories.length !== categories.length) {
      writeStore(KEYS.categories, nextCategories, { notify: false })
    }

    const products = readStore(KEYS.products, [])
    const nextProducts = products.filter((product) => product.categoryId !== 'drinks')
    if (nextProducts.length !== products.length) {
      writeStore(KEYS.products, nextProducts, { notify: false })
    }

    writeStore(DRINKS_REMOVED_KEY, true, { notify: false })
  }

  initialized = true
}

export { subscribe, notify, readStore, writeStore, removeStore }
