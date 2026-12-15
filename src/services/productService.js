import { api } from './api'

export const listProducts = () => api('/products')
export const createProduct = data => api('/products', 'POST', data)
export const updateProduct = (id, data) => api('/products/' + id, 'PUT', data)
export const deleteProduct = id => api('/products/' + id, 'DELETE')
export const setProductAvailability = (id, available) => api('/products/' + id, 'PATCH', { available })
