import { useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useCart } from '../lib/cart.jsx'
import { useOrders } from '../lib/orders.jsx'
import LocationConfirm from '../components/LocationConfirm.jsx'

// Checkout page (Figma — إتمام الطلب والدفع). RTL: summary on the LEFT, sections on the RIGHT.
const VAT_RATE = 0.15
const fmt = (n) => n.toLocaleString('en-US')

const DAYS = [
  { day: 'الاثنين', date: '20', sub: 'مايو' },
  { day: 'الثلاثاء', date: '21', sub: 'مايو' },
  { day: 'الأربعاء', date: '22', sub: 'مايو' },
  { day: 'الخميس', date: '23', sub: 'مايو' },
  { day: 'الجمعة', date: '24', sub: 'مغلق', closed: true },
]

function Riyal({ className = '' }) {
  return <span className={`text-[0.7em] font-bold ${className}`}>ر.س</span>
}

// Section header: numbered circle (right) + title (left)
function SectionHead({ n, title }) {
  return (
    <div className="mb-8 flex items-center gap-3">
      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#006743] text-xl font-bold text-white">{n}</span>
      <h2 className="text-2xl font-semibold text-[#191C1E]">{title}</h2>
    </div>
  )
}

function Radio({ active }) {
  return active ? (
    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#006743] text-white">
      <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="m5 12 5 5 9-10" /></svg>
    </span>
  ) : (
    <span className="h-6 w-6 rounded-full border-[1.5px] border-[#6E7A71]" />
  )
}

const DELIVERY_FEE = 150

