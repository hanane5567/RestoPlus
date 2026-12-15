import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { ClipboardList, Search } from 'lucide-react'
import { useData } from '../../context/DataContext'
import { usePageTitle } from '../../hooks/usePageTitle'
import { ORDER_STATUS_META } from '../../utils/orderStatus'
import { pluralize } from '../../utils/format'
import { Button } from '../../components/ui/Button'
import { EmptyState } from '../../components/ui/EmptyState'
import { PageHeader } from '../../components/ui/PageHeader'
import { TableSkeleton } from '../../components/ui/Loading'
import { AdminOrdersList } from '../../components/orders/AdminOrdersList'

const FILTERS = [
  { value: 'all', label: 'All' },
  { value: 'pending', label: 'Pending' },
  { value: 'confirmed', label: 'Confirmed' },
  { value: 'preparing', label: 'Preparing' },
  { value: 'ready', label: 'Ready' },
  { value: 'completed', label: 'Completed' },
  { value: 'cancelled', label: 'Cancelled' },
]

export function AdminOrdersPage() {
  usePageTitle('Orders')
  const { orders, loading } = useData()
  const [searchParams, setSearchParams] = useSearchParams()
  const [search, setSearch] = useState('')

  const rawStatus = searchParams.get('status')
  const status = FILTERS.some((item) => item.value === rawStatus) ? rawStatus : 'all'

  const counts = useMemo(() => {
    const next = { all: orders.length }
    Object.keys(ORDER_STATUS_META).forEach((key) => {
      next[key] = orders.filter((order) => order.status === key).length
    })
    return next
  }, [orders])

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase()
    return orders.filter((order) => {
      if (status !== 'all' && order.status !== status) return false
      if (!term) return true
      return (
        order.reference.toLowerCase().includes(term) ||
        order.customerName.toLowerCase().includes(term) ||
        order.customerEmail.toLowerCase().includes(term)
      )
    })
  }, [orders, status, search])

  const setStatus = (value) => {
    const next = new URLSearchParams(searchParams)
    if (value === 'all') next.delete('status')
    else next.set('status', value)
    setSearchParams(next, { replace: true })
  }

  return (
    <div className="admin-page">
      <PageHeader
        poster={{ script: 'received', main: 'orders' }}
        description="Every order placed by clients appears here immediately. Open an order to review it and move it through the kitchen workflow."
      />

      <div className="filter-tabs filter-tabs--admin" role="tablist" aria-label="Filter orders by status">
        {FILTERS.map((item) => (
          <button
            key={item.value}
            type="button"
            role="tab"
            aria-selected={status === item.value}
            className={`filter-tab ${status === item.value ? 'is-active' : ''}`}
            onClick={() => setStatus(item.value)}
          >
            {item.label}
            <span className="filter-tab__count">{counts[item.value] || 0}</span>
          </button>
        ))}
      </div>

      <div className="admin-toolbar">
        <div className="admin-search">
          <Search size={16} className="admin-search__icon" aria-hidden="true" />
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search reference, client or email…"
            aria-label="Search orders"
          />
        </div>
        <div className="admin-toolbar__meta">
          <span>
            {pluralize(filtered.length, 'order')}
            {status !== 'all' ? ` · ${ORDER_STATUS_META[status].label}` : ''}
          </span>
          {search ? (
            <Button variant="ghost" size="sm" onClick={() => setSearch('')}>
              Clear search
            </Button>
          ) : null}
        </div>
      </div>

      {loading ? (
        <div className="panel">
          <TableSkeleton rows={6} columns={6} />
        </div>
      ) : orders.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title="No orders yet"
          description="Orders placed by clients will land here in real time. Nothing is hardcoded — this list is the live order book."
        />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title="No matching orders"
          description="No orders match this filter and search. Try another status tab or clear your search."
          action={
            <Button
              variant="secondary"
              onClick={() => {
                setSearch('')
                setStatus('all')
              }}
            >
              Reset filters
            </Button>
          }
        />
      ) : (
        <div className="panel panel--table">
          <AdminOrdersList orders={filtered} />
        </div>
      )}
    </div>
  )
}
