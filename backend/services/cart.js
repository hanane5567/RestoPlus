import { createHash } from 'node:crypto'
import { check, fields, string, valid } from '../validation.js'
import { product, productColumns, productSource, productView } from './catalog.js'

export function lines(db, userId) {
  return db.all(`SELECT i.quantity,b.updatedAt,${productColumns} ${productSource}
    JOIN cart_items i ON i.productId=p.id JOIN carts b ON b.id=i.cartId
    WHERE b.userId=? ORDER BY i.id`, userId)
}

export const totalCents = rows => rows.reduce((sum, row) => sum + row.cents * row.quantity, 0)
export const revision = rows => createHash('sha256').update(JSON.stringify(rows)).digest('hex')

export function cart(db, userId) {
  const rows = lines(db, userId)
  const items = rows.map(({ quantity, updatedAt, ...row }) => ({
    product: productView(row), productId: row.id, quantity,
    unitPrice: row.cents / 100, lineTotal: row.cents * quantity / 100,
  }))
  return {
    items, count: items.reduce((sum, line) => sum + line.quantity, 0),
    subtotal: totalCents(rows) / 100, hasUnavailable: rows.some(row => !row.available),
    version: revision(rows),
  }
}

export function clear(db, userId) {
  db.run('DELETE FROM cart_items WHERE cartId=(SELECT id FROM carts WHERE userId=?)', userId)
  db.run('UPDATE carts SET updatedAt=? WHERE userId=?', new Date().toISOString(), userId)
}

export function edit(db, { method, body, user, params }) {
  return db.transaction(() => {
    if (method === 'DELETE' && !params.id) {
      clear(db, user.id)
      return cart(db, user.id)
    }
    const add = method === 'POST'
    if (method !== 'DELETE') fields(body, add ? ['productId','quantity'] : ['quantity'])
    const id = add ? string(body, 'productId', 1, 80) : params.id
    const { id: cartId } = db.get(`INSERT INTO carts(userId,updatedAt) VALUES(?,?)
      ON CONFLICT(userId) DO UPDATE SET updatedAt=excluded.updatedAt RETURNING id`,
      user.id, new Date().toISOString())
    const existing = db.get('SELECT quantity FROM cart_items WHERE cartId=? AND productId=?', cartId, id)
    check(add || existing, 404, 'CART_ITEM_NOT_FOUND', 'Item no longer in your cart.')
    if (method === 'DELETE') {
      db.run('DELETE FROM cart_items WHERE cartId=? AND productId=?', cartId, id)
    } else {
      check(product(db, id).available, 409, 'UNAVAILABLE', 'This product is unavailable.')
      const n = add && body.quantity === undefined ? 1 : body.quantity
      valid('quantity', Number.isInteger(n) && n > 0 && n <= 99, 'Use a quantity from 1 to 99.')
      const quantity = n + (add && existing ? existing.quantity : 0)
      valid('quantity', quantity <= 99, 'At most 99 units per product.')
      db.run(`INSERT INTO cart_items(cartId,productId,quantity) VALUES(?,?,?)
        ON CONFLICT(cartId,productId) DO UPDATE SET quantity=excluded.quantity`, cartId, id, quantity)
    }
    return cart(db, user.id)
  })
}
