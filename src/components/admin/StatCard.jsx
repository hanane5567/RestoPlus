export function StatCard({ icon: Icon, label, value, hint, tone = 'brand', loading = false }) {
  return (
    <article className={`stat-card stat-card--${tone}`}>
      <div className="stat-card__top">
        <span className="stat-card__label">{label}</span>
        <span className="stat-card__icon" aria-hidden="true">
          <Icon size={19} />
        </span>
      </div>
      {loading ? <span className="skeleton skeleton--stat" aria-hidden="true" /> : null}
      {!loading ? <p className="stat-card__value">{value}</p> : null}
      {hint ? <p className="stat-card__hint">{hint}</p> : null}
    </article>
  )
}
