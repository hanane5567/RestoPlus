import { Loader2, UtensilsCrossed } from 'lucide-react'

export function Spinner({ size = 18, className = '' }) {
  return <Loader2 size={size} className={`spin ${className}`.trim()} aria-hidden="true" />
}

export function PageLoader({ label = 'Setting the table…' }) {
  return (
    <div className="page-loader" role="status" aria-live="polite">
      <span className="page-loader__mark" aria-hidden="true">
        <UtensilsCrossed size={22} />
      </span>
      <Spinner size={20} />
      <span>{label}</span>
    </div>
  )
}

export function Skeleton({ className = '', style }) {
  return <span className={`skeleton ${className}`.trim()} style={style} aria-hidden="true" />
}

export function ProductCardSkeleton() {
  return (
    <div className="product-card product-card--skeleton" aria-hidden="true">
      <Skeleton className="skeleton--media" />
      <div className="product-card__body">
        <Skeleton className="skeleton--line skeleton--short" />
        <Skeleton className="skeleton--line" />
        <Skeleton className="skeleton--line skeleton--medium" />
        <div className="product-card__footer">
          <Skeleton className="skeleton--price" />
          <Skeleton className="skeleton--circle" />
        </div>
      </div>
    </div>
  )
}

export function TableSkeleton({ rows = 5, columns = 4 }) {
  return (
    <div className="table-skeleton" role="status" aria-label="Loading data">
      {Array.from({ length: rows }).map((_, rowIndex) => (
        <div className="table-skeleton__row" key={rowIndex}>
          {Array.from({ length: columns }).map((__, columnIndex) => (
            <Skeleton
              key={columnIndex}
              className={`skeleton--line ${columnIndex === 0 ? 'skeleton--medium' : ''}`}
            />
          ))}
        </div>
      ))}
    </div>
  )
}
