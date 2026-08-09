import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useCart } from '../lib/cart.jsx'

// Cart page (Figma 2384:227). RTL: items on the RIGHT, summary on the LEFT.
const DELIVERY = 150
const VAT_RATE = 0.15
const fmt = (n) => n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

function Riyal({ className = '' }) {
  return <span className={`text-[0.7em] font-bold ${className}`}>ر.س</span>
}
function CartIconSvg({ className = 'h-5 w-5' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <circle cx="9" cy="20" r="1.4" /><circle cx="18" cy="20" r="1.4" />
      <path d="M2 3h3l2.4 12.3a1 1 0 0 0 1 .8h9.2a1 1 0 0 0 1-.8L21 7H6" />
    </svg>
  )
}

function QtyStepper({ qty, onChange }) {
  return (
    <div dir="ltr" className="flex h-[52px] w-[140px] items-center justify-between rounded-xl border border-[#BDCAC0]/50 bg-[#ECEEF0] text-[#191C1E]">
      <button onClick={() => onChange(qty + 1)} className="flex h-full w-10 items-center justify-center text-xl">+</button>
      <span className="text-lg">{String(qty).padStart(2, '0')}</span>
      <button onClick={() => onChange(Math.max(1, qty - 1))} className="flex h-full w-10 items-center justify-center text-xl">−</button>
    </div>
  )
}

function CartItem({ item, onQty, onRemove }) {
  return (
    <div className="flex items-start gap-6 border-b border-[#BDCAC0]/20 pb-7 last:border-b-0 last:pb-0">
      {/* image (right) */}
      <div className="flex h-[150px] w-[170px] shrink-0 items-center justify-center rounded-[10px] bg-[#F4F4F4]">
        <img src={item.image} alt="" className="h-full w-full object-contain p-3" />
      </div>

      {/* info (middle) — hugs the right, next to the image */}
      <div className="flex flex-1 flex-col gap-2.5 text-right">
        <h3 className="text-xl font-semibold text-[#191C1E]">{item.name}</h3>
        <p className="text-sm font-medium text-[#3E4942]">الرقم المرجعي: {item.ref}</p>
        <p className="flex items-center gap-1.5 text-lg font-bold text-[#006743]">
          {item.price} <Riyal />
        </p>
      </div>

      {/* qty + delete (left) */}
      <div className="flex shrink-0 flex-col items-center gap-3">
        <QtyStepper qty={item.qty} onChange={(q) => onQty(item.lineId ?? item.id, q)} />
        <button dir="ltr" onClick={() => onRemove(item.lineId ?? item.id)} className="flex items-center gap-1.5 text-sm font-medium text-[#BA1A1A]">
          حذف
          <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14" /></svg>
        </button>
      </div>
    </div>
  )
}

function SummaryRow({ label, value, strong }) {
  return (
    <div className="flex items-center justify-between">
      <span className={`flex items-center gap-1.5 ${strong ? 'text-2xl font-bold text-[#006C4B]' : 'text-base text-[#191C1E]'}`}>
        {value} <Riyal className={strong ? 'text-[#006C4B]' : 'text-[#7D7D7D]'} />
      </span>
      <span className={strong ? 'text-base text-[#191C1E]' : 'text-base text-[#3E4942]'}>{label}</span>
    </div>
  )
}

