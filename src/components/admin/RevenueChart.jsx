import { formatCurrency, pluralize } from '../../utils/format'

const compactCurrency = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  notation: 'compact',
  maximumFractionDigits: 1,
})

export function RevenueChart({ data = [] }) {
  const width = 760
  const height = 260
  const padding = { top: 22, right: 18, bottom: 38, left: 62 }
  const innerWidth = width - padding.left - padding.right
  const innerHeight = height - padding.top - padding.bottom

  const maxValue = Math.max(...data.map((point) => point.revenue), 0)
  const axisMax = maxValue <= 0 ? 100 : Math.ceil(maxValue / 50) * 50
  const baseline = padding.top + innerHeight

  const points = data.map((point, index) => ({
    ...point,
    x: padding.left + (data.length > 1 ? (index / (data.length - 1)) * innerWidth : innerWidth / 2),
    y: padding.top + innerHeight - (point.revenue / axisMax) * innerHeight,
  }))

  const linePath = points
    .map((point, index) => `${index === 0 ? 'M' : 'L'} ${point.x.toFixed(2)} ${point.y.toFixed(2)}`)
    .join(' ')
  const areaPath =
    points.length > 0
      ? `${linePath} L ${points[points.length - 1].x.toFixed(2)} ${baseline} L ${points[0].x.toFixed(2)} ${baseline} Z`
      : ''

  const total = data.reduce((sum, point) => sum + point.revenue, 0)
  const orderCount = data.reduce((sum, point) => sum + point.orders, 0)
  const ticks = [0, 0.25, 0.5, 0.75, 1]

  return (
    <div className="revenue-chart">
      <div className="revenue-chart__header">
        <div>
          <p className="card-eyebrow">Last 7 days</p>
          <h2 className="card-title">Revenue</h2>
        </div>
        <div className="revenue-chart__summary">
          <strong>{formatCurrency(total)}</strong>
          <span>{pluralize(orderCount, 'order')}</span>
        </div>
      </div>

      <div className="revenue-chart__canvas">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="revenue-chart__svg"
          role="img"
          aria-label={`Revenue for the last seven days: ${data
            .map((point) => `${point.label} ${formatCurrency(point.revenue)}`)
            .join(', ')}`}
        >
          <defs>
            <linearGradient id="revenue-fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--brand-500)" stopOpacity="0.22" />
              <stop offset="100%" stopColor="var(--brand-500)" stopOpacity="0" />
            </linearGradient>
          </defs>

          {ticks.map((tick) => {
            const y = padding.top + innerHeight - tick * innerHeight
            return (
              <g key={tick}>
                <line
                  x1={padding.left}
                  x2={width - padding.right}
                  y1={y}
                  y2={y}
                  className="revenue-chart__grid"
                />
                <text x={padding.left - 12} y={y + 4} textAnchor="end" className="revenue-chart__tick">
                  {compactCurrency.format(axisMax * tick)}
                </text>
              </g>
            )
          })}

          {areaPath ? <path d={areaPath} fill="url(#revenue-fill)" /> : null}
          {linePath ? <path d={linePath} className="revenue-chart__line" /> : null}

          {points.map((point) => (
            <g key={point.date}>
              <circle cx={point.x} cy={point.y} r="4" className="revenue-chart__dot">
                <title>{`${point.label}: ${formatCurrency(point.revenue)} · ${pluralize(point.orders, 'order')}`}</title>
              </circle>
              <text
                x={point.x}
                y={height - 14}
                textAnchor="middle"
                className="revenue-chart__label"
              >
                {point.label}
              </text>
            </g>
          ))}
        </svg>
      </div>
    </div>
  )
}
