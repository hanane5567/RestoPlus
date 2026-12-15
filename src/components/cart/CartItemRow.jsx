import { AlertTriangle, Trash2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import { formatCurrency } from '../../utils/format'
import { FoodImage } from '../ui/FoodImage'
import { QuantityStepper } from '../ui/QuantityStepper'

export function CartItemRow({ item, onChangeQuantity, onRemove, updating = false }) {
  const { product, quantity, unitPrice, lineTotal } = item

  return (
    <article className={`cart-line ${!product.available ? 'is-unavailable' : ''}`}>
      <Link to={`/menu/${product.id}`} className="cart-line__media">
        <FoodImage src={product.image} alt={product.name} />
      </Link>

      <div className="cart-line__info">
        <span className="cart-line__category">{product.categoryName}</span>
        <h3 className="cart-line__name">
          <Link to={`/menu/${product.id}`}>{product.name}</Link>
        </h3>
        {!product.available ? (
          <p className="cart-line__warning">
            <AlertTriangle size={14} aria-hidden="true" />
            Currently unavailable — remove it to checkout.
          </p>
        ) : null}
        <span className="cart-line__unit">{formatCurrency(unitPrice)} each</span>
      </div>

      <div className="cart-line__controls">
        <QuantityStepper
          value={quantity}
          onChange={(next) => onChangeQuantity(item.productId, next)}
          disabled={updating || !product.available}
          label={`Quantity for ${product.name}`}
        />
        <span className="cart-line__total">{formatCurrency(lineTotal)}</span>
        <button
          type="button"
          className="cart-line__remove"
          onClick={() => onRemove(item.productId)}
          disabled={updating}
          aria-label={`Remove ${product.name} from cart`}
          title="Remove item"
        >
          <Trash2 size={17} aria-hidden="true" />
        </button>
      </div>
    </article>
  )
}
