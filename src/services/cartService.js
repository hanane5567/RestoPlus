import { api } from './api'

export const getCart = () => api('/cart')
export const addItem = (productId, quantity = 1) => api('/cart/items', 'POST', { productId, quantity })
export const setQuantity = (id, quantity) => api('/cart/items/' + id, 'PUT', { quantity })
export const removeItem = id => api('/cart/items/' + id, 'DELETE')
export const clearCart = () => api('/cart', 'DELETE')
