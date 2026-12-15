import { Loader2, Plus } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { formatCurrency } from '../../utils/format'
import { FoodImage } from '../ui/FoodImage'

export function ProductCard({ product, onAdd, adding = false }) {
  const { user } = useAuth()
  const isAdmin = user?.role === 'admin'

  const handleAdd = (event) => {
    event.preventDefault()
    event.stopPropagation()
    onAdd?.(product)
  }

  return (
    <article className={`product-card ${!product.available ? 'is-unavailable' : ''}`}>
      <Link to={`/menu/${product.id}`} className="product-card__media">
        <FoodImage src={product.image} alt={product.name} />
        <span className="sr-only">View details</span>
        {product.featured && product.available ? (
          <span className="product-card__flag">Chef&apos;s pick</span>
        ) : null}
        {!product.available ? <span className="product-card__unavailable">Unavailable</span> : null}
      </Link>

      <div className="product-card__body">
        <span className="product-card__category">{product.categoryName}</span>
        <h3 className="product-card__title">
          <Link to={`/menu/${product.id}`}>{product.name}</Link>
        </h3>
        <p className="product-card__description">{product.description}</p>

        <div className="product-card__footer">
          <span className="product-card__price">{formatCurrency(product.price)}</span>
          {isAdmin ? (
            <Link to={`/menu/${product.id}`} className="product-card__view">
              View
            </Link>
          ) : (
            <button
              type="button"
              className="add-button"
              onClick={handleAdd}
              disabled={!product.available || adding}
              aria-label={`Add ${product.name} to cart`}
            >
              {adding ? (
                <Loader2 size={16} className="spin" aria-hidden="true" />
              ) : (
                <Plus size={17} aria-hidden="true" />
              )}
              <span>{product.available ? 'Add' : 'Sold out'}</span>
            </button>
          )}
        </div>
      </div>
    </article>
  )
}
