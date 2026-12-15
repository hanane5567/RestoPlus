import { useEffect } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'

/** Guards nested routes; also keeps each role out of the other's pages. */
export function RequireRole({ roles }) {
  const { user } = useAuth()
  const location = useLocation()
  const toast = useToast()

  const allowed = user && roles.includes(user.role)
  const denied = Boolean(user && !allowed)

  useEffect(() => {
    if (denied) {
      toast.error(
        user.role === 'admin'
          ? 'That page is for clients. Administrators cannot place orders.'
          : 'You do not have access to the administration area.',
      )
    }
  }, [denied, user, toast])

  if (!user) {
    const redirect = encodeURIComponent(location.pathname + location.search)
    return <Navigate to={`/login?redirect=${redirect}`} replace />
  }

  if (!allowed) {
    return <Navigate to={user.role === 'admin' ? '/admin' : '/'} replace />
  }

  return <Outlet />
}

/** Sends already signed-in visitors away from login/registration. */
export function GuestOnly() {
  const { user } = useAuth()
  if (user) {
    return <Navigate to={user.role === 'admin' ? '/admin' : '/'} replace />
  }
  return <Outlet />
}
