import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import {
  ChevronDown,
  ClipboardList,
  LayoutDashboard,
  LogOut,
  Menu as MenuIcon,
  ShoppingBag,
  Store,
  UserRound,
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useCart } from '../../context/CartContext'
import { useToast } from '../../context/ToastContext'
import { pluralize } from '../../utils/format'
import { Avatar } from '../ui/Avatar'
import { Drawer } from '../ui/Drawer'
import { Footer } from './Footer'
import { Logo } from './Logo'

const navLinkClass = ({ isActive }) => `site-nav__link ${isActive ? 'is-active' : ''}`

export function PublicLayout() {
  const { user, logout } = useAuth()
  const { itemCount } = useCart()
  const toast = useToast()
  const navigate = useNavigate()
  const location = useLocation()
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [userMenuOpen, setUserMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const menuRef = useRef(null)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    setDrawerOpen(false)
    setUserMenuOpen(false)
  }, [location.pathname, location.search])

  useEffect(() => {
    if (!userMenuOpen) return undefined
    const onClick = (event) => {
      if (!menuRef.current?.contains(event.target)) setUserMenuOpen(false)
    }
    const onKey = (event) => {
      if (event.key === 'Escape') setUserMenuOpen(false)
    }
    document.addEventListener('mousedown', onClick)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onClick)
      document.removeEventListener('keydown', onKey)
    }
  }, [userMenuOpen])

  const handleLogout = async () => {
    setUserMenuOpen(false)
    try {
      await logout()
      toast.success('You have been signed out. See you soon!')
      navigate('/login')
    } catch {
      toast.error('We could not sign you out. Please try again.')
    }
  }

  const home = user?.role === 'admin' ? '/admin' : '/'

  return (
    <div className="site-shell">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <div className="site-frame">
        <header className={`site-header ${scrolled ? 'is-scrolled' : ''}`}>
          <div className="container site-header__inner">
            <Logo to={home} />

            <nav className="site-nav" aria-label="Main navigation">
              <NavLink to="/" end className={navLinkClass}>
                Home
              </NavLink>
              <NavLink to="/menu" className={navLinkClass}>
                Menu
              </NavLink>
              {user?.role === 'client' ? (
                <NavLink to="/orders" className={navLinkClass}>
                  My orders
                </NavLink>
              ) : null}
              {user?.role === 'admin' ? (
                <NavLink to="/admin" className={navLinkClass}>
                  Dashboard
                </NavLink>
              ) : null}
            </nav>

            <div className="site-header__actions">
              {user?.role === 'client' ? (
                <Link
                  to="/cart"
                  className="cart-button"
                  aria-label={`Shopping cart, ${pluralize(itemCount, 'item')}`}
                >
                  <ShoppingBag size={19} aria-hidden="true" />
                  <span className="cart-button__count">{itemCount > 0 ? itemCount : null}</span>
                </Link>
              ) : null}

              {!user ? (
                <Link to="/login" className="btn btn--primary btn--sm site-header__signin">
                  <UserRound size={15} aria-hidden="true" />
                  <span>Sign in</span>
                </Link>
              ) : (
                <div className="user-menu" ref={menuRef}>
                  <button
                    type="button"
                    className="user-menu__trigger"
                    onClick={() => setUserMenuOpen((open) => !open)}
                    aria-expanded={userMenuOpen}
                    aria-haspopup="menu"
                  >
                    <Avatar name={user.name} size="sm" tone={user.role === 'admin' ? 'dark' : 'brand'} />
                    <span className="user-menu__name">{user.name.split(' ')[0]}</span>
                    <ChevronDown size={15} className="user-menu__chevron" aria-hidden="true" />
                  </button>
                  {userMenuOpen ? (
                    <div className="user-menu__dropdown" role="menu">
                      <div className="user-menu__identity">
                        <strong>{user.name}</strong>
                        <span>{user.email}</span>
                        <span className="user-menu__role">
                          {user.role === 'admin' ? 'Administrator' : 'Client account'}
                        </span>
                      </div>
                      {user.role === 'client' ? (
                        <>
                          <Link to="/profile" role="menuitem" className="user-menu__item">
                            <UserRound size={16} aria-hidden="true" /> My profile
                          </Link>
                          <Link to="/orders" role="menuitem" className="user-menu__item">
                            <ClipboardList size={16} aria-hidden="true" /> My orders
                          </Link>
                        </>
                      ) : (
                        <>
                          <Link to="/admin" role="menuitem" className="user-menu__item">
                            <LayoutDashboard size={16} aria-hidden="true" /> Admin dashboard
                          </Link>
                          <Link to="/menu" role="menuitem" className="user-menu__item">
                            <Store size={16} aria-hidden="true" /> View storefront
                          </Link>
                        </>
                      )}
                      <button
                        type="button"
                        role="menuitem"
                        className="user-menu__item user-menu__item--danger"
                        onClick={handleLogout}
                      >
                        <LogOut size={16} aria-hidden="true" /> Sign out
                      </button>
                    </div>
                  ) : null}
                </div>
              )}

              <button
                type="button"
                className="mobile-menu-btn"
                onClick={() => setDrawerOpen(true)}
                aria-label="Open navigation menu"
                aria-expanded={drawerOpen}
              >
                <MenuIcon size={21} />
              </button>
            </div>
          </div>
        </header>

        <main id="main-content" className="site-main">
          <Outlet />
        </main>

        <Footer />
      </div>

      <Drawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title="RestoPlus menu"
        footer={
          user ? (
            <div className="drawer-account">
              <Avatar name={user.name} size="sm" tone={user.role === 'admin' ? 'dark' : 'brand'} />
              <div>
                <strong>{user.name}</strong>
                <span>{user.email}</span>
              </div>
            </div>
          ) : null
        }
      >
        <nav className="drawer-nav" aria-label="Mobile navigation">
          <NavLink to="/" end className={navLinkClass}>
            Home
          </NavLink>
          <NavLink to="/menu" className={navLinkClass}>
            Menu
          </NavLink>
          {user?.role === 'client' ? (
            <>
              <NavLink to="/orders" className={navLinkClass}>
                My orders
              </NavLink>
              <NavLink to="/cart" className={navLinkClass}>
                Cart {itemCount > 0 ? `(${itemCount})` : ''}
              </NavLink>
              <NavLink to="/profile" className={navLinkClass}>
                Profile
              </NavLink>
            </>
          ) : null}
          {user?.role === 'admin' ? (
            <NavLink to="/admin" className={navLinkClass}>
              Admin dashboard
            </NavLink>
          ) : null}
        </nav>

        <div className="drawer-auth">
          {!user ? (
            <>
              <Link to="/login" className="btn btn--secondary btn--md btn--block">
                Sign in
              </Link>
              <Link to="/register" className="btn btn--primary btn--md btn--block">
                Create account
              </Link>
            </>
          ) : (
            <button type="button" className="btn btn--secondary btn--md btn--block" onClick={handleLogout}>
              <LogOut size={16} />
              <span>Sign out</span>
            </button>
          )}
        </div>
      </Drawer>
    </div>
  )
}
