export function orderView(db, row) {
  const { firstProductId, totalCents, ...order } = row
  const items = db.all(`SELECT productId,name,image,categoryName,unitCents,quantity
    FROM order_items WHERE orderId=? ORDER BY id`, row.id).map(({ unitCents, ...item }) => ({
    ...item, unitPrice: unitCents / 100, lineTotal: unitCents * item.quantity / 100,
  }))
  const statusHistory = db.all('SELECT status,at,note FROM status_history WHERE orderId=? ORDER BY id', row.id)
  return { ...order, items, statusHistory, subtotal: totalCents / 100, total: totalCents / 100 }
}

export function insertOrder(db, order, rows) {
  const { id, reference, user, phone, deliveryNotes, total, at } = order
  db.run(`INSERT INTO orders(id,reference,userId,customerName,customerEmail,customerPhone,
    deliveryNotes,totalCents,status,createdAt,updatedAt,firstProductId)
    VALUES(?,?,?,?,?,?,?,?,'pending',?,?,?)`,
    id, reference, user.id, user.name, user.email, phone, deliveryNotes, total, at, at, rows[0].id)
  for (const row of rows) {
    db.run(`INSERT INTO order_items(orderId,productId,name,image,categoryName,unitCents,quantity)
      VALUES(?,?,?,?,?,?,?)`, id, row.id, row.name, row.image, row.categoryName, row.cents, row.quantity)
  }
  db.run(`INSERT INTO status_history(orderId,status,at,note)
    VALUES(?,'pending',?,'Order placed by the client.')`, id, at)
  return orderView(db, db.get('SELECT * FROM orders WHERE id=?', id))
}
