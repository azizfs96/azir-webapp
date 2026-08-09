import { useState, useEffect } from 'react'
import { Outlet, useNavigate, useLocation } from 'react-router-dom'
import { useAddresses, useProfile } from '../lib/queries.js'
import HeaderAuth from '../components/HeaderAuth.jsx'
import Footer from '../components/Footer.jsx'
import DeliveryModal from '../components/DeliveryModal.jsx'

// Logged-in merchant shell: header + routed page (Outlet) + footer.
export default function MerchantLayout({ onLogout }) {
  const [deliveryOpen, setDeliveryOpen] = useState(false)
  const navigate = useNavigate()
  const { pathname } = useLocation()

  // shared addresses cache — adding a location anywhere (top bar modal / account settings)
  // updates the header pill automatically via the ['addresses'] query key
  const { data: addresses = [] } = useAddresses()
  const currentAddress = addresses.find((a) => a.is_default) || addresses[0]

  // completion banner: only when the profile has LOADED and is incomplete (no flash for
  // complete accounts), and not on the settings pages themselves
  const { data: profile } = useProfile()
  const showCompletionBanner = profile?.needs_profile_details && !pathname.startsWith('/account')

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
        : pathname.startsWith('/account')
          ? 'settings'
          : 'home'

  const onNavigate = (key) => {
    if (key === 'products') navigate('/products')
    else if (key === 'cart') navigate('/cart')
    else if (key === 'orders') navigate('/orders')
    else if (key === 'settings') navigate('/account')
    else navigate('/')
  }

  return (
    <div dir="rtl" className="min-h-screen bg-white text-gray-900">
      <HeaderAuth
        onLogout={onLogout}
        onLocationClick={() => setDeliveryOpen(true)}
        currentAddress={currentAddress?.address || currentAddress?.name}
        active={active}
        onNavigate={onNavigate}
      />

      {/* account-completion banner — text right, CTA left (RTL) */}
      {showCompletionBanner && (
        <div dir="rtl" className="border-b border-amber-200 bg-amber-50">
          <div className="mx-auto flex max-w-[1920px] flex-col items-start justify-between gap-3 px-6 py-3 sm:flex-row sm:items-center lg:px-20">
            <span className="flex items-center gap-2.5 text-[15px] font-medium text-[#7a5c00]">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-amber-400 text-[13px] font-black text-black">!</span>
              أكمل اسمك وبيانات منشأتك في إعدادات الحساب لتجربة أفضل عند الطلب والفواتير.
            </span>
            <button
              onClick={() => navigate('/account')}
              className="shrink-0 rounded-[8px] bg-[#006C4B] px-5 py-2 text-[14px] font-semibold text-white transition-opacity hover:opacity-90"
            >
              أكمل إعدادات الحساب
            </button>
          </div>
        </div>
      )}

      <main key={pathname} className="page-enter">
        <Outlet />
      </main>
      <Footer />
      <DeliveryModal open={deliveryOpen} onClose={() => setDeliveryOpen(false)} />
    </div>
  )
}
