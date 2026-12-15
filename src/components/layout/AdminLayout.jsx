import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import {
  ArrowUpRight,
  ClipboardList,
  LayoutDashboard,
  LogOut,
  Menu as MenuIcon,
  Store,
  Tags,
  UtensilsCrossed,
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useData } from '../../context/DataContext'
import { useToast } from '../../context/ToastContext'
import { formatDate } from '../../utils/format'
import { Avatar } from '../ui/Avatar'
import { Drawer } from '../ui/Drawer'
import { Logo } from './Logo'

const navClass = ({ isActive }) => `admin-nav__link ${isActive ? 'is-active' : ''}`

function SidebarNav({ pendingCount, onNavigate, onLogout, loggingOut, user }) {
  return (
    <div className="admin-sidebar__inner">
      <NavLink to="/admin" end className={navClass} onClick={onNavigate}>
        <LayoutDashboard size={18} aria-hidden="true" />
        <span>Overview</span>
      </NavLink>
      <NavLink to="/admin/orders" className={navClass} onClick={onNavigate}>
        <ClipboardList size={18} aria-hidden="true" />
        <span>Orders</span>
        {pendingCount > 0 ? (
          <span className="admin-nav__badge" aria-label={`${pendingCount} pending orders`}>
            {pendingCount}
          </span>
        ) : null}
      </NavLink>

      <p className="admin-nav__section">Catalogue</p>
      <NavLink to="/admin/categories" className={navClass} onClick={onNavigate}>
        <Tags size={18} aria-hidden="true" />
        <span>Categories</span>
      </NavLink>
      <NavLink to="/admin/products" className={navClass} onClick={onNavigate}>
        <UtensilsCrossed size={18} aria-hidden="true" />
        <span>Products</span>
      </NavLink>

      <p className="admin-nav__section">Storefront</p>
      <Link to="/menu" className="admin-nav__link" onClick={onNavigate}>
        <Store size={18} aria-hidden="true" />
        <span>View menu</span>
        <ArrowUpRight size={14} className="admin-nav__external" aria-hidden="true" />
      </Link>

      <div className="admin-sidebar__footer">
        <div className="admin-user">
          <Avatar name={user.name} size="sm" tone="dark" />
          <div className="admin-user__copy">
            <strong>{user.name}</strong>
            <span>Administrator</span>
          </div>
          <button
            type="button"
            className="admin-user__logout"
            onClick={onLogout}
            aria-label="Sign out"
            title="Sign out"
            disabled={loggingOut}
          >
            <LogOut size={16} aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  )
}

export function AdminLayout() {
  const { user, logout } = useAuth()
  const { orders } = useData()
  const toast = useToast()
  const navigate = useNavigate()
  const location = useLocation()
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [loggingOut, setLoggingOut] = useState(false)

  const pendingCount = orders.filter((order) => order.status === 'pending').length

  useEffect(() => {
    setDrawerOpen(false)
  }, [location.pathname])

  const handleLogout = async () => {
    setLoggingOut(true)
    try {
      await logout()
      toast.success('Signed out of the admin workspace.')
      navigate('/login')
    } catch {
      toast.error('We could not sign you out. Please try again.')
    } finally {
      setLoggingOut(false)
    }
  }

  return (
    <div className="admin-shell">
      <a href="#admin-content" className="skip-link">
        Skip to main content
      </a>

      <aside className="admin-sidebar" aria-label="Administration navigation">
        <div className="admin-sidebar__brand">
          <Logo to="/admin" tone="light" />
          <span className="admin-sidebar__label">Admin</span>
        </div>
        <SidebarNav
          user={user}
          pendingCount={pendingCount}
          onLogout={handleLogout}
          loggingOut={loggingOut}
        />
      </aside>

      <div className="admin-workspace">
        <header className="admin-topbar">
          <div className="admin-topbar__left">
            <button
              type="button"
              className="admin-menu-btn"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open admin navigation"
            >
              <MenuIcon size={21} />
            </button>
            <div>
              <p className="admin-topbar__eyebrow">Restaurant workspace</p>
              <p className="admin-topbar__title">Manage RestoPlus</p>
            </div>
          </div>
          <div className="admin-topbar__right">
            <Link to="/menu" className="admin-topbar__storefront">
              <Store size={15} aria-hidden="true" />
              <span>View storefront</span>
            </Link>
            <span className="admin-topbar__date">
              {formatDate(new Date(), { weekday: 'short', month: 'short', day: 'numeric' })}
            </span>
            <Avatar name={user.name} size="sm" tone="dark" />
          </div>
        </header>

        <main id="admin-content" className="admin-main">
          <div className="admin-content">
            <Outlet />
          </div>
        </main>
      </div>

      <Drawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title="Admin navigation"
        side="left"
        footer={
          <div className="drawer-account">
            <Avatar name={user.name} size="sm" tone="dark" />
            <div>
              <strong>{user.name}</strong>
              <span>Administrator</span>
            </div>
          </div>
        }
      >
        <SidebarNav
          user={user}
          pendingCount={pendingCount}
          onNavigate={() => setDrawerOpen(false)}
          onLogout={handleLogout}
          loggingOut={loggingOut}
        />
      </Drawer>
    </div>
  )
}
