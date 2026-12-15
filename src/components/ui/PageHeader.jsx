import { ArrowLeft } from 'lucide-react'
import { Link } from 'react-router-dom'

export function PageHeader({
  eyebrow,
  title,
  poster,
  description,
  actions,
  backTo,
  backLabel = 'Back',
  className = '',
}) {
  return (
    <header className={`page-header ${poster ? 'page-header--poster' : ''} ${className}`.trim()}>
      <div className="page-header__copy">
        {backTo ? (
          <Link to={backTo} className="back-link">
            <ArrowLeft size={15} aria-hidden="true" />
            {backLabel}
          </Link>
        ) : null}
        {eyebrow ? <p className="eyebrow">{eyebrow}</p> : null}
        {poster ? (
          <h1 className="featured-title page-title--poster">
            {poster.script ? (
              <span className="featured-title__top">
                <em className="featured-title__script">{poster.script}</em>
              </span>
            ) : null}
            <span className="featured-title__bottom">{poster.main}</span>
          </h1>
        ) : (
          <h1 className="page-title">{title}</h1>
        )}
        {description ? <p className="page-description">{description}</p> : null}
      </div>
      {actions ? <div className="page-header__actions">{actions}</div> : null}
    </header>
  )
}