function DeliveryOption({ active, title, subtitle, price, priceClass, onSelect }) {
  return (
    <button
      type="button"
      onClick={onSelect}
      className={`relative flex items-center justify-between gap-4 rounded-[18px] p-7 text-right transition-colors ${active ? 'border-[3px] border-[#006743] bg-[#006743]/[0.05]' : 'border border-[#BDCAC0]/30 hover:border-[#006743]/50'}`}
    >
      <div className="text-right">
        <p className="text-lg text-[#191C1E]">{title}</p>
        <p className="mt-1 text-sm text-[#3E4942]">{subtitle}</p>
        <p className={`mt-2 text-lg font-bold ${priceClass}`}>{price}</p>
      </div>
      <span className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-full ${active ? 'bg-[#0F8257] text-white' : 'bg-[#F7F9FB] text-[#3E4942]'}`}>
        <CartIconSvg className="h-6 w-6" />
      </span>
      {active && (
        <span className="absolute left-6 top-6 flex h-6 w-6 items-center justify-center rounded-full bg-[#006743] text-white">
          <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="m5 12 5 5 9-10" /></svg>
        </span>
      )}
    </button>
  )
}

function Breadcrumb({ onHome }) {
  return (
    <div className="mt-2 flex items-center justify-end gap-3 text-lg">
      <span className="font-bold text-[#006743]">سلة التسوق</span>
      <svg className="h-3 w-3 text-[#3E4942]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="m15 6-6 6 6 6" /></svg>
      <button onClick={onHome} className="text-[#3E4942] hover:underline">الرئيسية</button>
    </div>
  )
}

export default function CartPage() {
  const navigate = useNavigate()
  const onHome = () => navigate('/')
  const onShop = () => navigate('/products')
  const { items, setQty, removeItem, subtotal } = useCart()
  const [method, setMethod] = useState('delivery') // delivery | pickup
  const onCheckout = () => navigate('/checkout', { state: { deliveryMethod: method } })
  const vat = subtotal * VAT_RATE
  const delivery = items.length && method === 'delivery' ? DELIVERY : 0
  const total = subtotal + delivery + vat

  // group items by supplier
  const groups = items.reduce((acc, it) => {
    ;(acc[it.supplier] ||= []).push(it)
    return acc
  }, {})

  return (
    <div dir="rtl" className="min-h-screen bg-[#F7F9FB] px-6 py-10 lg:px-20">
      <div className="mx-auto max-w-[1680px]">
        {/* title + breadcrumb */}
        <div className="mb-12">
          <h1 className="flex items-center justify-end gap-3 text-right">
            <span className="text-2xl font-semibold text-[#191C1E]">( {items.length} اصناف)</span>
            <span className="text-4xl font-semibold text-[#191C1E]">سلة التسوق</span>
          </h1>
          <Breadcrumb onHome={onHome} />
        </div>

        {items.length === 0 ? (
          <div className="flex flex-col items-center gap-5 rounded-[18px] border border-[#BDCAC0]/30 bg-white py-20 text-center">
            <CartIconSvg className="h-14 w-14 text-gray-300" />
            <p className="text-lg text-gray-500">سلة التسوق فارغة</p>
            <button onClick={onShop} className="rounded-[10px] bg-brand-dark px-8 py-3 text-white">تصفّح المنتجات</button>
          </div>
        ) : (
          <div className="flex flex-col gap-8 lg:flex-row">
            {/* ITEMS — right */}
            <div className="flex flex-1 flex-col gap-12">
              {Object.entries(groups).map(([supplier, list]) => (
                <div key={supplier} className="overflow-hidden rounded-[10px] border border-[#BDCAC0]/30 bg-white shadow-sm">
                  <div className="flex items-center justify-between bg-[#006C4B] px-9 py-6 text-white">
                    <span className="flex items-center gap-3 text-xl font-semibold">
                      المورد: {supplier}
                      <CartIconSvg className="h-6 w-6" />
                    </span>
                    <span className="text-sm font-medium">الحد الأدنى للطلب: 5,000 ريال</span>
                  </div>
                  <div className="flex flex-col gap-7 p-9">
                    {list.map((it) => (
                      <CartItem key={it.lineId ?? it.id} item={it} onQty={setQty} onRemove={removeItem} />
                    ))}
                  </div>
                </div>
              ))}

              {/* delivery method */}
              <div className="rounded-[10px] border border-[#BDCAC0]/30 bg-white p-9 shadow-sm">
                <h2 className="mb-7 text-right text-2xl font-semibold text-[#191C1E]">طريقة التوصيل</h2>
                <div className="grid gap-6 sm:grid-cols-2">
                  <DeliveryOption
                    active={method === 'delivery'}
                    onSelect={() => setMethod('delivery')}
                    title="توصيل للمقر"
                    subtitle="التوصيل المتوقع: 3-5 أيام عمل"
                    price="150.00 ريال"
                    priceClass="text-[#006743]"
                  />
                  <DeliveryOption
                    active={method === 'pickup'}
                    onSelect={() => setMethod('pickup')}
                    title="استلام ذاتي"
                    subtitle="من مستودعات المورد مباشرة"
                    price="مجاني"
                    priceClass="text-[#3E4942]"
                  />
                </div>
              </div>
            </div>

            {/* SUMMARY — left */}
            <div className="flex w-full flex-col gap-8 lg:w-[360px]">
              <div className="rounded-[18px] border border-[#BDCAC0]/30 bg-white p-7 shadow-sm">
                <h3 className="mb-5 text-right text-xl text-[#191C1E]">كود الخصم</h3>
                <div className="flex gap-3">
                  <button className="shrink-0 rounded-xl bg-brand-dark px-7 py-3.5 text-base text-white">تطبيق</button>
                  <input className="h-[58px] min-w-0 flex-1 rounded-xl border border-[#BDCAC0] bg-[#F2F4F6] px-5 text-right text-base text-gray-700 outline-none placeholder:text-[#6B7280]" placeholder="أدخل الكود هنا" />
                </div>
              </div>

              <div className="rounded-[18px] border border-[#BDCAC0]/30 bg-white p-8 shadow-sm">
                <h3 className="mb-6 border-b border-[#BDCAC0]/10 pb-5 text-right text-2xl font-semibold text-[#191C1E]">ملخص الطلب</h3>
                <div className="flex flex-col gap-5">
                  <SummaryRow label="المجموع الفرعي" value={fmt(subtotal)} />
                  <SummaryRow label="رسوم التوصيل" value={fmt(delivery)} />
                  <SummaryRow label="ضريبة القيمة المضافة (15%)" value={fmt(vat)} />
                </div>
                <div className="my-6 border-t border-[#BDCAC0]/20" />
                <SummaryRow label="الإجمالي الكلي" value={fmt(total)} strong />
                <button onClick={onCheckout} className="mt-7 flex w-full items-center justify-center gap-3 rounded-[10px] bg-brand-dark py-4 text-lg text-white transition-opacity hover:opacity-90">
                  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="m15 6-6 6 6 6" /></svg>
                  إتمام عملية الشراء
                </button>
                <div className="mt-6 flex items-center justify-center gap-3 border-t border-[#BDCAC0]/10 pt-6">
                  <span className="flex h-9 w-14 items-center justify-center rounded border border-[#C8C8C8] text-xs font-bold text-blue-700">VISA</span>
                  <span className="flex h-9 w-14 items-center justify-center rounded border border-[#CECECE] text-[10px] font-bold text-orange-600">MC</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
