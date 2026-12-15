import { KEYS, readStore, writeStore } from './database'
import { ServiceError, roundMoney } from './errors'
import { delay } from './storage'
import * as cartService from './cartService'
import {
  ALLOWED_TRANSITIONS,
  ORDER_STATUS_META,
  canTransition,
} from '../utils/orderStatus'

const sorted = (orders) =>
  [...orders].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())

export function listAllOrders() {
  return sorted(readStore(KEYS.orders, []))
}

export function listOrdersForUser(userId) {
  return sorted(readStore(KEYS.orders, []).filter((order) => order.userId === userId))
}

export function getOrderById(id) {
  return readStore(KEYS.orders, []).find((order) => order.id === id) || null
}

export function getOrderForUser(orderId, userId) {
  const order = getOrderById(orderId)
  if (!order) {
    throw new ServiceError('This order could not be found.', 'ORDER_NOT_FOUND')
  }
  if (order.userId !== userId) {
    throw new ServiceError('You do not have access to this order.', 'FORBIDDEN')
  }
  return order
}

function generateReference(existingOrders) {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  for (let attempt = 0; attempt < 20; attempt += 1) {
    let suffix = ''
    for (let i = 0; i < 6; i += 1) {
      suffix += alphabet[Math.floor(Math.random() * alphabet.length)]
    }
    const reference = `RP-${suffix}`
    if (!existingOrders.some((order) => order.reference === reference)) {
      return reference
    }
  }
  return `RP-${Date.now().toString(36).toUpperCase().slice(-6)}`
}

export async function createOrder(user, details = {}) {
  await delay(700)
  if (!user) {
    throw new ServiceError('Please sign in to place an order.', 'NOT_AUTHENTICATED')
  }
  const cart = cartService.getCart(user.id)
  if (cart.items.length === 0) {
    throw new ServiceError('Your cart is empty.', 'EMPTY_CART')
  }
  if (cart.hasUnavailable) {
    throw new ServiceError(
      'Some items in your cart are no longer available. Remove them before confirming.',
      'UNAVAILABLE_ITEMS',
    )
  }

  const notes = String(details.deliveryNotes || '').trim()
  if (notes.length > 300) {
    throw new ServiceError(
      'Delivery notes must be 300 characters or fewer.',
      'VALIDATION_ERROR',
      { deliveryNotes: 'Use 300 characters or fewer.' },
    )
  }

  const now = new Date().toISOString()
  const existingOrders = readStore(KEYS.orders, [])
  const items = cart.items.map(({ product, quantity }) => ({
    productId: product.id,
    name: product.name,
    image: product.image,
    categoryName: product.categoryName || '',
    unitPrice: product.price,
    quantity,
    lineTotal: roundMoney(product.price * quantity),
  }))
  const total = roundMoney(items.reduce((sum, item) => sum + item.lineTotal, 0))

  const order = {
    id: `order-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    reference: generateReference(existingOrders),
    userId: user.id,
    customerName: user.name,
    customerEmail: user.email,
    customerPhone: String(details.phone || user.phone || '').trim(),
    deliveryNotes: notes,
    items,
    subtotal: total,
    total,
    status: 'pending',
    statusHistory: [
      {
        status: 'pending',
        at: now,
        note: 'Order placed by the client.',
      },
    ],
    createdAt: now,
    updatedAt: now,
  }

  writeStore(KEYS.orders, [...existingOrders, order])
  await cartService.clearCart(user.id)
  return order
}

export function getAllowedTransitions(status) {
  return ALLOWED_TRANSITIONS[status] || []
}

export async function updateOrderStatus(orderId, nextStatus) {
  await delay(450)
  const orders = readStore(KEYS.orders, [])
  const index = orders.findIndex((order) => order.id === orderId)
  if (index === -1) {
    throw new ServiceError('This order could not be found.', 'ORDER_NOT_FOUND')
  }
  const order = orders[index]
  if (!ORDER_STATUS_META[nextStatus]) {
    throw new ServiceError('Unknown order status.', 'INVALID_STATUS')
  }
  if (!canTransition(order.status, nextStatus)) {
    throw new ServiceError(
      `An order that is ${ORDER_STATUS_META[order.status].label.toLowerCase()} cannot be moved to ${ORDER_STATUS_META[nextStatus].label.toLowerCase()}.`,
      'INVALID_TRANSITION',
    )
  }

  const now = new Date().toISOString()
  const updated = {
    ...order,
    status: nextStatus,
    updatedAt: now,
    statusHistory: [
      ...order.statusHistory,
      {
        status: nextStatus,
        at: now,
        note:
          nextStatus === 'cancelled'
            ? 'Order cancelled by the restaurant.'
            : ORDER_STATUS_META[nextStatus].description,
      },
    ],
  }
  const next = [...orders]
  next[index] = updated
  writeStore(KEYS.orders, next)
  return updated
}
