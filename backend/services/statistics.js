import { ACTIVE_STATUSES, ORDER_STATUS_META } from '../../src/utils/orderStatus.js'
import { orderView } from '../repositories/orders.js'

export function popular(db) {
  return db.all(`WITH lines AS (
      SELECT i.*, row_number() OVER(PARTITION BY productId ORDER BY o.createdAt DESC,i.id DESC) AS position
      FROM order_items i JOIN orders o ON o.id=i.orderId WHERE o.status <> 'cancelled'
    )
    SELECT productId, max(CASE WHEN position=1 THEN name END) name,
      max(CASE WHEN position=1 THEN image END) image,
      sum(quantity) quantity, sum(quantity*unitCents) cents
    FROM lines GROUP BY productId ORDER BY quantity DESC,cents DESC,productId`)
    .map(({ cents, ...row }) => ({ ...row, revenue: cents / 100 }))
}

export function statistics(db) {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const days = new Map()
  for (let i = 6; i >= 0; i--) {
    const day = new Date(today)
    day.setDate(day.getDate() - i)
    days.set(day.toDateString(), {
      date: day.toISOString(), label: day.toLocaleDateString('en-US', { weekday: 'short' }),
      cents: 0, orders: 0,
    })
  }
  const statusCounts = Object.fromEntries(Object.keys(ORDER_STATUS_META).map(key => [key, 0]))
  let total = 0, todayOrders = 0
  const orders = db.all('SELECT status,totalCents,createdAt FROM orders')
  for (const row of orders) {
    statusCounts[row.status]++
    const key = new Date(row.createdAt).toDateString()
    if (key === today.toDateString()) todayOrders++
    if (row.status === 'cancelled') continue
    total += row.totalCents
    const day = days.get(key)
    if (day) {
      day.cents += row.totalCents
      day.orders++
    }
  }
  const count = orders.length - statusCounts.cancelled
  return {
    totalOrders: orders.length, totalRevenue: total / 100,
    averageOrderValue: count ? Math.round(total / count) / 100 : 0,
    pendingOrders: statusCounts.pending, completedOrders: statusCounts.completed,
    cancelledOrders: statusCounts.cancelled, statusCounts,
    activeOrders: ACTIVE_STATUSES.reduce((n, status) => n + statusCounts[status], 0),
    todayOrders, todayRevenue: days.get(today.toDateString()).cents / 100,
    revenueByDay: Array.from(days.values(), ({ cents, ...day }) => ({ ...day, revenue: cents / 100 })),
    recentOrders: db.all('SELECT * FROM orders ORDER BY createdAt DESC,rowid DESC LIMIT 6')
      .map(row => orderView(db, row)),
  }
}
