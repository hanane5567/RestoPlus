import { KEYS, readStore, writeStore } from './database'
import { ServiceError, roundMoney } from './errors'

const MAX_QUANTITY = 99

function loadCarts() {
  const carts = readStore(KEYS.carts, {})
  return carts && typeof carts === 'object' ? carts : {}
}

function saveCarts(carts) {
  writeStore(KEYS.carts, carts)
}

function readUserItems(carts, userId) {
  const items = Array.isArray(carts[userId]) ? carts[userId] : []
  return items
    .map((item) => ({
      productId: String(item.productId),
      quantity: Math.floor(Number(item.quantity) || 0),
    }))
    .filter((item) => item.productId && item.quantity > 0)
}

/**
 * Returns a hydrated cart: each line contains the current product record,
 * the applied unit price, quantity and line subtotal.
 */
export function getCart(userId) {
  if (!userId) return { items: [], count: 0, subtotal: 0, hasUnavailable: false }
  const carts = loadCarts()
  const rawItems = readUserItems(carts, userId)
  const products = readStore(KEYS.products, [])
  const categories = readStore(KEYS.categories, [])
  const productMap = Object.fromEntries(products.map((product) => [product.id, product]))
  const categoryNames = Object.fromEntries(
    categories.map((category) => [category.id, category.name]),
  )
  const validItems = []
  const items = []

  rawItems.forEach((item) => {
    const product = productMap[item.productId]
    if (!product) return // Product deleted by an administrator: drop the stale line.
    const quantity = Math.min(MAX_QUANTITY, Math.max(1, item.quantity))
    validItems.push({ productId: item.productId, quantity })
    items.push({
      product: { ...product, categoryName: categoryNames[product.categoryId] || '' },
      productId: product.id,
      quantity,
      unitPrice: product.price,
      lineTotal: roundMoney(product.price * quantity),
    })
  })

  if (validItems.length !== rawItems.length) {
    carts[userId] = validItems
    writeStore(KEYS.carts, carts, { notify: false })
  }

  return {
    items,
    count: items.reduce((sum, item) => sum + item.quantity, 0),
    subtotal: roundMoney(items.reduce((sum, item) => sum + item.lineTotal, 0)),
    hasUnavailable: items.some((item) => !item.product.available),
  }
}

export function getCartCount(userId) {
  return getCart(userId).count
}

export async function addItem(userId, productId, quantity = 1) {
  if (!userId) {
    throw new ServiceError('Please sign in to start your order.', 'NOT_AUTHENTICATED')
  }
  const qty = Math.floor(Number(quantity))
  if (!Number.isFinite(qty) || qty < 1) {
    throw new ServiceError('Quantity must be a positive number.', 'INVALID_QUANTITY')
  }
  const product = readStore(KEYS.products, []).find((item) => item.id === productId)
  if (!product) {
    throw new ServiceError('This product is no longer available.', 'PRODUCT_NOT_FOUND')
  }
  if (!product.available) {
    throw new ServiceError('This product is currently unavailable.', 'PRODUCT_UNAVAILABLE')
  }

  const carts = loadCarts()
  const items = readUserItems(carts, userId)
  const existing = items.find((item) => item.productId === productId)
  if (existing) {
    existing.quantity = Math.min(MAX_QUANTITY, existing.quantity + qty)
  } else {
    items.push({ productId, quantity: Math.min(MAX_QUANTITY, qty) })
  }
  carts[userId] = items
  saveCarts(carts)
  return getCart(userId)
}

export async function setQuantity(userId, productId, quantity) {
  const qty = Math.floor(Number(quantity))
  if (!Number.isFinite(qty) || qty < 1 || qty > MAX_QUANTITY) {
    throw new ServiceError(`Quantity must be between 1 and ${MAX_QUANTITY}.`, 'INVALID_QUANTITY')
  }
  const carts = loadCarts()
  const items = readUserItems(carts, userId)
  const item = items.find((entry) => entry.productId === productId)
  if (!item) {
    throw new ServiceError('This item is no longer in your cart.', 'CART_ITEM_NOT_FOUND')
  }
  item.quantity = qty
  carts[userId] = items
  saveCarts(carts)
  return getCart(userId)
}

export async function removeItem(userId, productId) {
  const carts = loadCarts()
  const items = readUserItems(carts, userId).filter((item) => item.productId !== productId)
  carts[userId] = items
  saveCarts(carts)
  return getCart(userId)
}

export async function clearCart(userId) {
  const carts = loadCarts()
  carts[userId] = []
  saveCarts(carts)
  return getCart(userId)
}
