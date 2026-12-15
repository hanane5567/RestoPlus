import { UtensilsCrossed } from 'lucide-react'
import { Link } from 'react-router-dom'

export function Logo({ to = '/', tone = 'dark', compact = false }) {
  return (
    <Link to={to} className={`logo logo--${tone}`} aria-label="RestoPlus — home">
      <span className="logo__mark" aria-hidden="true">
        <UtensilsCrossed size={18} strokeWidth={2} />
      </span>
      {!compact ? (
        <span className="logo__word">
          Resto<span>Plus</span>
        </span>
      ) : null}
    </Link>
  )
}
