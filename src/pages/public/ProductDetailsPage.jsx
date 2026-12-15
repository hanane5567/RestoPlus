import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  ChefHat,
  Clock3,
  Leaf,
  MinusCircle,
  ShoppingBag,
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useCart } from '../../context/CartContext'
import { useData } from '../../context/DataContext'
import { useToast } from '../../context/ToastContext'
import { usePageTitle } from '../../hooks/usePageTitle'
import { formatCurrency } from '../../utils/format'
import { FoodImage } from '../../components/ui/FoodImage'
import { Button } from '../../components/ui/Button'
import { EmptyState } from '../../components/ui/EmptyState'
import { QuantityStepper } from '../../components/ui/QuantityStepper'
import { Skeleton } from '../../components/ui/Loading'
import { ProductCard } from '../../components/product/ProductCard'

export function ProductDetailsPage() {
  const { productId } = useParams()
  const { products, categories, loading } = useData()
  const { user } = useAuth()
  const { addItem } = useCart()
  const toast = useToast()
  const navigate = useNavigate()
  const [quantity, setQuantity] = useState(1)
  const [adding, setAdding] = useState(false)
  const [addingRelated, setAddingRelated] = useState(null)

  const product = products.find((item) => item.id === productId)
  const category = categories.find((item) => item.id === product?.categoryId)
  usePageTitle(product?.name || 'Dish')

  useEffect(() => {
    setQuantity(1)
  }, [productId])

  const related = useMemo(
    () =>
      product
        ? products
            .filter(
              (item) => item.categoryId === product.categoryId && item.id !== product.id,
            )
            .slice(0, 3)
        : [],
    [products, product],
  )

  const handleAdd = async (target = product, amount = quantity) => {
    if (!target) return
    if (!user) {
      toast.info('Sign in to start your order.')
      navigate(`/login?redirect=${encodeURIComponent(`/menu/${target.id}`)}`)
      return
    }
    if (target.id === product?.id) setAdding(true)
    else setAddingRelated(target.id)
    try {
      await addItem(target.id, amount)
      toast.success(
        `${amount > 1 ? `${amount} × ` : ''}${target.name} added to your cart.`,
      )
    } catch (error) {
      toast.error(error.message || 'This item could not be added.')
    } finally {
      setAdding(false)
      setAddingRelated(null)
    }
  }

  if (loading) {
    return (
      <div className="container product-page">
        <Skeleton className="skeleton--line skeleton--short" />
        <div className="product-detail">
          <Skeleton className="skeleton--detail-media" />
          <div className="product-detail__info">
            <Skeleton className="skeleton--line skeleton--short" />
            <Skeleton className="skeleton--heading" />
            <Skeleton className="skeleton--line" />
            <Skeleton className="skeleton--line" />
            <Skeleton className="skeleton--line skeleton--medium" />
            <Skeleton className="skeleton--detail-price" />
          </div>
        </div>
      </div>
    )
  }

  if (!product) {
    return (
      <div className="container product-page">
        <EmptyState
          icon={MinusCircle}
          title="This dish isn't on the menu"
          description="It may have been removed by the restaurant. Explore the rest of the menu to find something else you'll love."
          action={
            <Button as={Link} to="/menu" variant="primary">
              Back to the menu
            </Button>
          }
        />
      </div>
    )
  }

  return (
    <div className="product-page">
      <div className="container">
        <nav className="breadcrumb" aria-label="Breadcrumb">
          <Link to="/">Home</Link>
          <span aria-hidden="true">/</span>
          <Link to="/menu">Menu</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">{product.name}</span>
        </nav>

        <article className="product-detail">
          <div className="product-detail__media">
            <FoodImage src={product.image} alt={product.name} eager />
            {product.featured && product.available ? (
              <span className="product-detail__flag">Chef&apos;s pick</span>
            ) : null}
          </div>

          <div className="product-detail__info">
            <Link
              to={`/menu?category=${product.categoryId}`}
              className="product-detail__category"
            >
              {product.categoryName}
            </Link>
            <h1 className="product-detail__title">{product.name}</h1>
            <p className="product-detail__description">{product.description}</p>

            <div className="product-detail__price-row">
              <span className="product-detail__price">{formatCurrency(product.price)}</span>
              <span
                className={`availability ${product.available ? 'availability--in' : 'availability--out'}`}
              >
                <span className="availability__dot" aria-hidden="true" />
                {product.available ? 'Available now' : 'Currently unavailable'}
              </span>
            </div>

            {user?.role === 'admin' ? (
              <div className="inline-note">
                <ShoppingBag size={18} aria-hidden="true" />
                <div>
                  <strong>You&apos;re browsing as an administrator.</strong>
                  <p>Manage this dish in the admin workspace or sign in as a client to order.</p>
                </div>
                <Link to={`/admin/products/${product.id}/edit`} className="inline-note__link">
                  Edit dish
                </Link>
              </div>
            ) : (
              <div className="purchase-panel">
                <div className="purchase-panel__quantity">
                  <span>Quantity</span>
                  <QuantityStepper
                    value={quantity}
                    onChange={setQuantity}
                    disabled={!product.available || adding}
                    label={`Quantity for ${product.name}`}
                  />
                </div>
                <Button
                  size="lg"
                  onClick={() => handleAdd(product, quantity)}
                  loading={adding}
                  disabled={!product.available}
                  className="purchase-panel__button"
                >
                  {product.available
                    ? `Add to order · ${formatCurrency(product.price * quantity)}`
                    : 'Currently unavailable'}
                </Button>
              </div>
            )}

            <ul className="product-detail__points">
              <li>
                <ChefHat size={16} aria-hidden="true" />
                Prepared to order by our kitchen
              </li>
              <li>
                <Leaf size={16} aria-hidden="true" />
                Seasonal, locally sourced ingredients
              </li>
              <li>
                <Clock3 size={16} aria-hidden="true" />
                Order status updates in real time
              </li>
            </ul>

            <Link to="/menu" className="back-link">
              <ArrowLeft size={15} aria-hidden="true" />
              Back to the menu
            </Link>
          </div>
        </article>

        {related.length > 0 ? (
          <section className="related-section">
            <div className="section-heading">
              <div>
                <p className="eyebrow">More from {category?.name || 'the menu'}</p>
                <h2>You might also like</h2>
              </div>
              <Link to={`/menu?category=${product.categoryId}`} className="text-link">
                View category <ArrowRight size={15} aria-hidden="true" />
              </Link>
            </div>
            <div className="product-grid">
              {related.map((item) => (
                <ProductCard
                  key={item.id}
                  product={item}
                  onAdd={(target) => handleAdd(target, 1)}
                  adding={addingRelated === item.id}
                />
              ))}
            </div>
          </section>
        ) : null}
      </div>
    </div>
  )
}
