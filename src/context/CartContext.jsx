import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react'
import * as cartService from '../services/cartService'
import { subscribe } from '../services/database'
import { useAuth } from './AuthContext'

const CartContext = createContext(null)

const EMPTY_CART = { items: [], count: 0, subtotal: 0, hasUnavailable: false }

export function CartProvider({ children }) {
  const { user } = useAuth()
  const userId = user?.id || null
  const [cart, setCart] = useState(() => (userId ? cartService.getCart(userId) : EMPTY_CART))

  useEffect(() => {
    if (!userId) {
      setCart(EMPTY_CART)
      return undefined
    }
    setCart(cartService.getCart(userId))
    return subscribe(() => {
      setCart(cartService.getCart(userId))
    })
  }, [userId])

  const addItem = useCallback(
    async (productId, quantity = 1) => {
      if (!userId) throw new Error('Please sign in to start your order.')
      const next = await cartService.addItem(userId, productId, quantity)
      setCart(next)
      return next
    },
    [userId],
  )

  const setQuantity = useCallback(
    async (productId, quantity) => {
      const next = await cartService.setQuantity(userId, productId, quantity)
      setCart(next)
      return next
    },
    [userId],
  )

  const removeItem = useCallback(
    async (productId) => {
      const next = await cartService.removeItem(userId, productId)
      setCart(next)
      return next
    },
    [userId],
  )

  const clear = useCallback(async () => {
    if (!userId) return EMPTY_CART
    const next = await cartService.clearCart(userId)
    setCart(next)
    return next
  }, [userId])

  const value = useMemo(
    () => ({
      cart,
      itemCount: cart.count,
      subtotal: cart.subtotal,
      hasUnavailable: cart.hasUnavailable,
      addItem,
      setQuantity,
      removeItem,
      clear,
    }),
    [cart, addItem, setQuantity, removeItem, clear],
  )

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart() {
  const context = useContext(CartContext)
  if (!context) throw new Error('useCart must be used inside CartProvider')
  return context
}