export default function CheckoutPage() {
  const navigate = useNavigate()
  const onCart = () => navigate('/cart')
  // delivery method chosen on the cart page (delivery | pickup)
  const deliveryMethod = useLocation().state?.deliveryMethod || 'delivery'
  const { items, subtotal, num, clear } = useCart()
  const { placeOrder } = useOrders()
  const [day, setDay] = useState(0)
  const [period, setPeriod] = useState('morning')
  const [payment, setPayment] = useState('card')
  const [step, setStep] = useState('form') // form | location | success
  const [placedOrder, setPlacedOrder] = useState(null)
  const [placing, setPlacing] = useState(false)

  const vat = subtotal * VAT_RATE
  const deliveryFee = deliveryMethod === 'delivery' ? DELIVERY_FEE : 0
  const total = subtotal + vat + deliveryFee

  const deliveryDate = `${DAYS[day].day} ${DAYS[day].date} ${DAYS[day].sub}`

  const place = async () => {
    if (placing) return
    setPlacing(true)
    // snapshot display data BEFORE clearing the cart / backend reshaping it
    const snapshot = {
      items: items.map((it) => ({ ...it })),
      subtotal,
      vat,
      deliveryFee,
      deliveryMethod,
      total: Math.round(total),
      payment,
      deliveryDate,
      period,
    }
    try {
      const order = await placeOrder({
        items,
        total: Math.round(total),
        payment,
        eta: deliveryDate,
        deliveryPeriod: period,
        deliveryMethod,
      })
      clear()
      setPlacedOrder({ ...snapshot, id: order?.id })
      setStep('success')
    } finally {
      setPlacing(false)
    }
  }
  const confirm = () => {
    if (payment === 'cash') setStep('location')
    else place()
  }

  if (step === 'success') {
    return <OrderSuccess order={placedOrder} onOrders={() => navigate('/orders')} onShop={() => navigate('/products')} />
  }

  if (step === 'location') {
    return <LocationConfirm onConfirm={place} onBack={() => setStep('form')} />
  }

  return (
    <div dir="rtl" className="min-h-screen bg-[#F7F9FB] px-6 py-10 lg:px-20">
      <div className="mx-auto max-w-[1680px]">
        {/* title + breadcrumb */}
        <div className="mb-12">
          <h1 className="text-right text-4xl font-semibold text-[#191C1E]">إتمام الطلب والدفع</h1>
          <div className="mt-2 flex items-center justify-end gap-3 text-lg">
            <span className="font-bold text-[#006743]">معلومات الشحن والدفع</span>
            <svg className="h-3 w-3 text-[#3E4942]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="m15 6-6 6 6 6" /></svg>
            <button onClick={onCart} className="text-[#3E4942] hover:underline">سلة التسوق</button>
          </div>
        </div>

        <div className="flex flex-col gap-10 lg:flex-row">
          {/* SECTIONS — right */}
          <div className="order-2 flex flex-1 flex-col gap-8 lg:order-1">
            {/* 1: delivery schedule */}
            <section className="rounded-[10px] border border-[#BDCAC0]/30 bg-white p-9 shadow-sm">
              <SectionHead n="1" title="جدول التوصيل" />
              <p className="mb-4 text-right text-base font-semibold text-[#3E4942]">اختر تاريخ التوصيل</p>
              <div className="mb-8 grid grid-cols-5 gap-3">
                {DAYS.map((d, i) => {
                  const active = day === i
                  return (
                    <button
                      key={i}
                      disabled={d.closed}
                      onClick={() => setDay(i)}
                      className={`flex h-[130px] w-full flex-col items-center justify-center gap-1 rounded-xl border ${
                        active ? 'border-[3px] border-[#006743] bg-[#0F8257]/10 text-[#006743]' : 'border-[#BDCAC0] bg-[#F7F9FB] text-[#191C1E]'
                      } ${d.closed ? 'opacity-50' : ''}`}
                    >
                      <span className="text-sm text-[#3E4942]">{d.day}</span>
                      <span className="text-3xl font-semibold">{d.date}</span>
                      <span className="text-sm text-[#3E4942]">{d.sub}</span>
                    </button>
                  )
                })}
              </div>
              {/* time periods: morning (right, active) + evening (left) */}
              <div className="grid gap-4 sm:grid-cols-2">
                <button
                  onClick={() => setPeriod('morning')}
                  className={`flex items-center justify-between gap-4 rounded-xl p-6 ${period === 'morning' ? 'border-[1.5px] border-[#006743] bg-[#0F8257]/[0.05]' : 'border border-[#BDCAC0]'}`}
                >
                  <div className="text-right">
                    <p className="text-lg font-bold text-[#191C1E]">الفترة الصباحية</p>
                    <p className="mt-1 text-sm text-[#3E4942]">٠٨:٠٠ صباحاً - ١٢:٠٠ ظهراً</p>
                  </div>
                  <Radio active={period === 'morning'} />
                </button>
                <button
                  onClick={() => setPeriod('evening')}
                  className={`flex items-center justify-between gap-4 rounded-xl p-6 ${period === 'evening' ? 'border-[1.5px] border-[#006743] bg-[#0F8257]/[0.05]' : 'border border-[#BDCAC0]'}`}
                >
                  <div className="text-right">
                    <p className="text-lg text-[#191C1E]">الفترة المسائية</p>
                    <p className="mt-1 text-sm text-[#3E4942]">٠١:٠٠ ظهراً - ٠٦:٠٠ مساءً</p>
                  </div>
                  <Radio active={period === 'evening'} />
                </button>
              </div>
            </section>

            {/* 2: tax invoice */}
            <section className="rounded-[10px] border border-[#BDCAC0]/30 bg-white p-9 shadow-sm">
              <SectionHead n="2" title="تفاصيل الفاتورة الضريبية" />
              <label className="mb-1.5 block text-right text-base font-semibold text-[#3E4942]">رقم السجل التجاري</label>
              <div className="mb-7 flex items-center gap-3 rounded-xl border border-[#BDCAC0] bg-[#F7F9FB] px-5 py-4">
                <svg className="h-6 w-6 shrink-0 text-[#7C7C7C]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" /></svg>
                <input className="min-w-0 flex-1 bg-transparent text-right text-base text-[#191C1E] outline-none placeholder:text-[#9AA]" defaultValue="1010XXXXXX" />
              </div>
              <label className="mb-1.5 block text-right text-base font-semibold text-[#3E4942]">العنوان الوطني</label>
              <div className="flex items-center justify-between gap-4 rounded-xl border border-[#BDCAC0] bg-[#F7F9FB] px-6 py-5">
                <button className="shrink-0 text-base font-medium text-[#006C4B] underline">تغير عنوان التوصيل</button>
                <span className="text-right text-base text-[#191C1E]">الرياض - حي الملز - شارع الستين - مبنى ٤٠٢</span>
              </div>
            </section>

            {/* 3: payment */}
            <section className="rounded-[10px] border border-[#BDCAC0]/30 bg-white p-9 shadow-sm">
              <SectionHead n="3" title="طريقة الدفع" />
              <div className="grid gap-6 sm:grid-cols-2">
                {/* cash (right) */}
                <button
                  onClick={() => setPayment('cash')}
                  className={`flex flex-col items-center gap-3 rounded-[18px] border p-9 ${payment === 'cash' ? 'border-[1.5px] border-[#006743] bg-[#0F8257]/[0.05]' : 'border-[#BDCAC0] bg-[#F7F9FB]'}`}
                >
                  <svg className="h-7 w-9 text-[#3E4942]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><rect x="2" y="6" width="20" height="12" rx="2" /><circle cx="12" cy="12" r="2.5" /></svg>
                  <span className="text-lg font-semibold text-[#191C1E]">الدفع عند الاستلام</span>
                  <span className="text-sm text-[#3E4942]">ادفع عند الاستلام</span>
                </button>
                {/* card (left) */}
                <button
                  onClick={() => setPayment('card')}
                  className={`flex flex-col items-center gap-3 rounded-[18px] border p-9 ${payment === 'card' ? 'border-[1.5px] border-[#006743] bg-[#0F8257]/[0.05]' : 'border-[#BDCAC0] bg-[#F7F9FB]'}`}
                >
                  <svg className="h-7 w-9 text-[#3E4942]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><rect x="2" y="5" width="20" height="14" rx="2" /><path d="M2 10h20" /></svg>
                  <span className="text-lg font-semibold text-[#191C1E]">الدفع بالبطاقة</span>
                  <span className="text-sm text-[#3E4942]">مدى، فيزا، ماستر كارد</span>
                </button>
              </div>
            </section>
          </div>

          {/* SUMMARY — left */}
          <div className="order-1 w-full self-start rounded-[10px] border border-[#BDCAC0]/30 bg-white p-9 shadow-md lg:order-2 lg:w-[420px]">
            <h3 className="text-right text-2xl font-semibold text-[#191C1E]">ملخص الطلب</h3>

            {/* mini items */}
            <div className="mt-4 flex max-h-[320px] flex-col gap-5 overflow-y-auto pb-4">
              {items.map((it) => (
                <div key={it.lineId ?? it.id} className="flex items-start gap-5">
                  <div className="flex flex-1 flex-col gap-1 text-right">
                    <p className="text-base font-bold text-[#191C1E]">{it.name}</p>
                    <p className="text-sm text-[#3E4942]">الكمية: {it.qty}</p>
                    <p className="flex items-center justify-end gap-1.5 text-lg font-semibold text-[#006C4B]">
                      {fmt(num(it.price) * it.qty)} <Riyal />
                    </p>
                  </div>
                  <div className="flex h-[95px] w-[100px] shrink-0 items-center justify-center rounded-xl bg-[#EEEEEE]">
                    <img src={it.image} alt="" className="h-full w-full object-contain p-2" />
                  </div>
                </div>
              ))}
            </div>

            {/* pricing */}
            <div className="mt-6 flex flex-col gap-3 border-t border-[#BDCAC0]/30 pt-6">
              <Row label="المجموع الفرعي" value={<span className="flex items-center gap-1.5 text-[#191C1E]">{fmt(subtotal)} <Riyal className="text-[#006C4B]" /></span>} />
              <Row
                label="رسوم التوصيل"
                value={
                  deliveryFee > 0 ? (
                    <span className="flex items-center gap-1.5 text-[#191C1E]">{fmt(deliveryFee)} <Riyal className="text-[#006C4B]" /></span>
                  ) : (
                    <span className="font-bold text-[#006C4B]">مجاناً</span>
                  )
                }
              />
              <Row label="ضريبة القيمة المضافة (١٥٪)" value={<span className="flex items-center gap-1.5 text-[#006C4B]">{fmt(vat)} <Riyal className="text-[#006C4B]" /></span>} />
            </div>
            <div className="mt-4 flex items-center justify-between border-t border-[#BDCAC0]/30 pt-4">
              <span className="flex items-center gap-1.5 text-2xl font-semibold text-[#006C4B]">{fmt(total)} <Riyal className="text-[#006C4B]" /></span>
              <span className="text-2xl font-semibold text-[#191C1E]">الإجمالي</span>
            </div>

            {/* promo */}
            <div dir="ltr" className="mt-6 flex h-[68px] gap-0 overflow-hidden rounded-xl">
              <button className="shrink-0 rounded-r-xl bg-[#E6E8EA] px-7 text-base font-semibold text-[#191C1E]">تطبيق</button>
              <input className="min-w-0 flex-1 rounded-l-xl border border-[#BDCAC0] bg-[#F7F9FB] px-5 text-right text-base text-[#6B7280] outline-none" placeholder="كود الخصم" />
            </div>

            {/* CTA */}
            <button onClick={confirm} disabled={placing} className="mt-6 flex w-full items-center justify-center gap-3 rounded-[18px] bg-[#006C4B] py-5 text-2xl font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-60">
              {placing ? (
                'جارٍ تأكيد الطلب...'
              ) : (
                <>
                  <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="m15 6-6 6 6 6" /></svg>
                  تأكيد الطلب {fmt(total)}
                  <Riyal className="text-white" />
                </>
              )}
            </button>
            <p className="mt-4 text-center text-sm text-[#3E4942]">
              بالنقر على تأكيد الطلب، فإنك توافق على <a href="#" className="underline">شروط وأحكام</a> Azir
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

// Order status timeline step.
function TimelineStep({ icon, label, active, done, last }) {
  return (
    <div className="flex flex-1 flex-col items-center gap-2">
      <div className="flex w-full items-center">
        <span className={`h-[3px] flex-1 rounded ${done ? 'bg-[#006C4B]' : 'bg-[#E1E6E2]'} ${active && !done ? 'bg-[#006C4B]' : ''}`} />
        <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${active || done ? 'bg-[#006C4B] text-white' : 'border-2 border-[#D5DBD7] bg-white text-[#9AA8A0]'}`}>
          {icon}
        </span>
        <span className={`h-[3px] flex-1 rounded ${last ? 'bg-transparent' : done ? 'bg-[#006C4B]' : 'bg-[#E1E6E2]'}`} />
      </div>
      <span className={`text-center text-xs font-semibold ${active || done ? 'text-[#006C4B]' : 'text-[#9AA8A0]'}`}>{label}</span>
    </div>
  )
}

const ICONS = {
  check: <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="m5 12 5 5 9-11" /></svg>,
  box: <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M21 8 12 3 3 8l9 5 9-5Z" /><path d="M3 8v8l9 5 9-5V8" /></svg>,
  truck: <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M3 6h11v9H3zM14 9h4l3 3v3h-7z" /><circle cx="7" cy="18" r="1.6" /><circle cx="17" cy="18" r="1.6" /></svg>,
  home: <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M3 11l9-7 9 7" /><path d="M5 10v10h14V10" /></svg>,
}

const PAYMENT_LABEL = { card: 'الدفع بالبطاقة', cash: 'الدفع عند الاستلام' }

// Professional order-confirmation screen shown after the order is placed.
const toNum = (v) => Number(String(v ?? '').replace(/[^\d.]/g, '')) || 0

function OrderSuccess({ order, onOrders, onShop }) {
  const o = order || {}
  const items = o.items || []
  return (
    <div dir="rtl" className="min-h-screen bg-[#F7F9FB] px-6 py-12 lg:px-20">
      <div className="mx-auto max-w-[760px]">
        {/* hero card */}
        <div className="page-enter overflow-hidden rounded-[20px] bg-white shadow-md ring-1 ring-[#BDCAC0]/30">
          {/* green banner */}
          <div className="flex flex-col items-center bg-gradient-to-b from-[#0F8257] to-[#006C4B] px-8 pb-10 pt-12 text-center">
            <span className="flex h-[88px] w-[88px] items-center justify-center rounded-full bg-white/15 ring-8 ring-white/10">
              <span className="flex h-16 w-16 items-center justify-center rounded-full bg-white">
                <svg className="h-9 w-9 text-[#006C4B]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="m5 12 5 5 9-11" /></svg>
              </span>
            </span>
            <h1 className="mt-6 text-3xl font-bold text-white">تم تأكيد طلبك بنجاح</h1>
            <p className="mt-2 max-w-md text-sm leading-7 text-white/85">
              شكراً لثقتك بـ Azir. استلمنا طلبك وبدأنا بتجهيزه — سنبقيك على اطلاع بكل مرحلة.
            </p>
            {o.id != null && (
              <div className="mt-5 flex items-center gap-2 rounded-full bg-white/15 px-5 py-2 backdrop-blur">
                <span className="text-base font-bold tracking-wide text-white">#{o.id}</span>
                <span className="text-sm text-white/80">رقم الطلب</span>
              </div>
            )}
          </div>

          {/* status timeline */}
          <div className="border-b border-[#EEF1EF] px-6 py-8 sm:px-10">
            <div className="flex items-start">
              <TimelineStep icon={ICONS.check} label="تم الطلب" done active />
              <TimelineStep icon={ICONS.box} label="قيد التجهيز" active />
              <TimelineStep icon={ICONS.truck} label="قيد الشحن" />
              <TimelineStep icon={ICONS.home} label="تم التوصيل" last />
            </div>
          </div>

          {/* key info row */}
          <div className="grid grid-cols-1 gap-px bg-[#EEF1EF] sm:grid-cols-3">
            <InfoCell title="موعد التوصيل المتوقع" value={o.deliveryDate || '—'} />
            <InfoCell
              title="فترة التوصيل"
              value={
                o.deliveryMethod === 'pickup'
                  ? 'استلام ذاتي'
                  : o.period === 'evening'
                    ? 'الفترة المسائية'
                    : 'الفترة الصباحية'
              }
            />
            <InfoCell title="طريقة الدفع" value={PAYMENT_LABEL[o.payment] || '—'} />
          </div>

          {/* order summary */}
          {items.length > 0 && (
            <div className="px-6 py-8 sm:px-10">
              <h2 className="mb-5 text-right text-lg font-bold text-[#191C1E]">ملخص الطلب</h2>
              <div className="flex flex-col divide-y divide-[#EEF1EF]">
                {items.map((it) => (
                  <div key={it.lineId ?? it.id} className="flex items-center gap-4 py-3">
                    <div className="flex h-[60px] w-[60px] shrink-0 items-center justify-center rounded-xl bg-[#F2F4F3]">
                      <img src={it.image} alt="" className="h-full w-full object-contain p-1.5" />
                    </div>
                    <div className="flex flex-1 flex-col text-right">
                      <span className="text-sm font-semibold text-[#191C1E]">{it.name}</span>
                      <span className="text-xs text-[#5F6B63]">الكمية: {it.qty}</span>
                    </div>
                    <span className="flex shrink-0 items-center gap-1 text-sm font-bold text-[#006C4B]">
                      {fmt(toNum(it.price) * it.qty)} <Riyal />
                    </span>
                  </div>
                ))}
              </div>

              {/* totals */}
              <div className="mt-5 flex flex-col gap-2 border-t border-[#EEF1EF] pt-5 text-sm">
                {o.subtotal != null && (
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-1 text-[#191C1E]">{fmt(o.subtotal)} <Riyal /></span>
                    <span className="text-[#5F6B63]">المجموع الفرعي</span>
                  </div>
                )}
                <div className="flex items-center justify-between">
                  {o.deliveryFee > 0 ? (
                    <span className="flex items-center gap-1 text-[#191C1E]">{fmt(o.deliveryFee)} <Riyal /></span>
                  ) : (
                    <span className="font-semibold text-[#006C4B]">مجاناً</span>
                  )}
                  <span className="text-[#5F6B63]">رسوم التوصيل</span>
                </div>
                {o.vat != null && (
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-1 text-[#191C1E]">{fmt(o.vat)} <Riyal /></span>
                    <span className="text-[#5F6B63]">ضريبة القيمة المضافة (١٥٪)</span>
                  </div>
                )}
                <div className="mt-1 flex items-center justify-between border-t border-[#EEF1EF] pt-3">
                  <span className="flex items-center gap-1 text-xl font-bold text-[#006C4B]">{fmt(o.total)} <Riyal /></span>
                  <span className="text-lg font-bold text-[#191C1E]">الإجمالي المدفوع</span>
                </div>
              </div>
            </div>
          )}

          {/* actions */}
          <div className="flex flex-col gap-3 border-t border-[#EEF1EF] px-6 py-7 sm:flex-row-reverse sm:px-10">
            <button onClick={onOrders} className="flex-1 rounded-[14px] bg-[#006C4B] py-4 text-base font-semibold text-white transition-opacity hover:opacity-90">
              تتبّع الطلب
            </button>
            <button onClick={onShop} className="flex-1 rounded-[14px] border border-[#BDCAC0] py-4 text-base font-semibold text-[#191C1E] transition-colors hover:bg-[#F7F9FB]">
              متابعة التسوق
            </button>
          </div>
        </div>

        {/* support note */}
        <p className="mt-6 text-center text-sm text-[#5F6B63]">
          هل تحتاج مساعدة؟ <a href="#" className="font-semibold text-[#006C4B] underline">تواصل مع خدمة العملاء</a>
        </p>
      </div>
    </div>
  )
}

function InfoCell({ title, value }) {
  return (
    <div className="bg-white px-5 py-5 text-center">
      <p className="text-xs text-[#5F6B63]">{title}</p>
      <p className="mt-1.5 text-base font-bold text-[#191C1E]">{value}</p>
    </div>
  )
}

function Row({ label, value }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-base">{value}</span>
      <span className="text-base text-[#3E4942]">{label}</span>
    </div>
  )
}
