import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react'
import { subscribe } from '../services/database'
import { listCategories } from '../services/categoryService'
import { listProducts } from '../services/productService'
import { listAllOrders } from '../services/orderService'

const DataContext = createContext(null)

const initialState = {
  products: [],
  categories: [],
  orders: [],
  loading: true,
  error: null,
}

export function DataProvider({ children }) {
  const [state, setState] = useState(initialState)

  const load = useCallback(() => {
    try {
      setState({
        products: listProducts(),
        categories: listCategories(),
        orders: listAllOrders(),
        loading: false,
        error: null,
      })
    } catch (error) {
      setState((current) => ({
        ...current,
        loading: false,
        error: error?.message || 'The restaurant data could not be loaded.',
      }))
    }
  }, [])

  useEffect(() => {
    // A short, deliberate delay lets the skeleton states show on first paint.
    const timer = setTimeout(load, 320)
    const unsubscribe = subscribe(load)
    return () => {
      clearTimeout(timer)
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
