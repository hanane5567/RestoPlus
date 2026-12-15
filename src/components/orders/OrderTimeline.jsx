import { Check, XCircle } from 'lucide-react'
import { ORDER_STATUS_META } from '../../utils/orderStatus'
import { formatDateTime } from '../../utils/format'

export function OrderTimeline({ history = [] }) {
  return (
    <ol className="timeline">
      {history.map((event, index) => {
        const meta = ORDER_STATUS_META[event.status] || { label: event.status, tone: 'neutral' }
        const isLast = index === history.length - 1
        const isCancelled = event.status === 'cancelled'
        return (
          <li className={`timeline__item ${isLast ? 'is-last' : ''}`} key={`${event.status}-${event.at}`}>
            <span
              className={`timeline__marker timeline__marker--${meta.tone}`}
              aria-hidden="true"
            >
              {isCancelled ? <XCircle size={13} /> : <Check size={13} strokeWidth={3} />}
            </span>
            <div className="timeline__content">
              <div className="timeline__head">
                <strong>{meta.label}</strong>
                {isLast ? <span className="timeline__current">Current</span> : null}
              </div>
              <span className="timeline__time">{formatDateTime(event.at)}</span>
              {event.note ? <p>{event.note}</p> : null}
            </div>
          </li>
        )
      })}
    </ol>
  )
}
