import { useCart } from '../lib/cart.jsx'
import { useProfile } from '../lib/queries.js'

// Logged-in top bar: account/cart/favorites/orders (left), location (center), logo (right).
function PinIcon() {
  return (
    <svg className="h-[17px] w-[17px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M12 21s-7-5.686-7-11a7 7 0 1 1 14 0c0 5.314-7 11-7 11Z" />
      <circle cx="12" cy="10" r="2.5" />
    </svg>
  )
}
function ChevronDown() {
  return (
    <svg className="h-[11px] w-[11px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="m6 9 6 6 6-6" />
    </svg>
  )
}
function Icon({ d }) {
  return (
    <svg className="h-[22px] w-[22px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      {d}
    </svg>
  )
}

const NAV = [
  { key: 'settings', label: 'إعدادات الحساب', icon: <Icon d={<><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></>} /> },
  { key: 'cart', label: 'عربة التسوق', icon: <Icon d={<><circle cx="9" cy="20" r="1.5" /><circle cx="18" cy="20" r="1.5" /><path d="M2 3h3l2.4 12.3a1 1 0 0 0 1 .8h9.2a1 1 0 0 0 1-.8L21 7H6" /></>} /> },
  { key: 'favorites', label: 'المفضلة', icon: <Icon d={<path d="M12 21s-7-4.5-9.5-9A4.5 4.5 0 0 1 12 6a4.5 4.5 0 0 1 9.5 6c-2.5 4.5-9.5 9-9.5 9Z" />} /> },
  { key: 'orders', label: 'الطلبات', icon: <Icon d={<><rect x="5" y="3" width="14" height="18" rx="2" /><path d="M9 7h6M9 11h6M9 15h4" /></>} /> },
  { key: 'products', label: 'منتجات', icon: <Icon d={<><path d="M3 7l9-4 9 4-9 4-9-4Z" /><path d="M3 7v10l9 4 9-4V7" /><path d="M12 11v10" /></>} /> },
]

export default function HeaderAuth({ onLogout, onLocationClick, currentAddress, active, onNavigate }) {
  const { count: cartCount } = useCart()
  const { data: profile } = useProfile()
  // incomplete (lead) account → warning badge on "إعدادات الحساب"
  const accountIncomplete = profile?.needs_profile_details ?? false
  return (
    <header className="bg-brand-dark text-white">
      <div className="mx-auto flex h-[83px] max-w-[1920px] items-center justify-between px-20">
        {/* Right (RTL first): logo */}
        <a href="#" className="flex shrink-0 items-center">
          <img src="/figma-assets/AZIR-LOGO.png" alt="azir" className="h-14 w-auto object-contain" />
        </a>

        {/* Center: location pill */}
        <button onClick={onLocationClick} className="flex max-w-[520px] items-center gap-1 rounded-[3px] border border-[#F8F8F8] px-[13px] py-[14px] text-[13px] font-bold transition-colors hover:bg-white/10">
          <ChevronDown />
          <span className="truncate">
            التوصيل الى {currentAddress || 'طريق الأمير محمد بن سلمان، حي النخيل، الرياض 13315'}
          </span>
          <PinIcon />
        </button>

        {/* Left: account / cart / favorites / orders + language */}
        <div className="flex items-center gap-6">
          {NAV.map((item) => (
            <button
              key={item.key}
              onClick={() => onNavigate?.(item.key)}
              className={`flex items-center gap-2 text-[15px] font-medium transition-opacity hover:opacity-80 ${
                active === item.key ? 'opacity-100' : 'opacity-90'
              }`}
            >
              <span className={active === item.key ? 'border-b-2 border-white pb-0.5' : ''}>{item.label}</span>
              <span className="relative">
                {item.icon}
                {item.key === 'cart' && cartCount > 0 && (
                  <span className="absolute -left-2 -top-2 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-white px-1 text-[11px] font-bold text-brand-dark">
                    {cartCount}
                  </span>
                )}
                {/* completion nudge — pulsing warning dot on account settings */}
                {item.key === 'settings' && accountIncomplete && (
                  <span className="absolute -left-1.5 -top-1.5 flex h-3.5 w-3.5">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-amber-400 opacity-75" />
                    <span className="relative inline-flex h-3.5 w-3.5 items-center justify-center rounded-full bg-amber-400 text-[9px] font-black text-black">!</span>
                  </span>
                )}
              </span>
            </button>
          ))}
          <button onClick={onLogout} className="text-[15px] font-medium underline-offset-2 transition-opacity hover:opacity-80 hover:underline">
            خروج
          </button>
        </div>
      </div>
    </header>
  )
}
