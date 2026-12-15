import { formatCurrency, pluralize } from '../../utils/format'

export function OrderTotals({ items, subtotal, total, children, note, compact = false }) {
  const count = items.reduce((sum, item) => sum + Number(item.quantity || 0), 0)
  const subtotalValue = subtotal ?? total
  return (
    <div className={`order-totals ${compact ? 'order-totals--compact' : ''}`}>
      <div className="order-totals__row">
        <span>Subtotal ({pluralize(count, 'item')})</span>
        <span>{formatCurrency(subtotalValue)}</span>
      </div>
      {note ? <p className="order-totals__note">{note}</p> : null}
      <div className="order-totals__row order-totals__row--total">
        <span>Total</span>
        <strong>{formatCurrency(total)}</strong>
      </div>
      {children ? <div className="order-totals__actions">{children}</div> : null}
    </div>
  )
}
