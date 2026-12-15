import { api } from './api'
import { ALLOWED_TRANSITIONS } from '../utils/orderStatus'

export const listAllOrders = () => api('/admin/orders')
export const listMyOrders = () => api('/orders/my')
export const createOrder = details => api('/orders', 'POST', details)
export const getAllowedTransitions = status => ALLOWED_TRANSITIONS[status] || []
export const updateOrderStatus = (id, status, expectedStatus) =>
  api('/admin/orders/' + id + '/status', 'PATCH', { status, expectedStatus })
