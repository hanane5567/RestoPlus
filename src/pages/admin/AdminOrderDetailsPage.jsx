import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  Bell,
  Check,
  CheckCheck,
  ChefHat,
  ClipboardList,
  Mail,
  Phone,
  XCircle,
} from 'lucide-react'
import { useData } from '../../context/DataContext'
import { useToast } from '../../context/ToastContext'
import { usePageTitle } from '../../hooks/usePageTitle'
import { getAllowedTransitions, updateOrderStatus } from '../../services/orderService'
import { formatCurrency, formatDateTime, pluralize } from '../../utils/format'
import { ORDER_STATUS_META } from '../../utils/orderStatus'
import { Button } from '../../components/ui/Button'
import { EmptyState } from '../../components/ui/EmptyState'
import { ConfirmDialog } from '../../components/ui/Modal'
import { PageHeader } from '../../components/ui/PageHeader'
import { Skeleton } from '../../components/ui/Loading'
import { StatusBadge } from '../../components/ui/StatusBadge'
import { OrderItemsList } from '../../components/orders/OrderItemsList'
import { OrderStatusProgress } from '../../components/orders/OrderStatusProgress'
import { OrderTimeline } from '../../components/orders/OrderTimeline'
import { OrderTotals } from '../../components/orders/OrderTotals'

const ACTION_META = {
  confirmed: { label: 'Confirm order', icon: Check },
  preparing: { label: 'Start preparing', icon: ChefHat },
  ready: { label: 'Mark as ready', icon: Bell },
  completed: { label: 'Complete order', icon: CheckCheck },
  cancelled: { label: 'Cancel order', icon: XCircle },
}

