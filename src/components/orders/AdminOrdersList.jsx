import { ChevronRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { formatCurrency, formatDateTime } from '../../utils/format'
import { StatusBadge } from '../ui/StatusBadge'

export function AdminOrdersList({ orders, compact = false }) {
  return (
    <>
      <div className={`data-table-wrap desktop-only ${compact ? 'data-table-wrap--compact' : ''}`}>
        <table className="data-table">
          <thead>
            <tr>
              <th scope="col">Reference</th>
              <th scope="col">Customer</th>
              <th scope="col" className="col-date">Placed</th>
              <th scope="col" className="col-items">Items</th>
              <th scope="col" className="col-total">Total</th>
              <th scope="col">Status</th>
              <th scope="col">
                <span className="sr-only">View order</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {orders.map((order) => {
              const itemCount = order.items.reduce((sum, item) => sum + item.quantity, 0)
              return (
                <tr key={order.id}>
                  <td>
                    <Link to={`/admin/orders/${order.id}`} className="table-ref">
                      {order.reference}
                    </Link>
                    <span className="table-sub">{order.items.length} product lines</span>
                  </td>
                  <td>
                    <span className="table-strong">{order.customerName}</span>
                    <span className="table-sub">{order.customerEmail}</span>
                  </td>
                  <td className="col-date">{formatDateTime(order.createdAt)}</td>
                  <td className="col-items">{itemCount}</td>
                  <td className="col-total">{formatCurrency(order.total)}</td>
                  <td>
                    <StatusBadge status={order.status} size="sm" />
                  </td>
                  <td className="col-action">
                    <Link
                      to={`/admin/orders/${order.id}`}
                      className="table-action"
                      aria-label={`View order ${order.reference}`}
                    >
                      <ChevronRight size={17} aria-hidden="true" />
                    </Link>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      <div className="admin-order-cards mobile-only">
        {orders.map((order) => (
          <Link key={order.id} to={`/admin/orders/${order.id}`} className="admin-order-card">
            <div className="admin-order-card__top">
              <span className="table-ref">{order.reference}</span>
              <StatusBadge status={order.status} size="sm" />
            </div>
            <p className="admin-order-card__customer">{order.customerName}</p>
            <div className="admin-order-card__meta">
              <span>{formatDateTime(order.createdAt)}</span>
              <strong>{formatCurrency(order.total)}</strong>
            </div>
          </Link>
        ))}
      </div>
    </>
  )
}
