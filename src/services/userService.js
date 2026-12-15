import { api } from './api'

export const updateProfile = data => api('/auth/me', 'PATCH', data)
