import { useState } from 'react'
import { useCart } from '../lib/cart.jsx'
import { useOrders } from '../lib/orders.jsx'
import HeaderAuth from '../components/HeaderAuth.jsx'
import Hero from '../components/Hero.jsx'
import BrandStrip from '../components/BrandStrip.jsx'
import CategoryGrid from '../components/CategoryGrid.jsx'
import SuppliersStrip from '../components/SuppliersStrip.jsx'
import ServiceCards from '../components/ServiceCards.jsx'
import Footer from '../components/Footer.jsx'
import DeliveryModal from '../components/DeliveryModal.jsx'
import ProductsPage from './ProductsPage.jsx'
import CartPage from './CartPage.jsx'
import CheckoutPage from './CheckoutPage.jsx'
import OrdersPage from './OrdersPage.jsx'

// Post-login merchant area (Figma 2180:54) with simple in-page navigation.
export default function HomeAuth({ onLogout }) {
  const [deliveryOpen, setDeliveryOpen] = useState(false)
  const [page, setPage] = useState('home')
  const { items, subtotal, clear } = useCart()
  const { placeOrder } = useOrders()

  const navigate = (key) => {
    if (key === 'products') setPage('products')
    else if (key === 'cart') setPage('cart')
    else if (key === 'orders') setPage('orders')
    else if (key === 'settings' || key === 'favorites') {
      // these pages come later
      setPage('home')
    }
  }

  const finishOrder = (info) => {
    placeOrder({
      items,
      total: Math.round(subtotal * 1.15),
      eta: '10 يونيو',
      ...info,
    })
    clear()
    setPage('orders')
  }

  return (
    <div dir="rtl" className="min-h-screen bg-white text-gray-900">
      <HeaderAuth
        onLogout={onLogout}
        onLocationClick={() => setDeliveryOpen(true)}
        active={page}
        onNavigate={navigate}
      />

      <main>
        {page === 'products' ? (
          <ProductsPage />
        ) : page === 'cart' ? (
          <CartPage onHome={() => setPage('home')} onShop={() => setPage('products')} onCheckout={() => setPage('checkout')} />
        ) : page === 'checkout' ? (
          <CheckoutPage onCart={() => setPage('cart')} onPlaceOrder={finishOrder} />
        ) : page === 'orders' ? (
          <OrdersPage onShop={() => setPage('products')} />
        ) : (
          <>
            <Hero />
            <BrandStrip />
            <CategoryGrid />
            <SuppliersStrip />
            <ServiceCards />
          </>
        )}
      </main>

      <Footer />
      <DeliveryModal open={deliveryOpen} onClose={() => setDeliveryOpen(false)} />
    </div>
  )
}
