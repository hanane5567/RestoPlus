import { ACTIVE_STATUSES, ORDER_STATUS_META } from '../utils/orderStatus'
import { listAllOrders } from './orderService'
import { roundMoney } from './errors'

const dayKey = (date) => {
  const value = new Date(date)
  return `${value.getFullYear()}-${value.getMonth()}-${value.getDate()}`
}

const weekday = (date) =>
  new Intl.DateTimeFormat('en-US', { weekday: 'short' }).format(date)

/**
 * Pure calculation over the supplied order list. Pages pass the live orders
 * from the data context so every dashboard figure reacts to new orders and
 * status updates immediately.
 */
export function computeStatistics(orders = []) {
  const revenueOrders = orders.filter((order) => order.status !== 'cancelled')
  const totalRevenue = roundMoney(
    revenueOrders.reduce((sum, order) => sum + Number(order.total || 0), 0),
  )
  const activeOrders = orders.filter((order) => ACTIVE_STATUSES.includes(order.status))
  const pendingOrders = orders.filter((order) => order.status === 'pending')

  const productMap = new Map()
  revenueOrders.forEach((order) => {
    order.items.forEach((item) => {
      const key = item.productId || item.name
      const current = productMap.get(key) || {
        productId: item.productId,
        name: item.name,
        image: item.image,
        quantity: 0,
        revenue: 0,
      }
      current.quantity += Number(item.quantity) || 0
      current.revenue = roundMoney(current.revenue + Number(item.lineTotal || 0))
      productMap.set(key, current)
    })
  })
  const topProducts = [...productMap.values()].sort(
    (a, b) => b.quantity - a.quantity || b.revenue - a.revenue,
  )

  const statusCounts = Object.keys(ORDER_STATUS_META).reduce((counts, status) => {
    counts[status] = orders.filter((order) => order.status === status).length
    return counts
  }, {})

  const today = new Date()
  const todayKey = dayKey(today)
  const todayOrders = orders.filter((order) => dayKey(order.createdAt) === todayKey)
  const todayRevenue = roundMoney(
    todayOrders
      .filter((order) => order.status !== 'cancelled')
      .reduce((sum, order) => sum + Number(order.total || 0), 0),
  )

  const revenueByDay = []
  for (let offset = 6; offset >= 0; offset -= 1) {
    const date = new Date()
    date.setHours(0, 0, 0, 0)
    date.setDate(date.getDate() - offset)
    const key = dayKey(date)
    const dayOrders = orders.filter(
      (order) => dayKey(order.createdAt) === key && order.status !== 'cancelled',
    )
    revenueByDay.push({
      date: date.toISOString(),
      label: weekday(date),
      revenue: roundMoney(
        dayOrders.reduce((sum, order) => sum + Number(order.total || 0), 0),
      ),
      orders: dayOrders.length,
    })
  }

  return {
    totalOrders: orders.length,
    totalRevenue,
    activeOrders: activeOrders.length,
    pendingOrders: pendingOrders.length,
    completedOrders: orders.filter((order) => order.status === 'completed').length,
    cancelledOrders: orders.filter((order) => order.status === 'cancelled').length,
    averageOrderValue:
      revenueOrders.length > 0 ? roundMoney(totalRevenue / revenueOrders.length) : 0,
    todayOrders: todayOrders.length,
    todayRevenue,
    topProducts,
    statusCounts,
    revenueByDay,
    recentOrders: [...orders]
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 6),
  }
}

export function getStatistics() {
  return computeStatistics(listAllOrders())
}
