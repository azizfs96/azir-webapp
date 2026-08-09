import { useState } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { QueryClientProvider } from '@tanstack/react-query'
import { getToken, clearToken } from './lib/api.js'
import { queryClient } from './lib/queries.js'
import ErrorBoundary from './components/ErrorBoundary.jsx'
import { CartProvider } from './lib/cart.jsx'
import { OrdersProvider } from './lib/orders.jsx'
import Home from './pages/Home.jsx'
import MerchantLayout from './pages/MerchantLayout.jsx'
import MerchantHome from './pages/MerchantHome.jsx'
import ProductsPage from './pages/ProductsPage.jsx'
import ProductDetailsPage from './pages/ProductDetailsPage.jsx'
import BrandPage from './pages/BrandPage.jsx'
import SupplierPage from './pages/SupplierPage.jsx'
import CartPage from './pages/CartPage.jsx'
import CheckoutPage from './pages/CheckoutPage.jsx'
import OrdersPage from './pages/OrdersPage.jsx'
import AccountPage from './pages/AccountPage.jsx'
import CompanyPage from './pages/CompanyPage.jsx'

export default function App() {
  const [authed, setAuthed] = useState(() => !!getToken())

  const logout = () => {
    clearToken()
    setAuthed(false)
  }

  return (
    <QueryClientProvider client={queryClient}>
    <BrowserRouter>
      <ErrorBoundary>
      <CartProvider>
        <OrdersProvider>
          {authed ? (
            <Routes>
              <Route element={<MerchantLayout onLogout={logout} />}>
                <Route path="/" element={<MerchantHome />} />
                <Route path="/products" element={<ProductsPage />} />
                <Route path="/products/:id" element={<ProductDetailsPage />} />
                <Route path="/brands/:id" element={<BrandPage />} />
                <Route path="/suppliers/:id" element={<SupplierPage />} />
                <Route path="/cart" element={<CartPage />} />
                <Route path="/checkout" element={<CheckoutPage />} />
                <Route path="/orders" element={<OrdersPage />} />
                <Route path="/account" element={<AccountPage />} />
                <Route path="/account/company" element={<CompanyPage />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Route>
            </Routes>
          ) : (
            <Routes>
              <Route path="*" element={<Home onLoggedIn={() => setAuthed(true)} />} />
            </Routes>
          )}
        </OrdersProvider>
      </CartProvider>
      </ErrorBoundary>
    </BrowserRouter>
    </QueryClientProvider>
  )
}
