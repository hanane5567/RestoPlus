import { Link, useParams } from 'react-router-dom'
import { ClipboardList, UtensilsCrossed } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useData } from '../../context/DataContext'
import { usePageTitle } from '../../hooks/usePageTitle'
import { formatCurrency, formatDateTime, pluralize } from '../../utils/format'
import { ORDER_STATUS_META } from '../../utils/orderStatus'
import { Button } from '../../components/ui/Button'
import { EmptyState } from '../../components/ui/EmptyState'
import { PageHeader } from '../../components/ui/PageHeader'
import { Skeleton } from '../../components/ui/Loading'
import { StatusBadge } from '../../components/ui/StatusBadge'
import { OrderItemsList } from '../../components/orders/OrderItemsList'
import { OrderStatusProgress } from '../../components/orders/OrderStatusProgress'
import { OrderTimeline } from '../../components/orders/OrderTimeline'
import { OrderTotals } from '../../components/orders/OrderTotals'

export function ClientOrderDetailsPage() {
  const { orderId } = useParams()
  const { user } = useAuth()
  const { orders, loading } = useData()
  usePageTitle('Order tracking')

  const order = orders.find((item) => item.id === orderId && item.userId === user.id)

  if (loading) {
    return (
      <div className="container content-page">
        <Skeleton className="skeleton--line skeleton--short" />
        <Skeleton className="skeleton--heading" />
        <div className="order-detail-layout">
          <Skeleton className="skeleton--panel" />
          <Skeleton className="skeleton--panel" />
        </div>
      </div>
    )
  }

  if (!order) {
    return (
      <div className="container content-page">
        <EmptyState
          icon={ClipboardList}
          title="Order not found"
          description="This order doesn't exist on your account. You can only view orders placed with the signed-in client account."
          action={
            <Button as={Link} to="/orders" variant="primary">
              Back to my orders
            </Button>
          }
        />
      </div>
    )
  }

  const meta = ORDER_STATUS_META[order.status]
  const itemCount = order.items.reduce((sum, item) => sum + item.quantity, 0)

  return (
    <div className="container content-page order-detail-page">
      <PageHeader
        backTo="/orders"
        backLabel="All orders"
        poster={{ script: 'track', main: 'order' }}
        description={`Placed ${formatDateTime(order.createdAt)}`}
        actions={
          <>
            <StatusBadge status={order.status} />
            <Button as={Link} to="/menu" variant="secondary" icon={UtensilsCrossed}>
              Order again
            </Button>
          </>
        }
      />

      <div className="order-detail-layout">
        <div className="order-detail-main">
          <section className={`panel track-panel ${order.status === 'cancelled' ? 'track-panel--cancelled' : ''}`}>
            <div className="panel__header">
              <h2>Current status</h2>
              <span className="panel__meta">Updated {formatDateTime(order.updatedAt)}</span>
            </div>
            <div className="track-panel__headline">
              <div>
                <strong>{meta.label}</strong>
                <p>{meta.description}</p>
              </div>
            </div>
            <OrderStatusProgress status={order.status} />
            <p className="track-panel__footnote">
              Status changes are made by the restaurant. Refresh or return to this
              page later to see the latest update.
            </p>
          </section>

          <section className="panel">
            <div className="panel__header">
              <h2>Your dishes</h2>
              <span className="panel__meta">{pluralize(itemCount, 'item')}</span>
            </div>
            <OrderItemsList items={order.items} />
            <OrderTotals
              items={order.items}
              subtotal={order.subtotal}
              total={order.total}
              note="Prices shown are the values recorded when the order was placed."
            />
          </section>

          <section className="panel">
            <div className="panel__header">
              <h2>Order timeline</h2>
              <span className="panel__meta">{order.statusHistory.length} updates</span>
            </div>
            <OrderTimeline history={order.statusHistory} />
          </section>
        </div>

        <aside className="order-sidebar">
          <section className="panel">
            <h2 className="panel__title">Order details</h2>
            <dl className="detail-list">
              <div>
                <dt>Placed on</dt>
                <dd>{formatDateTime(order.createdAt)}</dd>
              </div>
              <div>
                <dt>Items</dt>
                <dd>{pluralize(itemCount, 'item')}</dd>
              </div>
              <div>
                <dt>Total</dt>
                <dd>{formatCurrency(order.total)}</dd>
              </div>
              <div>
                <dt>Status</dt>
                <dd><StatusBadge status={order.status} size="sm" /></dd>
              </div>
            </dl>
          </section>

          <section className="panel">
            <h2 className="panel__title">Ordered by</h2>
            <dl className="detail-list">
              <div>
                <dt>Name</dt>
                <dd>{order.customerName}</dd>
              </div>
              <div>
                <dt>Email</dt>
                <dd>{order.customerEmail}</dd>
              </div>
              {order.customerPhone ? (
                <div>
                  <dt>Phone</dt>
                  <dd>{order.customerPhone}</dd>
                </div>
              ) : null}
            </dl>
            {order.deliveryNotes ? (
              <div className="note-block">
                <span>Notes for the restaurant</span>
                <p>{order.deliveryNotes}</p>
              </div>
            ) : null}
          </section>

          <section className="panel panel--muted">
            <h2 className="panel__title">Need a hand?</h2>
            <p className="panel__text">
              Only the restaurant can change an order&apos;s status. If something
              isn&apos;t right, call us on (415) 555-0114.
            </p>
          </section>
        </aside>
      </div>
    </div>
  )
}
