import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import * as authService from '../services/authService'
import { subscribe } from '../services/database'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => authService.getCurrentUser())

  useEffect(
    () =>
      subscribe(() => {
        setUser(authService.getCurrentUser())
      }),
    [],
  )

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

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used inside AuthProvider')
  return context
}
