import { ORDER_STATUS_META } from '../../utils/orderStatus'

export function StatusBadge({ status, size = 'md', withDot = true }) {
  const meta = ORDER_STATUS_META[status] || {
    label: status || 'Unknown',
    tone: 'neutral',
  }
  return (
    <span className={`status-badge status-badge--${meta.tone} status-badge--${size}`}>
      {withDot ? <span className="status-badge__dot" aria-hidden="true" /> : null}
      {meta.label}
    </span>
  )
}
