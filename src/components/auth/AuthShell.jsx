import { Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { Logo } from '../layout/Logo'
import connexionBg from '../../../images/connexion background.png'

export function AuthShell({ children, poster, title }) {
  return (
    <div className="auth-page">
      <div
        className="auth-shell"
        style={{ backgroundImage: `url("${connexionBg}")` }}
      >
        <div className="auth-card">
          <div className="auth-card__top">
            <Logo />
            <Link to="/menu" className="auth-card__back">
              <ArrowLeft size={14} aria-hidden="true" />
              <span>Menu</span>
            </Link>
          </div>

          <div className="auth-card__body">
            <div className="auth-intro">
              <h1 className="featured-title auth-title--poster">
                {poster?.script ? (
                  <span className="featured-title__top">
                    <em className="featured-title__script">{poster.script}</em>
                  </span>
                ) : null}
                <span className="featured-title__bottom">{poster?.main || title}</span>
              </h1>
            </div>
            {children}
          </div>
        </div>
      </div>
    </div>
  )
}
