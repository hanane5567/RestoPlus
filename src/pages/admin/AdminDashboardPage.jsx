import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  ChefHat,
  ClipboardList,
  DollarSign,
  Plus,
  ShoppingBag,
  UtensilsCrossed,
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useData } from '../../context/DataContext'
import { usePageTitle } from '../../hooks/usePageTitle'
import { computeStatistics } from '../../services/statisticsService'
import { formatCurrency, formatDate, greeting } from '../../utils/format'
import { Button } from '../../components/ui/Button'
import { EmptyState } from '../../components/ui/EmptyState'
import { TableSkeleton } from '../../components/ui/Loading'
import { StatCard } from '../../components/admin/StatCard'
import { RevenueChart } from '../../components/admin/RevenueChart'
import { StatusBreakdown, TopProducts } from '../../components/admin/DashboardWidgets'
import { AdminOrdersList } from '../../components/orders/AdminOrdersList'

export function AdminDashboardPage() {
  usePageTitle('Admin dashboard')
  const { user } = useAuth()
  const { products, categories, orders, loading, error, refresh } = useData()

  const stats = useMemo(() => computeStatistics(orders), [orders])
  const firstName = user.name.split(' ')[0]

  return (
    <div className="admin-page">
      <div className="dashboard-heading">
        <div>
          <span className="pill pill--muted dashboard-heading__date">
            {formatDate(new Date(), { weekday: 'long', month: 'long', day: 'numeric' })}
          </span>
          <h1 className="featured-title page-title--poster">
            <span className="featured-title__top">
              <em className="featured-title__script">{greeting().toLowerCase()}</em>
            </span>
            <span className="featured-title__bottom">{firstName}.</span>
          </h1>
          <p className="dashboard-heading__lead">
            Here&apos;s how the restaurant is doing today. Every figure below is
            calculated from live order data.
          </p>
        </div>
        <div className="dashboard-heading__actions">
          <Button as={Link} to="/admin/orders" variant="secondary">
            Manage orders
          </Button>
          <Button as={Link} to="/admin/products/new" icon={Plus}>
            Add product
          </Button>
        </div>
      </div>

      {error ? (
        <div className="error-panel" role="alert">
          <div>
            <h2>Dashboard data couldn&apos;t be loaded</h2>
            <p>{error}</p>
          </div>
          <Button variant="secondary" size="sm" onClick={refresh}>
            Try again
          </Button>
        </div>
      ) : null}

      {!loading && stats.pendingOrders > 0 ? (
        <div className="pending-banner">
          <div className="pending-banner__copy">
            <span className="pending-banner__icon" aria-hidden="true">
              <ClipboardList size={19} />
            </span>
            <div>
              <strong>
                {stats.pendingOrders} order{stats.pendingOrders === 1 ? '' : 's'} waiting
                for confirmation
              </strong>
              <span>Review them quickly so the kitchen can start preparing.</span>
            </div>
          </div>
          <Button as={Link} to="/admin/orders?status=pending" variant="light" size="sm">
            Review now
            <ArrowRight size={14} aria-hidden="true" />
          </Button>
        </div>
      ) : null}

      <div className="dashboard-stats">
        <StatCard
          icon={ShoppingBag}
          label="Total orders"
          value={stats.totalOrders}
          hint={loading ? undefined : `${stats.todayOrders} placed today`}
          tone="brand"
          loading={loading}
        />
        <StatCard
          icon={DollarSign}
          label="Total sales"
          value={formatCurrency(stats.totalRevenue)}
          hint={loading ? undefined : `${formatCurrency(stats.averageOrderValue)} average order`}
          tone="green"
          loading={loading}
        />
        <StatCard
          icon={ChefHat}
          label="In progress"
          value={stats.activeOrders}
          hint={loading ? undefined : `${stats.pendingOrders} awaiting confirmation`}
          tone="amber"
          loading={loading}
        />
        <StatCard
          icon={UtensilsCrossed}
          label="Menu items"
          value={products.length}
          hint={loading ? undefined : `Across ${categories.length} categories`}
          tone="blue"
          loading={loading}
        />
      </div>

      <div className="dashboard-grid">
        <div className="dashboard-main">
          <section className="panel panel--chart" aria-label="Revenue chart">
            {loading ? <div className="skeleton skeleton--chart" aria-hidden="true" /> : (
              <RevenueChart data={stats.revenueByDay} />
            )}
          </section>

          <section className="panel">
            <div className="panel__header">
              <div>
                <h2>Recent orders</h2>
                <p className="panel__text">The latest activity from the dining room.</p>
              </div>
              <Link to="/admin/orders" className="text-link">
                View all <ArrowRight size={14} aria-hidden="true" />
              </Link>
            </div>

            {loading ? (
              <TableSkeleton rows={5} columns={5} />
            ) : stats.recentOrders.length === 0 ? (
              <EmptyState
                compact
                icon={ClipboardList}
                title="No orders yet"
                description="New orders will appear here as soon as clients confirm them."
              />
            ) : (
              <AdminOrdersList orders={stats.recentOrders} compact />
            )}
          </section>
        </div>

        <div className="dashboard-side">
          <section className="panel">
            <div className="panel__header">
              <h2>Orders by status</h2>
              <Link to="/admin/orders" className="text-link">
                Manage
              </Link>
            </div>
            {loading ? (
              <div className="skeleton-list" aria-hidden="true">
                {Array.from({ length: 5 }).map((_, index) => (
                  <span className="skeleton skeleton--line" key={index} />
                ))}
              </div>
            ) : (
              <StatusBreakdown counts={stats.statusCounts} total={stats.totalOrders} />
            )}
          </section>

          <section className="panel">
            <div className="panel__header">
              <div>
                <h2>Most ordered</h2>
                <p className="panel__text">Ranked by total quantity sold.</p>
              </div>
            </div>
            {loading ? (
              <div className="skeleton-list" aria-hidden="true">
                {Array.from({ length: 4 }).map((_, index) => (
                  <span className="skeleton skeleton--line" key={index} />
                ))}
              </div>
            ) : (
              <TopProducts products={stats.topProducts} />
            )}
          </section>
        </div>
      </div>
    </div>
  )
}
