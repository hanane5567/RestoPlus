import { Navigate, Route, Routes } from 'react-router-dom'
import { ToastProvider } from './context/ToastContext'
import { DataProvider } from './context/DataContext'
import { AuthProvider, useAuth } from './context/AuthContext'
import { CartProvider } from './context/CartContext'
import { ScrollToTop } from './components/ScrollToTop'
import { GuestOnly, RequireRole } from './components/ProtectedRoute'
import { PublicLayout } from './components/layout/PublicLayout'
import { AdminLayout } from './components/layout/AdminLayout'
import { HomePage } from './pages/public/HomePage'
import { MenuPage } from './pages/public/MenuPage'
import { ProductDetailsPage } from './pages/public/ProductDetailsPage'
import { LoginPage } from './pages/auth/LoginPage'
import { RegisterPage } from './pages/auth/RegisterPage'
import { CartPage } from './pages/client/CartPage'
import { CheckoutPage } from './pages/client/CheckoutPage'
import { OrderSuccessPage } from './pages/client/OrderSuccessPage'
import { MyOrdersPage } from './pages/client/MyOrdersPage'
import { ClientOrderDetailsPage } from './pages/client/ClientOrderDetailsPage'
import { ProfilePage } from './pages/client/ProfilePage'
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage'
import { AdminOrdersPage } from './pages/admin/AdminOrdersPage'
import { AdminOrderDetailsPage } from './pages/admin/AdminOrderDetailsPage'
import { AdminCategoriesPage } from './pages/admin/AdminCategoriesPage'
import { AdminProductsPage } from './pages/admin/AdminProductsPage'
import { AdminProductFormPage } from './pages/admin/AdminProductFormPage'
import { NotFoundPage } from './pages/NotFoundPage'

function HomeEntry() {
  const { user } = useAuth()
  if (user?.role === 'admin') return <Navigate to="/admin" replace />
  return <HomePage />
}

function AppRoutes() {
  return (
    <Routes>
      <Route element={<GuestOnly />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
      </Route>

      <Route element={<PublicLayout />}>
        <Route index element={<HomeEntry />} />
        <Route path="/menu" element={<MenuPage />} />
        <Route path="/menu/:productId" element={<ProductDetailsPage />} />
      </Route>

      <Route element={<RequireRole roles={['client']} />}>
        <Route element={<PublicLayout />}>
          <Route path="/cart" element={<CartPage />} />
          <Route path="/checkout" element={<CheckoutPage />} />
          <Route path="/checkout/success/:orderId" element={<OrderSuccessPage />} />
          <Route path="/orders" element={<MyOrdersPage />} />
          <Route path="/orders/:orderId" element={<ClientOrderDetailsPage />} />
          <Route path="/profile" element={<ProfilePage />} />
        </Route>
      </Route>

      <Route path="/admin" element={<RequireRole roles={['admin']} />}>
        <Route element={<AdminLayout />}>
          <Route index element={<AdminDashboardPage />} />
          <Route path="orders" element={<AdminOrdersPage />} />
          <Route path="orders/:orderId" element={<AdminOrderDetailsPage />} />
          <Route path="categories" element={<AdminCategoriesPage />} />
          <Route path="products" element={<AdminProductsPage />} />
          <Route path="products/new" element={<AdminProductFormPage />} />
          <Route path="products/:productId/edit" element={<AdminProductFormPage />} />
        </Route>
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}

export default function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <DataProvider>
          <CartProvider>
            <ScrollToTop />
            <AppRoutes />
          </CartProvider>
        </DataProvider>
      </AuthProvider>
    </ToastProvider>
  )
}
