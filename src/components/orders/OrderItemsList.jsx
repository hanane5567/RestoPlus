import { formatCurrency } from '../../utils/format'
import { FoodImage } from '../ui/FoodImage'

export function OrderItemsList({ items, dense = false }) {
  return (
    <ul className={`order-items ${dense ? 'order-items--dense' : ''}`}>
      {items.map((item, index) => (
        <li className="order-item" key={`${item.productId || item.name}-${index}`}>
          <FoodImage src={item.image} alt={item.name} className="order-item__thumb" />
          <div className="order-item__info">
            <strong>{item.name}</strong>
            <span>
              {item.categoryName ? `${item.categoryName} · ` : ''}
              {formatCurrency(item.unitPrice)} each
            </span>
          </div>
          <span className="order-item__qty" aria-label={`Quantity ${item.quantity}`}>
            ×{item.quantity}
          </span>
          <span className="order-item__total">{formatCurrency(item.lineTotal)}</span>
        </li>
      ))}
    </ul>
  )
}
