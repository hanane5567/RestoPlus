import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import * as authService from '../services/authService'
import { subscribe } from '../services/api'
import { useToast } from './ToastContext'
import { PageLoader } from '../components/ui/Loading'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(undefined)
  const toast = useToast()

  useEffect(() => {
    let version = 0
    const restore = async () => {
      const current = ++version
      try {
        const next = await authService.getCurrentUser()
        if (current === version) setUser(next)
      } catch (error) {
        if (current !== version) return
        toast.error(error.message)
        setUser(null)
      }
    }
    restore()
    const unsubscribe = subscribe(event => {
      if (event === 'session') return restore()
      if (event === 'expired') {
        version++
        setUser(null)
      }
    })
    return () => {
      version++
      unsubscribe()
    }
  }, [toast])

  const login = useCallback(async (credentials) => {
    const nextUser = await authService.login(credentials)
    setUser(nextUser)
    return nextUser
  }, [])

  const register = useCallback(async (data) => {
    const nextUser = await authService.register(data)
    setUser(nextUser)
    return nextUser
  }, [])

  const logout = useCallback(async () => {
    await authService.logout()
    setUser(null)
  }, [])

  const updateUser = useCallback((nextUser) => {
    setUser(nextUser)
  }, [])

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      isAdmin: user?.role === 'admin',
      isClient: user?.role === 'client',
      login,
      register,
      logout,
      updateUser,
    }),
    [user, login, register, logout, updateUser],
  )

  if (user === undefined) return <PageLoader />
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used inside AuthProvider')
  return context
}