export function AdminOrderDetailsPage() {
  const { orderId } = useParams()
  const { orders, loading } = useData()
  const toast = useToast()
  const [updating, setUpdating] = useState(null)
  const [confirmCancel, setConfirmCancel] = useState(false)

  const order = orders.find((item) => item.id === orderId)
  usePageTitle(order ? `Order ${order.reference}` : 'Order details')

  const applyUpdate = async (nextStatus) => {
    setUpdating(nextStatus)
    try {
      await updateOrderStatus(order.id, nextStatus, order.status)
      toast.success(
        `Order ${order.reference} marked as ${ORDER_STATUS_META[nextStatus].label.toLowerCase()}.`,
      )
      setConfirmCancel(false)
    } catch (error) {
      toast.error(error.message || 'The status could not be updated.')
      setConfirmCancel(false)
    } finally {
      setUpdating(null)
    }
  }

  const handleTransition = (nextStatus) => {
    if (nextStatus === 'cancelled') {
      setConfirmCancel(true)
      return
    }
    applyUpdate(nextStatus)
  }

  if (loading) {
    return (
      <div className="admin-page">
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
      <div className="admin-page">
        <EmptyState
          icon={ClipboardList}
          title="Order not found"
          description="This order may have been removed, or the reference is incorrect. Return to the order book to see all received orders."
          action={
            <Button as={Link} to="/admin/orders" variant="primary">
              Back to orders
            </Button>
          }
        />
      </div>
    )
  }

  const transitions = getAllowedTransitions(order.status)
  const forwardTransitions = transitions.filter((status) => status !== 'cancelled')
  const canCancel = transitions.includes('cancelled')
  const itemCount = order.items.reduce((sum, item) => sum + item.quantity, 0)
  const meta = ORDER_STATUS_META[order.status]

  return (
    <div className="admin-page order-detail-page">
      <PageHeader
        backTo="/admin/orders"
        backLabel="All orders"
        poster={{ script: 'order', main: order.reference }}
        description={`Placed ${formatDateTime(order.createdAt)} by ${order.customerName}`}
        actions={<StatusBadge status={order.status} />}
      />

      <div className="order-detail-layout">
        <div className="order-detail-main">
          <section className="panel status-manager">
            <div className="panel__header">
              <div>
                <h2>Update order status</h2>
                <p className="panel__text">
                  Only transitions permitted by the order workflow are offered.
                </p>
              </div>
              <span className="pill pill--muted">Admin only</span>
            </div>

            <div className="status-manager__current">
              <div>
                <span className="detail-label">Current status</span>
                <div className="status-manager__badge">
                  <StatusBadge status={order.status} />
                  <p>{meta.description}</p>
                </div>
              </div>
              <span className="status-manager__updated">
                Updated {formatDateTime(order.updatedAt)}
              </span>
            </div>

            {transitions.length > 0 ? (
              <div className="status-actions">
                {forwardTransitions.map((status) => {
                  const action = ACTION_META[status]
                  return (
                    <Button
                      key={status}
                      onClick={() => handleTransition(status)}
                      loading={updating === status}
                      disabled={Boolean(updating) && updating !== status}
                      icon={action.icon}
                    >
                      {action.label}
                    </Button>
                  )
                })}
                {canCancel ? (
                  <Button
                    variant="danger-ghost"
                    icon={XCircle}
                    onClick={() => handleTransition('cancelled')}
                    loading={updating === 'cancelled'}
                    disabled={Boolean(updating) && updating !== 'cancelled'}
                  >
                    Cancel order
                  </Button>
                ) : null}
              </div>
            ) : (
              <div className="status-manager__terminal">
                {order.status === 'cancelled' ? <XCircle size={18} aria-hidden="true" /> : <CheckCheck size={18} aria-hidden="true" />}
                <p>
                  {order.status === 'cancelled'
                    ? 'This order is cancelled. No further status changes are possible.'
                    : 'This order is complete. No further status changes are possible.'}
                </p>
              </div>
            )}

            <p className="track-panel__footnote">
              Status updates are saved immediately and appear in the client&apos;s
              order tracking view.
            </p>
          </section>

          <section className="panel">
            <div className="panel__header">
              <h2>Ordered dishes</h2>
              <span className="panel__meta">{pluralize(itemCount, 'item')}</span>
            </div>
            <OrderItemsList items={order.items} />
            <OrderTotals
              items={order.items}
              subtotal={order.subtotal}
              total={order.total}
              note="Prices are the snapshot recorded when the client placed the order."
            />
          </section>

          <section className="panel">
            <div className="panel__header">
              <h2>Status timeline</h2>
              <span className="panel__meta">{order.statusHistory.length} updates</span>
            </div>
            <OrderTimeline history={order.statusHistory} />
          </section>
        </div>

        <aside className="order-sidebar">
          <section className="panel">
            <h2 className="panel__title">Client</h2>
            <dl className="detail-list">
              <div>
                <dt>Name</dt>
                <dd>{order.customerName}</dd>
              </div>
              <div>
                <dt>Email</dt>
                <dd className="detail-list__icon">
                  <Mail size={14} aria-hidden="true" />
                  <a href={`mailto:${order.customerEmail}`}>{order.customerEmail}</a>
                </dd>
              </div>
              {order.customerPhone ? (
                <div>
                  <dt>Phone</dt>
                  <dd className="detail-list__icon">
                    <Phone size={14} aria-hidden="true" />
                    <a href={`tel:${order.customerPhone}`}>{order.customerPhone}</a>
                  </dd>
                </div>
              ) : null}
            </dl>
            {order.deliveryNotes ? (
              <div className="note-block">
                <span>Client notes</span>
                <p>{order.deliveryNotes}</p>
              </div>
            ) : null}
          </section>

          <section className="panel">
            <h2 className="panel__title">Order summary</h2>
            <dl className="detail-list">
              <div>
                <dt>Reference</dt>
                <dd className="mono">{order.reference}</dd>
              </div>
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
            </dl>
          </section>

          <section className="panel">
            <h2 className="panel__title">Progress</h2>
            <OrderStatusProgress status={order.status} />
          </section>
        </aside>
      </div>

      <ConfirmDialog
        open={confirmCancel}
        title="Cancel this order?"
        message={`Order ${order.reference} will be marked as cancelled. The client will see the change immediately and this action cannot be undone.`}
        confirmLabel="Cancel order"
        cancelLabel="Keep order"
        onCancel={() => setConfirmCancel(false)}
        onConfirm={() => applyUpdate('cancelled')}
        loading={updating === 'cancelled'}
      />
    </div>
  )
}
