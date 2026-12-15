import { createContext, useContext, useMemo } from 'react'
import * as cartService from '../services/cartService'
import { useData } from './DataContext'

const CartContext = createContext(null)

export function CartProvider({ children }) {
  const { cart } = useData()
  const value = useMemo(
    () => ({
      cart,
      itemCount: cart.count,
      subtotal: cart.subtotal,
      hasUnavailable: cart.hasUnavailable,
      addItem: cartService.addItem,
      setQuantity: cartService.setQuantity,
      removeItem: cartService.removeItem,
      clear: cartService.clearCart,
    }),
    [cart],
  )

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart() {
  const context = useContext(CartContext)
  if (!context) throw new Error('useCart must be used inside CartProvider')
  return context
}
