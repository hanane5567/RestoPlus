import { Link, useParams } from 'react-router-dom'
import { ArrowRight, CheckCircle2, ClipboardList, MapPin, ShoppingBag } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useData } from '../../context/DataContext'
import { usePageTitle } from '../../hooks/usePageTitle'
import { formatCurrency, formatDateTime, pluralize } from '../../utils/format'
import { Button } from '../../components/ui/Button'
import { EmptyState } from '../../components/ui/EmptyState'
import { Skeleton } from '../../components/ui/Loading'
import { StatusBadge } from '../../components/ui/StatusBadge'
import { OrderItemsList } from '../../components/orders/OrderItemsList'
import { OrderTotals } from '../../components/orders/OrderTotals'
import { OrderStatusProgress } from '../../components/orders/OrderStatusProgress'

export function OrderSuccessPage() {
  usePageTitle('Order confirmed')
  const { orderId } = useParams()
  const { user } = useAuth()
  const { orders, loading } = useData()

  const order = orders.find((item) => item.id === orderId && item.userId === user?.id)

  if (loading) {
    return (
      <div className="container content-page">
        <div className="success-layout">
          <Skeleton className="skeleton--panel" />
          <Skeleton className="skeleton--summary" />
        </div>
      </div>
    )
  }

  if (!order) {
    return (
      <div className="container content-page">
        <EmptyState
          icon={ClipboardList}
          title="We couldn't find that order"
          description="The order may have been removed, or it belongs to another account. Check My orders for your own order history."
          action={
            <Button as={Link} to="/orders" variant="primary">
              View my orders
            </Button>
          }
        />
      </div>
    )
  }

  const firstName = order.customerName.split(' ')[0]

  return (
    <div className="container content-page success-page">
      <div className="success-hero">
        <span className="success-hero__icon" aria-hidden="true">
          <CheckCircle2 size={34} />
        </span>
        <p className="eyebrow">Order placed</p>
        <h1 className="success-hero__title">Thank you, {firstName}!</h1>
        <p className="success-hero__lead">
          Your order is with the restaurant. We&apos;ll update the status as soon
          as the kitchen confirms it.
        </p>
        <div className="success-hero__actions">
          <Button as={Link} to={`/orders/${order.id}`} variant="primary" iconRight={ArrowRight}>
            Track this order
          </Button>
          <Button as={Link} to="/menu" variant="secondary" icon={ShoppingBag}>
            Keep browsing
          </Button>
        </div>
      </div>

      <div className="success-layout">
        <section className="panel">
          <div className="panel__header">
            <h2>Order progress</h2>
            <StatusBadge status={order.status} size="sm" />
          </div>
          <OrderStatusProgress status={order.status} />
          <div className="success-meta">
            <div>
              <span>Placed</span>
              <strong>{formatDateTime(order.createdAt)}</strong>
            </div>
            <div>
              <span>Total</span>
              <strong>{formatCurrency(order.total)}</strong>
            </div>
            <div>
              <span>Items</span>
              <strong>{order.items.reduce((sum, item) => sum + item.quantity, 0)}</strong>
            </div>
          </div>
        </section>

        <aside className="summary-card" aria-label="Order summary">
          <div className="summary-card__header">
            <h2>Your order</h2>
            <span>{pluralize(order.items.length, 'dish', 'dishes')}</span>
          </div>
          <OrderItemsList items={order.items} dense />
          <OrderTotals
            items={order.items}
            subtotal={order.subtotal}
            total={order.total}
            note="A snapshot of this order is kept, even if the menu changes later."
          />
          <div className="success-delivery">
            <MapPin size={17} aria-hidden="true" />
            <div>
              <strong>{order.customerName}</strong>
              <span>{order.customerEmail}</span>
              {order.deliveryNotes ? <p>“{order.deliveryNotes}”</p> : null}
            </div>
          </div>
        </aside>
      </div>
    </div>
  )
}
