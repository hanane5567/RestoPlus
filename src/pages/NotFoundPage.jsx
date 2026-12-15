import { Link } from 'react-router-dom'
import { ArrowLeft, UtensilsCrossed } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { usePageTitle } from '../hooks/usePageTitle'
import { Button } from '../components/ui/Button'
import { Logo } from '../components/layout/Logo'

export function NotFoundPage() {
  usePageTitle('Page not found')
  const { user } = useAuth()
  const home = user?.role === 'admin' ? '/admin' : '/'

  return (
    <div className="not-found-page">
      <div className="not-found">
        <div className="not-found__top">
          <Logo to={home} />
        </div>
        <div className="not-found__content">
          <span className="not-found__code" aria-hidden="true">
            4<span>0</span>4
          </span>
          <span className="not-found__icon" aria-hidden="true">
            <UtensilsCrossed size={26} />
          </span>
          <h1>This table isn&apos;t set</h1>
          <p>
            The page you&apos;re looking for has been moved, removed, or never
            existed. Let&apos;s get you back to something delicious.
          </p>
          <div className="not-found__actions">
            <Button as={Link} to={home} variant="primary" icon={ArrowLeft}>
              Back to {user?.role === 'admin' ? 'dashboard' : 'home'}
            </Button>
            <Button as={Link} to="/menu" variant="secondary">
              Browse the menu
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
