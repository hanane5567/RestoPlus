import { Link } from 'react-router-dom'
import { ORDER_STATUS_META } from '../../utils/orderStatus'
import { formatCurrency } from '../../utils/format'
import { FoodImage } from '../ui/FoodImage'
import { EmptyState } from '../ui/EmptyState'
import { PackageSearch } from 'lucide-react'

export function TopProducts({ products = [] }) {
  const top = products.slice(0, 5)
  const maxQuantity = top[0]?.quantity || 1

  if (top.length === 0) {
    return (
      <EmptyState
        compact
        icon={PackageSearch}
        title="No product data yet"
        description="Once orders start arriving, best sellers will appear here."
      />
    )
  }

  return (
    <ol className="top-products">
      {top.map((product, index) => (
        <li className="top-product" key={`${product.productId}-${product.name}`}>
          <span className="top-product__rank" aria-label={`Rank ${index + 1}`}>
            {index + 1}
          </span>
          <FoodImage src={product.image} alt={product.name} className="top-product__thumb" />
          <div className="top-product__info">
            <div className="top-product__line">
              <strong>{product.name}</strong>
              <span>{formatCurrency(product.revenue)}</span>
            </div>
            <div className="top-product__bar">
              <span style={{ width: `${Math.max(6, (product.quantity / maxQuantity) * 100)}%` }} />
            </div>
            <span className="top-product__units">{product.quantity} ordered</span>
          </div>
        </li>
      ))}
    </ol>
  )
}

export function StatusBreakdown({ counts = {}, total = 0 }) {
  const statuses = ['pending', 'confirmed', 'preparing', 'ready', 'completed', 'cancelled']
  return (
    <div className="status-breakdown">
      {statuses.map((status) => {
        const meta = ORDER_STATUS_META[status]
        const count = counts[status] || 0
        const percentage = total > 0 ? Math.round((count / total) * 100) : 0
        return (
          <Link
            key={status}
            to={`/admin/orders?status=${status}`}
            className="status-breakdown__row"
            aria-label={`${meta.label}: ${count} orders`}
          >
            <span className={`status-breakdown__dot status-breakdown__dot--${meta.tone}`} aria-hidden="true" />
            <span className="status-breakdown__label">{meta.label}</span>
            <span className="status-breakdown__track" aria-hidden="true">
              <span
                className={`status-breakdown__fill status-breakdown__fill--${meta.tone}`}
                style={{ width: `${percentage}%` }}
              />
            </span>
            <span className="status-breakdown__count">{count}</span>
          </Link>
        )
      })}
    </div>
  )
}
