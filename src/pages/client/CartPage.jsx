import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, ArrowRight, ShoppingBag, Trash2 } from 'lucide-react'
import { useCart } from '../../context/CartContext'
import { useData } from '../../context/DataContext'
import { useToast } from '../../context/ToastContext'
import { usePageTitle } from '../../hooks/usePageTitle'
import { pluralize } from '../../utils/format'
import { CartItemRow } from '../../components/cart/CartItemRow'
import { OrderTotals } from '../../components/orders/OrderTotals'
import { PageHeader } from '../../components/ui/PageHeader'
import { Button } from '../../components/ui/Button'
import { EmptyState } from '../../components/ui/EmptyState'
import { Skeleton } from '../../components/ui/Loading'
import { ConfirmDialog } from '../../components/ui/Modal'

export function CartPage() {
  usePageTitle('Your cart')
  const { cart, setQuantity, removeItem, clear, hasUnavailable } = useCart()
  const { loading } = useData()
  const toast = useToast()
  const [updatingId, setUpdatingId] = useState(null)
  const [confirmClear, setConfirmClear] = useState(false)
  const [clearing, setClearing] = useState(false)

  const handleQuantity = async (productId, next) => {
    setUpdatingId(productId)
    try {
      await setQuantity(productId, next)
    } catch (error) {
      toast.error(error.message || 'The quantity could not be updated.')
    } finally {
      setUpdatingId(null)
    }
  }

  const handleRemove = async (productId) => {
    const item = cart.items.find((entry) => entry.productId === productId)
    setUpdatingId(productId)
    try {
      await removeItem(productId)
      toast.success(`${item?.product?.name || 'Item'} removed from your cart.`)
    } catch (error) {
      toast.error(error.message || 'The item could not be removed.')
    } finally {
      setUpdatingId(null)
    }
  }

  const handleClear = async () => {
    setClearing(true)
    try {
      await clear()
      toast.success('Your cart is now empty.')
      setConfirmClear(false)
    } catch (error) {
      toast.error(error.message || 'The cart could not be cleared.')
    } finally {
      setClearing(false)
    }
  }

  const itemCount = cart.items.reduce((sum, item) => sum + item.quantity, 0)

  if (loading) {
    return (
      <div className="container content-page">
        <PageHeader title="Your cart" description="Review your order before checking out." />
        <div className="cart-layout">
          <div className="cart-list">
            {Array.from({ length: 2 }).map((_, index) => (
              <div className="cart-line" key={index} aria-hidden="true">
                <Skeleton className="skeleton--cart-thumb" />
                <div className="cart-line__info">
                  <Skeleton className="skeleton--line skeleton--short" />
                  <Skeleton className="skeleton--line skeleton--medium" />
                </div>
              </div>
            ))}
          </div>
          <Skeleton className="skeleton--summary" />
        </div>
      </div>
    )
  }

  if (cart.items.length === 0) {
    return (
      <div className="container content-page">
        <PageHeader title="Your cart" description="Review your order before checking out." />
        <EmptyState
          icon={ShoppingBag}
          title="Your cart is empty"
          description="Add something delicious from the menu and it will show up right here. Your order total updates automatically as you go."
          action={
            <Button as={Link} to="/menu" variant="primary">
              Browse the menu
            </Button>
          }
          secondaryAction={
            <Button as={Link} to="/orders" variant="secondary">
              View my orders
            </Button>
          }
        />
      </div>
    )
  }

  return (
    <div className="container content-page">
      <PageHeader
        title="Your cart"
        description={`${pluralize(itemCount, 'item')} ready for checkout. Adjust quantities or remove anything you've changed your mind about.`}
        actions={
          <Button as={Link} to="/menu" variant="ghost" icon={ArrowLeft}>
            Continue shopping
          </Button>
        }
      />

      <div className="cart-layout">
        <section className="cart-list" aria-label="Cart items">
          <div className="cart-list__header">
            <h2>Your dishes</h2>
            <button
              type="button"
              className="text-button"
              onClick={() => setConfirmClear(true)}
              disabled={Boolean(updatingId)}
            >
              <Trash2 size={14} aria-hidden="true" />
              Clear cart
            </button>
          </div>

          {cart.items.map((item) => (
            <CartItemRow
              key={item.productId}
              item={item}
              onChangeQuantity={handleQuantity}
              onRemove={handleRemove}
              updating={updatingId === item.productId}
            />
          ))}

          {hasUnavailable ? (
            <div className="alert alert--warning" role="alert">
              Some items are no longer available. Remove the highlighted dishes
              before confirming your order.
            </div>
          ) : null}
        </section>

        <aside className="summary-card" aria-label="Order summary">
          <div className="summary-card__header">
            <h2>Order summary</h2>
            <span>{pluralize(itemCount, 'item')}</span>
          </div>
          <OrderTotals
            items={cart.items}
            subtotal={cart.subtotal}
            total={cart.subtotal}
            note="Taxes included. There's no payment step in this demo."
          />
          {hasUnavailable ? (
            <Button variant="secondary" fullWidth disabled>
              Checkout unavailable
            </Button>
          ) : (
            <Button
              as={Link}
              to="/checkout"
              size="lg"
              fullWidth
              iconRight={ArrowRight}
            >
              Continue to checkout
            </Button>
          )}
          <p className="summary-card__footnote">
            You&apos;ll review every detail before the order is confirmed.
          </p>
        </aside>
      </div>

      <ConfirmDialog
        open={confirmClear}
        title="Clear your cart?"
        message="Every dish will be removed from your cart. You can always add them back from the menu."
        confirmLabel="Clear cart"
        onCancel={() => setConfirmClear(false)}
        onConfirm={handleClear}
        loading={clearing}
      />
    </div>
  )
}
