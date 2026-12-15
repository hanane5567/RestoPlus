/**
 * Shared order workflow. Used by services (enforcement) and UI (presentation),
 * so the permitted transitions can never drift between the two.
 */
export const ORDER_STATUS_META = {
  pending: {
    label: 'Pending',
    tone: 'amber',
    description: 'Waiting for the restaurant to confirm.',
    step: 0,
  },
  confirmed: {
    label: 'Confirmed',
    tone: 'blue',
    description: 'The restaurant has accepted your order.',
    step: 1,
  },
  preparing: {
    label: 'Preparing',
    tone: 'violet',
    description: 'Our kitchen is preparing your food.',
    step: 2,
  },
  ready: {
    label: 'Ready',
    tone: 'teal',
    description: 'Your order is ready to be collected or served.',
    step: 3,
  },
  completed: {
    label: 'Completed',
    tone: 'green',
    description: 'This order has been completed.',
    step: 4,
  },
  cancelled: {
    label: 'Cancelled',
    tone: 'red',
    description: 'This order was cancelled.',
    step: -1,
  },
}

export const ORDER_FLOW = ['pending', 'confirmed', 'preparing', 'ready', 'completed']

export const ALLOWED_TRANSITIONS = {
  pending: ['confirmed', 'cancelled'],
  confirmed: ['preparing', 'cancelled'],
  preparing: ['ready'],
  ready: ['completed'],
  completed: [],
  cancelled: [],
}

export const ACTIVE_STATUSES = ['pending', 'confirmed', 'preparing', 'ready']

export const STATUS_FILTERS = [
  { value: 'all', label: 'All orders' },
  { value: 'active', label: 'Active' },
  { value: 'completed', label: 'Completed' },
  { value: 'cancelled', label: 'Cancelled' },
]

export function canTransition(from, to) {
  return Boolean(ALLOWED_TRANSITIONS[from]?.includes(to))
}

export function getStatusLabel(status) {
  return ORDER_STATUS_META[status]?.label || status
}
