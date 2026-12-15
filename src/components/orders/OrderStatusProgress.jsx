import { Check, XCircle } from 'lucide-react'
import { ORDER_FLOW, ORDER_STATUS_META } from '../../utils/orderStatus'

export function OrderStatusProgress({ status, compact = false }) {
  if (status === 'cancelled') {
    return (
      <div className={`progress-cancelled ${compact ? 'progress-cancelled--compact' : ''}`}>
        <XCircle size={compact ? 15 : 17} aria-hidden="true" />
        <span>This order was cancelled by the restaurant.</span>
      </div>
    )
  }

  const currentStep = ORDER_STATUS_META[status]?.step ?? 0

  return (
    <ol
      className={`order-progress ${compact ? 'order-progress--compact' : ''}`}
      aria-label="Order progress"
    >
      {ORDER_FLOW.map((step, index) => {
        const meta = ORDER_STATUS_META[step]
        const state =
          index < currentStep ? 'is-complete' : index === currentStep ? 'is-current' : 'is-upcoming'
        return (
          <li
            key={step}
            className={`order-progress__step ${state}`}
            aria-current={index === currentStep ? 'step' : undefined}
          >
            <span className="order-progress__marker" aria-hidden="true">
              {index < currentStep ? <Check size={13} strokeWidth={3} /> : <span />}
            </span>
            <span className="order-progress__label">{meta.label}</span>
          </li>
        )
      })}
    </ol>
  )
}
