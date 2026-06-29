import { useState, useEffect } from 'react'
import { Outlet, useNavigate, useLocation } from 'react-router-dom'
import HeaderAuth from '../components/HeaderAuth.jsx'
import Footer from '../components/Footer.jsx'
import DeliveryModal from '../components/DeliveryModal.jsx'

// Logged-in merchant shell: header + routed page (Outlet) + footer.
export default function MerchantLayout({ onLogout }) {
  const [deliveryOpen, setDeliveryOpen] = useState(false)
  const navigate = useNavigate()
  const { pathname } = useLocation()

  // Jump to top on every route change — otherwise a new page opens mid-scroll (document feel).
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' })
  }, [pathname])

  const active = pathname.startsWith('/products')
    ? 'products'
    : pathname.startsWith('/cart')
      ? 'cart'
      : pathname.startsWith('/orders')
        ? 'orders'
        : 'home'

  const onNavigate = (key) => {
    if (key === 'products') navigate('/products')
    else if (key === 'cart') navigate('/cart')
    else if (key === 'orders') navigate('/orders')
    else navigate('/')
  }

  return (
    <div dir="rtl" className="min-h-screen bg-white text-gray-900">
      <HeaderAuth onLogout={onLogout} onLocationClick={() => setDeliveryOpen(true)} active={active} onNavigate={onNavigate} />
      <main key={pathname} className="page-enter">
        <Outlet />
      </main>
      <Footer />
      <DeliveryModal open={deliveryOpen} onClose={() => setDeliveryOpen(false)} />
    </div>
  )
}
