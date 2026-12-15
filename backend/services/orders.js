import { randomBytes, randomUUID } from 'node:crypto'
import { check, fields, phone, string } from '../validation.js'
import { clear, lines, revision, totalCents } from './cart.js'
import { insertOrder, orderView } from '../repositories/orders.js'
import { canTransition, ORDER_STATUS_META } from '../../src/utils/orderStatus.js'

function reference(db) {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  let ref
  do {
    ref = 'RP-' + Array.from(randomBytes(6), byte => alphabet[byte % 32]).join('')
  } while (db.get('SELECT id FROM orders WHERE reference=?', ref))
  return ref
}

export function checkout(db, { user, body = {} }) {
  fields(body, ['phone','deliveryNotes','version'])
  const contact = phone(body, user.phone)
  const deliveryNotes = string(body, 'deliveryNotes', 0, 300, '')
  return db.transaction(() => {
    const rows = lines(db, user.id)
    check(rows.length, 409, 'EMPTY_CART', 'Your cart is empty.')
    check(rows.every(row => row.available), 409, 'UNAVAILABLE', 'Remove unavailable products before checkout.')
    check(body.version === undefined || body.version === revision(rows),
      409, 'CART_CHANGED', 'Your cart has changed. Review it before confirming.')
    const order = insertOrder(db, {
      id: randomUUID(), reference: reference(db), user, phone: contact, deliveryNotes,
      total: totalCents(rows), at: new Date().toISOString(),
    }, rows)
    clear(db, user.id)
    return order
  })
}

export function list(db, user) {
  const rows = user.role === 'admin'
    ? db.all('SELECT * FROM orders ORDER BY createdAt DESC,rowid DESC')
    : db.all('SELECT * FROM orders WHERE userId=? ORDER BY createdAt DESC,rowid DESC', user.id)
  return rows.map(row => orderView(db, row))
}

export function detail(db, user, id) {
  const row = db.get('SELECT * FROM orders WHERE id=?', id)
  check(row && (user.role === 'admin' || row.userId === user.id),
    404, 'ORDER_NOT_FOUND', 'This order could not be found.')
  return orderView(db, row)
}

export function transition(db, { user, params, body }) {
  fields(body, ['status','expectedStatus'])
  const { status, expectedStatus } = body
  check(typeof status === 'string' && Object.hasOwn(ORDER_STATUS_META, status) &&
    typeof expectedStatus === 'string' && Object.hasOwn(ORDER_STATUS_META, expectedStatus),
    400, 'INVALID_STATUS', 'Specify the current and next status.')
  return db.transaction(() => {
    const { id } = params
    const order = detail(db, user, id)
    check(order.status === expectedStatus && canTransition(order.status, status),
      409, 'INVALID_TRANSITION', 'This change is no longer allowed. Refresh the order.')
    const at = new Date().toISOString()
    const result = db.run('UPDATE orders SET status=?,updatedAt=? WHERE id=? AND status=?',
      status, at, id, expectedStatus)
    check(result.changes === 1, 409, 'STALE_STATUS', 'Refresh the order.')
    db.run('INSERT INTO status_history(orderId,status,at,note) VALUES(?,?,?,?)',
      id, status, at, ORDER_STATUS_META[status].description)
    return detail(db, user, id)
  })
}
