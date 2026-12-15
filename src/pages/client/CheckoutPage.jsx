import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Check, ChevronRight, ShoppingBag } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useCart } from '../../context/CartContext'
import { useData } from '../../context/DataContext'
import { useToast } from '../../context/ToastContext'
import { usePageTitle } from '../../hooks/usePageTitle'
import { createOrder } from '../../services/orderService'
import { formatCurrency, pluralize } from '../../utils/format'
import { Avatar } from '../../components/ui/Avatar'
import { Button } from '../../components/ui/Button'
import { EmptyState } from '../../components/ui/EmptyState'
import { Input, Textarea } from '../../components/ui/Form'
import { PageHeader } from '../../components/ui/PageHeader'
import { Skeleton } from '../../components/ui/Loading'
import { OrderItemsList } from '../../components/orders/OrderItemsList'
import { OrderTotals } from '../../components/orders/OrderTotals'

export function CheckoutPage() {
  usePageTitle('Checkout')
  const { user } = useAuth()
  const { cart, hasUnavailable } = useCart()
  const { loading } = useData()
  const toast = useToast()
  const navigate = useNavigate()

  const [form, setForm] = useState({
    phone: user?.phone || '',
    deliveryNotes: '',
  })
  const [errors, setErrors] = useState({})
  const [submitError, setSubmitError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const summaryItems = useMemo(
    () =>
      cart.items.map((item) => ({
        productId: item.productId,
        name: item.product.name,
        image: item.product.image,
        categoryName: item.product.categoryName,
        unitPrice: item.unitPrice,
        quantity: item.quantity,
        lineTotal: item.lineTotal,
      })),
    [cart.items],
  )

  const update = (field) => (event) => {
    setForm((current) => ({ ...current, [field]: event.target.value }))
    setErrors((current) => ({ ...current, [field]: undefined }))
    setSubmitError('')
  }

  const validate = () => {
    const next = {}
    if (form.phone && form.phone.replace(/\D/g, '').length < 7) {
      next.phone = 'Enter a valid phone number, or leave it blank.'
    }
    if (form.deliveryNotes.length > 300) {
      next.deliveryNotes = 'Please use 300 characters or fewer.'
    }
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setSubmitError('')
    if (!validate()) return
    if (cart.items.length === 0) {
      setSubmitError('Your cart is empty.')
      return
    }
    if (hasUnavailable) {
      setSubmitError('Remove unavailable items from your cart before confirming.')
      return
    }
    setSubmitting(true)
    try {
      const order = await createOrder({
        version: cart.version,
        phone: form.phone,
        deliveryNotes: form.deliveryNotes,
      })
      toast.success('Your order has been sent to the kitchen.')
      navigate(`/checkout/success/${order.id}`, { replace: true })
    } catch (error) {
      setSubmitError(error.message || 'The order could not be confirmed. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="container content-page">
        <PageHeader title="Confirm your order" />
        <div className="checkout-layout">
          <div className="checkout-form">
            <Skeleton className="skeleton--panel" />
            <Skeleton className="skeleton--panel" />
          </div>
          <Skeleton className="skeleton--summary" />
        </div>
      </div>
    )
  }

  if (cart.items.length === 0) {
    return (
      <div className="container content-page">
        <PageHeader title="Confirm your order" />
        <EmptyState
          icon={ShoppingBag}
          title="There's nothing to confirm"
          description="Your cart is empty. Add a few dishes from the menu and come back when you're ready."
          action={
            <Button as={Link} to="/menu" variant="primary">
              Browse the menu
            </Button>
          }
        />
      </div>
    )
  }

  return (
    <div className="container content-page">
      <PageHeader
        backTo="/cart"
        backLabel="Back to cart"
        eyebrow="Almost there"
        title="Confirm your order"
        description="Check the details below. Your order goes straight to the kitchen once you confirm."
      />

      <ol className="checkout-steps" aria-label="Checkout progress">
        <li className="is-complete">
          <span aria-hidden="true"><Check size={13} /></span>
          Cart
        </li>
        <ChevronRight size={14} aria-hidden="true" className="checkout-steps__chevron" />
        <li className="is-current" aria-current="step">
          <span aria-hidden="true">2</span>
          Confirm
        </li>
        <ChevronRight size={14} aria-hidden="true" className="checkout-steps__chevron" />
        <li>
          <span aria-hidden="true">3</span>
          Track
        </li>
      </ol>

      <div className="checkout-layout">
        <form id="checkout-form" className="checkout-form" onSubmit={handleSubmit} noValidate>
          <section className="panel">
            <div className="panel__header">
              <h2>Your details</h2>
              <Link to="/profile" className="text-link">
                Edit profile
              </Link>
            </div>
            <div className="checkout-account">
              <Avatar name={user.name} size="md" />
              <div>
                <strong>{user.name}</strong>
                <span>{user.email}</span>
              </div>
            </div>
            <Input
              label="Phone number"
              type="tel"
              autoComplete="tel"
              placeholder="+1 (415) 555-0123"
              value={form.phone}
              onChange={update('phone')}
              error={errors.phone}
              hint="Optional — only used if the restaurant needs to reach you."
            />
            <Textarea
              label="Notes for the restaurant"
              placeholder="Allergies, delivery instructions, or anything else we should know…"
              value={form.deliveryNotes}
              onChange={update('deliveryNotes')}
              error={errors.deliveryNotes}
              rows={4}
              maxLength={300}
              hint={`Optional · ${form.deliveryNotes.length}/300 characters`}
            />
          </section>

          <section className="panel">
            <div className="panel__header">
              <h2>Your dishes</h2>
              <Link to="/cart" className="text-link">
                Edit cart
              </Link>
            </div>
            <OrderItemsList items={summaryItems} />
          </section>

          {hasUnavailable ? (
            <div className="alert alert--warning" role="alert">
              Some items are no longer available. <Link to="/cart">Return to your cart</Link> to
              remove them before confirming.
            </div>
          ) : null}

          {submitError ? (
            <div className="alert alert--error" role="alert">
              {submitError}
            </div>
          ) : null}
        </form>

        <aside className="summary-card" aria-label="Order summary">
          <div className="summary-card__header">
            <h2>Order summary</h2>
            <span>{pluralize(summaryItems.length, 'dish', 'dishes')}</span>
          </div>
          <OrderTotals
            items={summaryItems}
            subtotal={cart.subtotal}
            total={cart.subtotal}
            note="No payment is taken in this demo. Your order goes straight to the kitchen as soon as you confirm."
          />
          <Button
            type="submit"
            form="checkout-form"
            size="lg"
            fullWidth
            loading={submitting}
            disabled={hasUnavailable}
          >
            {submitting ? 'Sending to the kitchen…' : `Confirm order · ${formatCurrency(cart.subtotal)}`}
          </Button>
          <p className="summary-card__footnote">
            By confirming, your order is saved and visible to the restaurant
            immediately.
          </p>
        </aside>
      </div>
    </div>
  )
}
