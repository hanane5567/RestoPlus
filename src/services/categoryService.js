import { api } from './api'

export const listCategories = () => api('/categories')
export const createCategory = data => api('/categories', 'POST', data)
export const updateCategory = (id, data) => api('/categories/' + id, 'PUT', data)
export const deleteCategory = id => api('/categories/' + id, 'DELETE')
