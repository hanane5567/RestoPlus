import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ClipboardList } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useData } from '../../context/DataContext'
import { usePageTitle } from '../../hooks/usePageTitle'
import { ACTIVE_STATUSES, STATUS_FILTERS } from '../../utils/orderStatus'
import { PageHeader } from '../../components/ui/PageHeader'
import { Button } from '../../components/ui/Button'
import { EmptyState } from '../../components/ui/EmptyState'
import { OrderCard } from '../../components/orders/OrderCard'
import { Skeleton } from '../../components/ui/Loading'

export function MyOrdersPage() {
  usePageTitle('My orders')
  const { user } = useAuth()
  const { orders, loading } = useData()
  const [filter, setFilter] = useState('all')

  const myOrders = useMemo(
    () => orders.filter((order) => order.userId === user.id),
    [orders, user.id],
  )

  const counts = useMemo(
    () => ({
      all: myOrders.length,
      active: myOrders.filter((order) => ACTIVE_STATUSES.includes(order.status)).length,
      completed: myOrders.filter((order) => order.status === 'completed').length,
      cancelled: myOrders.filter((order) => order.status === 'cancelled').length,
    }),
    [myOrders],
  )

  const filtered = useMemo(() => {
    if (filter === 'active') {
      return myOrders.filter((order) => ACTIVE_STATUSES.includes(order.status))
    }
    if (filter === 'completed') return myOrders.filter((order) => order.status === 'completed')
    if (filter === 'cancelled') return myOrders.filter((order) => order.status === 'cancelled')
    return myOrders
  }, [myOrders, filter])

  return (
    <div className="my-orders-page">
      <div className="container content-page">
      <PageHeader poster={{ script: 'my', main: 'orders' }} />

      <div className="filter-tabs" role="tablist" aria-label="Filter orders">
        {STATUS_FILTERS.map((item) => (
          <button
            key={item.value}
            type="button"
            role="tab"
            aria-selected={filter === item.value}
            className={`filter-tab ${filter === item.value ? 'is-active' : ''}`}
            onClick={() => setFilter(item.value)}
          >
            {item.label}
            <span className="filter-tab__count">{counts[item.value]}</span>
          </button>
        ))}
      </div>

      {loading ? (
        <div className="orders-grid">
          {Array.from({ length: 2 }).map((_, index) => (
            <Skeleton key={index} className="skeleton--order-card" />
          ))}
        </div>
      ) : myOrders.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title="No orders yet"
          description="Your first RestoPlus order is waiting to happen. Browse the menu and we'll keep every detail right here."
          action={
            <Button as={Link} to="/menu" variant="primary">
              Browse the menu
            </Button>
          }
        />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title={`No ${filter} orders`}
          description="Nothing to show for this filter right now. Try another tab to see the rest of your order history."
          action={
            <Button variant="secondary" onClick={() => setFilter('all')}>
              View all orders
            </Button>
          }
        />
      ) : (
        <div className="orders-grid">
          {filtered.map((order) => (
            <OrderCard key={order.id} order={order} />
          ))}
        </div>
      )}
      </div>
    </div>
  )
}
