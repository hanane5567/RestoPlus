import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { formatCurrency, formatDateTime, pluralize } from '../../utils/format'
import { FoodImage } from '../ui/FoodImage'
import { StatusBadge } from '../ui/StatusBadge'
import { OrderStatusProgress } from './OrderStatusProgress'

export function OrderCard({ order }) {
  const itemCount = order.items.reduce((sum, item) => sum + item.quantity, 0)
  const summary = order.items.map((item) => `${item.name} ×${item.quantity}`).join(', ')
  const extraImages = Math.max(0, order.items.length - 3)

  return (
    <article className="order-card">
      <div className="order-card__top">
        <span className="order-card__date order-card__date--primary">
          {formatDateTime(order.createdAt)}
        </span>
        <StatusBadge status={order.status} />
      </div>

      <div className="order-card__content">
        <div className="order-card__thumbs">
          {order.items.slice(0, 3).map((item) => (
            <FoodImage
              key={`${item.productId}-${item.name}`}
              src={item.image}
              alt={item.name}
              className="order-card__thumb"
            />
          ))}
          {extraImages > 0 ? <span className="order-card__more">+{extraImages}</span> : null}
        </div>
        <div className="order-card__summary">
          <p>{summary}</p>
          <span>
            {pluralize(itemCount, 'item')} · {formatCurrency(order.total)}
          </span>
        </div>
      </div>

      <div className="order-card__tracking">
        <OrderStatusProgress status={order.status} compact />
      </div>

      <div className="order-card__footer">
        <span className="order-card__hint">
          Last update {formatDateTime(order.updatedAt)}
        </span>
        <Link to={`/orders/${order.id}`} className="order-card__link">
          Track order <ArrowRight size={15} aria-hidden="true" />
        </Link>
      </div>
    </article>
  )
}
