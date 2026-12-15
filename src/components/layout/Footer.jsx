import { Mail, MapPin, Phone } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { Logo } from './Logo'

export function Footer() {
  const { user } = useAuth()

  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div className="footer-brand">
          <Logo tone="light" />
          <p>
            Seasonal cooking, honest ingredients and a table that always feels
            like home. Order online or drop by the kitchen.
          </p>
          <div className="footer-social" aria-label="Restaurant contact details">
            <span>
              <MapPin size={15} aria-hidden="true" /> 128 Market Street, San Francisco
            </span>
            <span>
              <Phone size={15} aria-hidden="true" /> (415) 555-0114
            </span>
            <span>
              <Mail size={15} aria-hidden="true" /> hello@restoplus.com
            </span>
          </div>
        </div>

        <div className="footer-column">
          <h2 className="footer-heading">Explore</h2>
          <Link to="/">Home</Link>
          <Link to="/menu">Our menu</Link>
          {user?.role === 'client' ? <Link to="/orders">My orders</Link> : null}
          {user?.role === 'admin' ? <Link to="/admin">Admin dashboard</Link> : null}
          {!user ? <Link to="/register">Create an account</Link> : null}
        </div>

        <div className="footer-column">
          <h2 className="footer-heading">Opening hours</h2>
          <div className="footer-hours">
            <span>Monday – Thursday</span>
            <strong>11:30 — 22:00</strong>
          </div>
          <div className="footer-hours">
            <span>Friday – Saturday</span>
            <strong>11:30 — 23:30</strong>
          </div>
          <div className="footer-hours">
            <span>Sunday</span>
            <strong>12:00 — 21:00</strong>
          </div>
        </div>
      </div>

      <div className="container footer-bottom">
        <p>© {new Date().getFullYear()} RestoPlus. Crafted for good food.</p>
        <p className="footer-note">This is a frontend demo — every order is simulated locally.</p>
      </div>
    </footer>
  )
}
