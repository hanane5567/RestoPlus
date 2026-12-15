import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import { subscribe } from '../services/api'
import { useAuth } from './AuthContext'
import { useToast } from './ToastContext'
import { getCart } from '../services/cartService'
import { getStatistics } from '../services/statisticsService'
import { listCategories } from '../services/categoryService'
import { listProducts } from '../services/productService'
import { listAllOrders, listMyOrders } from '../services/orderService'

const DataContext = createContext(null)

const initialState = {
  products: [],
  categories: [],
  orders: [],
  cart: { items: [], count: 0, subtotal: 0, hasUnavailable: false },
  statistics: {},
  loading: true,
  error: null,
}

export function DataProvider({ children }) {
  const { user, isAdmin, isClient } = useAuth()
  const owner = user?.id
  const toast = useToast()
  const [snapshot, setState] = useState(initialState)
  const state = snapshot.owner === owner ? snapshot : initialState
  const version = useRef(0)
  const failed = useRef(false)
  const refreshing = useRef(false)

  const load = useCallback(async () => {
    const current = ++version.current
    refreshing.current = true
    try {
      const [products, categories, orders, cart, statistics] = await Promise.all([
        listProducts(),
        listCategories(),
        isAdmin ? listAllOrders() : isClient ? listMyOrders() : [],
        isClient ? getCart() : initialState.cart,
        isAdmin ? getStatistics() : initialState.statistics,
      ])
      if (current !== version.current) return
      failed.current = false
      setState({ owner, products, categories, orders, cart, statistics, loading: false, error: null })
    } catch (error) {
      if (current !== version.current) return
      if (!failed.current) toast.error(error.message)
      failed.current = true
      setState(previous => {
        const data = previous.owner === owner ? previous : initialState
        return { ...data, owner, error: error.message }
      })
    } finally {
      if (current === version.current) refreshing.current = false
    }
  }, [owner, isAdmin, isClient, toast])

  useEffect(() => {
    load()
    const unsubscribe = subscribe(event => event === 'data' && load())
    const refreshVisible = () => {
      if (!document.hidden && !refreshing.current) load()
    }
    const timer = setInterval(refreshVisible, 5000)
    document.addEventListener('visibilitychange', refreshVisible)
    return () => {
      version.current++
      clearInterval(timer)
      document.removeEventListener('visibilitychange', refreshVisible)
      unsubscribe()
    }
  }, [load])

  const categoryCounts = useMemo(() => {
    return state.products.reduce((counts, product) => {
      counts[product.categoryId] = (counts[product.categoryId] || 0) + 1
      return counts
    }, {})
  }, [state.products])

  const value = useMemo(
    () => ({
      ...state,
      categoryCounts,
      refresh: load,
    }),
    [state, categoryCounts, load],
  )

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>
}

export function useData() {
  const context = useContext(DataContext)
  if (!context) throw new Error('useData must be used inside DataProvider')
  return context
}
