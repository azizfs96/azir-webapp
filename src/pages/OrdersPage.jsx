import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useOrders } from '../lib/orders.jsx'

const fmt = (n) => Number(n).toLocaleString('en-US')
function Riyal({ className = '' }) {
  return <span className={`text-[0.6em] font-bold ${className}`}>ر.س</span>
}
function CalIcon() {
  return (
    <svg className="h-4 w-4 text-[#3E4942]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 9h18M8 3v4M16 3v4" /></svg>
  )
}
function PinIcon() {
  return (
    <svg className="h-4 w-4 text-[#5F5E5E]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M12 21s-7-5.686-7-11a7 7 0 1 1 14 0c0 5.314-7 11-7 11Z" /><circle cx="12" cy="10" r="2.5" /></svg>
  )
}

function OrderCard({ order }) {
  const thumbs = (order.items || []).slice(0, 6)
  return (
    <div className="overflow-hidden rounded-[7px] border border-[#838383]">
      {/* header: order info (right) + "new" badge (left) */}
      <div className="flex items-start justify-between p-8">
        <div className="flex flex-col items-start gap-2.5 text-right">
          <h3 className="text-3xl font-semibold text-[#191C1E]">الطلب #{order.id}</h3>
          <p className="text-base text-[#5F5E5E]">تاريخ الطلب: {order.date}</p>
          {/* info row */}
          <div className="mt-2 flex flex-wrap items-center justify-end gap-x-10 gap-y-2 text-sm font-semibold text-[#3E4942]">
            <span className="flex items-center gap-2 text-[#5F5E5E]">
              <span>الفرع الرئيسي - الرياض</span>
              <PinIcon />
            </span>
            <span className="flex items-center gap-2">
              <span>التوصيل المتوقع: {order.delivery_date || order.eta || '10 يونيو'}</span>
              <CalIcon />
            </span>
          </div>
          {/* thumbnails */}
          <div className="mt-3 flex flex-wrap justify-end gap-3">
            {thumbs.map((it, i) => (
              <div key={i} className="flex h-[68px] w-[70px] items-center justify-center rounded-[7px] border border-[#BDCAC0]/30 bg-[#ECEEF0]">
                <img src={it.image} alt="" className="h-full w-full object-contain p-1.5" />
              </div>
            ))}
          </div>
        </div>
        {order.status === 'new' && (
          <span className="rounded-[5px] bg-[#0044C3] px-6 py-2 text-sm font-bold text-[#E3FFEC]">جديد</span>
        )}
      </div>

      {/* delivery via — group on the right: text (right) + logo (left) */}
      <div className="mx-8 mb-4 flex items-center gap-4 rounded-[7px] border border-[#A2A2A2] px-6 py-3">
        <span className="text-sm font-semibold text-[#565656]">التوصيل عبر</span>
        <span className="flex h-9 w-20 items-center justify-center rounded bg-[#E2231A] text-xs font-bold text-white">aramex</span>
      </div>

      {/* footer: price/by (right) + track button (left) */}
      <div className="flex items-center justify-between bg-[#F4F4F4] px-8 py-5">
        <div className="flex flex-col items-end">
          <span className="flex items-center gap-1.5 text-3xl font-bold text-[#006743]">
            {fmt(order.total)} <Riyal className="text-[#006743]" />
          </span>
          <span className="text-sm font-medium text-[#5F5E5E]">بواسطة: {order.customer}</span>
        </div>
        <button className="rounded-[8px] bg-[#006743] px-8 py-3.5 text-sm font-bold text-white transition-opacity hover:opacity-90">تتبع الطلب</button>
      </div>
    </div>
  )
}

export default function OrdersPage() {
  const navigate = useNavigate()
  const onShop = () => navigate('/products')
  const { orders } = useOrders()
  const [tab, setTab] = useState('current')

  // RTL: first item = right → الحالية on the right
  const TABS = [
    { key: 'current', label: 'الطلبات الحالية' },
    { key: 'previous', label: 'الطلبات السابقة' },
    { key: 'custom', label: 'الطلبات المخصصة' },
  ]
  const current = orders // all placed orders count as "current" for now

  return (
    <div dir="rtl" className="min-h-screen bg-white px-6 py-12 lg:px-28">
      <div className="mx-auto max-w-[1680px]">
        <h1 className="mb-8 text-right text-4xl font-semibold text-black">إدارة الطلبات</h1>

        {/* tabs: current (right, active) ... custom (left) */}
        <div className="mb-12 flex border-b border-[#CACACA]">
          {TABS.map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`flex-1 pb-4 text-center text-2xl font-medium transition-colors ${
                tab === t.key ? 'border-b-[4px] border-[#00331E] text-[#00331E]' : 'text-[#9D9D9D]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {tab === 'current' && current.length > 0 ? (
          <div className="flex flex-col gap-12">
            {current.map((o) => (
              <OrderCard key={o.id} order={o} />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center gap-5 py-24 text-center">
            <svg className="h-16 w-16 text-gray-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4"><rect x="5" y="3" width="14" height="18" rx="2" /><path d="M9 7h6M9 11h6M9 15h4" /></svg>
            <p className="text-lg text-gray-500">لا توجد طلبات في هذا القسم</p>
            {onShop && <button onClick={onShop} className="rounded-[10px] bg-brand-dark px-8 py-3 text-white">تصفّح المنتجات</button>}
          </div>
        )}
      </div>
    </div>
  )
}
