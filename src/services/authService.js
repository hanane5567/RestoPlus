import { api } from './api'

export async function getCurrentUser() {
  try {
    return await api('/auth/me')
  } catch (error) {
    if (error.code === 'SESSION_REQUIRED') return null
    throw error
  }
}

export const login = credentials => api('/auth/login', 'POST', credentials)
export const register = data => api('/auth/register', 'POST', data)
export const logout = () => api('/auth/logout', 'POST')
