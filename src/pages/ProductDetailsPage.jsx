import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useCart } from '../lib/cart.jsx'

// Product details page (Figma — تفاصيل المنتج). RTL-first layout.
const A = '/figma-assets'
const IMG = `${A}/image-14-2357_185.png`

const SPECS = [
  { label: 'السعة (Capacity)', value: '63 أمبير (63 Amps)' },
  { label: 'الضمان (Warranty)', value: '24 شهراً (24 Months)' },
  { label: 'بلد المنشأ (Origin)', value: 'فرنسا (France)' },
  { label: 'نوع القاطع (Type)', value: 'iC60N Acti9' },
]

const OTHER_SUPPLIERS = [
  { tag: 'A', name: 'الشبكات الكويتية - Supplier A', note: 'الحد الأدنى للطلب 10 قطع', price: '200.00' },
  { tag: 'B', name: 'نوع الشبكة - Supplier B', note: 'توصيل خلال 3-5 أيام', price: '200.00' },
]

const DESC =
  'هاتف الأعمال الذكي فائق الأداء، يدمج بين معالجة الذكاء الاصطناعي والتصميم المتين بالتيتانيوم، يلبي احتياجات عملائك الباحثين عن التميز. هاتف الأعمال الذكي فائق الأداء يدمج بين معالجة البيانات السريعة والتصميم المتين بالتيتانيوم، يلبي احتياجات عملائك الباحثين عن التميز.'

function Riyal() {
  return <span className="text-[0.65em] font-bold">ريال</span>
}
function TruckIcon() {
  return (
    <svg className="h-6 w-6 text-brand" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M3 6h11v9H3zM14 9h4l3 3v3h-7z" />
      <circle cx="7" cy="18" r="1.6" />
      <circle cx="17" cy="18" r="1.6" />
    </svg>
  )
}

export default function ProductDetailsPage() {
  const navigate = useNavigate()
  const product = useLocation().state?.product
  const onBack = () => navigate('/products')
  const [qty, setQty] = useState(1)
  const [mainImg, setMainImg] = useState(IMG)
  const { addToCart } = useCart()

  const item = {
    id: product?.id ?? 'iphone-details',
    title: product?.title || 'جهاز iPhone 16 Pro Max (256GB) تيتانيوم صحراوي',
    brand: product?.brand || 'Apple',
    ref: 'AZ-9821-X',
    price: product?.price || '145.50',
    image: product?.image || IMG,
    supplier: 'شركة التوريدات العالمية',
  }

  return (
    <div dir="rtl" className="mx-auto max-w-[1400px] px-6 py-8">
      {/* back */}
      <button onClick={onBack} className="mb-4 flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-800">
        <span>الرجوع</span>
        <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="m9 6 6 6-6 6" /></svg>
      </button>

      {/* top: info (left) + images (right) — equal height columns */}
      <div className="flex flex-col gap-10 lg:flex-row lg:items-stretch">
        {/* INFO — left (Figma) */}
        <div className="flex w-full flex-col gap-4 lg:order-2 lg:w-[46%]">
          <span className="text-[15px] text-[#777777]">Apple</span>
          <h1 className="text-2xl font-bold leading-snug text-[#00331E] sm:text-3xl">
            جهاز iPhone 16 Pro Max (256GB) تيتانيوم صحراوي
          </h1>
          {/* primary supplier card — green frame + badge (best price) */}
          <div className="relative mt-5 flex flex-col gap-5 rounded-[18px] border-2 border-brand-dark p-6 shadow-sm">
            {/* badge on the top border, right side */}
            <span className="absolute -top-3.5 right-8 rounded-full bg-brand-dark px-4 py-1 text-sm font-semibold text-white">
              وكيل العلامة التجارية
            </span>

            {/* supplier name (right) + price (left) */}
            <div className="flex items-start justify-between">
              <div className="text-right">
                <p className="text-sm font-semibold tracking-wide text-[#3E4942]">المورد الأساسي</p>
                <p className="text-2xl font-bold text-brand-dark">شركة التوريدات العالمية</p>
              </div>
              <div className="text-right">
                <p className="text-2xl font-bold text-[#191C1E]">
                  145.50 <Riyal />
                </p>
                <p className="text-sm text-[#3E4942]">السعر للقطعة شامل الضريبة</p>
              </div>
            </div>

            {/* min order — check icon on the right */}
            <div className="flex items-center justify-end gap-2 text-sm text-[#3E4942]">
              <span>الحد الأدنى للطلب هو 10 أجهزة</span>
              <svg className="h-4 w-4 text-brand-dark" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="9" /><path d="m8.5 12 2.5 2.5 4.5-5" /></svg>
            </div>

            {/* delivery box — truck icon on the LEFT, text on the right */}
            <div className="flex items-center justify-between gap-3 rounded-xl bg-[#F2F4F6] p-4">
              <div className="text-right">
                <p className="text-base font-bold text-[#191C1E]">توصيل سريع متاح</p>
                <p className="text-sm text-[#3E4942]">الوصول المتوقع: الخميس، 12 ديسمبر</p>
              </div>
              <TruckIcon />
            </div>
          </div>

          {/* other suppliers */}
          <button className="mt-1 flex items-center justify-end gap-1.5 text-sm text-gray-600">
            <span>أسعار الموردين الأخرين</span>
            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="m6 9 6 6 6-6" /></svg>
          </button>

          {OTHER_SUPPLIERS.map((s) => (
            <div key={s.tag} className="flex items-center gap-3 rounded-xl border border-gray-200 p-4">
              {/* content (right) */}
              <div className="flex flex-1 items-center justify-between">
                <div className="text-right">
                  <p className="text-sm font-semibold text-gray-800">{s.name}</p>
                  <p className="text-xs text-gray-400">{s.note}</p>
                </div>
                <div className="text-left">
                  <p className="text-base font-bold text-[#012F1C]">
                    {s.price} <Riyal />
                  </p>
                  <a href="#" className="text-xs text-brand underline">عرض التجر</a>
                </div>
              </div>
              {/* letter badge on the LEFT (last child in RTL) */}
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gray-100 text-sm font-bold text-gray-600">
                {s.tag}
              </span>
            </div>
          ))}

          {/* actions: add-to-cart (left, wide) + stepper (right) */}
          <div className="mt-2 flex items-center gap-3">
            <div className="flex h-12 w-[130px] items-center justify-between rounded-lg border border-gray-200 text-gray-500">
              <button onClick={() => setQty((q) => q + 1)} className="flex h-full w-10 items-center justify-center border-l border-gray-200 text-xl">+</button>
              <span className="font-medium text-black">{qty}</span>
              <button onClick={() => setQty((q) => Math.max(1, q - 1))} className="flex h-full w-10 items-center justify-center border-r border-gray-200 text-xl">−</button>
            </div>
            <button onClick={() => addToCart(item, qty)} className="flex h-12 flex-1 items-center justify-center gap-2 rounded-lg bg-brand-dark text-sm font-semibold text-white transition-opacity hover:opacity-90">
              اضف للسلة
              <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><circle cx="9" cy="20" r="1.4" /><circle cx="18" cy="20" r="1.4" /><path d="M2 3h3l2.4 12.3a1 1 0 0 0 1 .8h9.2a1 1 0 0 0 1-.8L21 7H6" /></svg>
            </button>
          </div>
        </div>

        {/* IMAGES — right (Figma): main image grows to match the info column height */}
        <div className="flex w-full flex-col gap-6 lg:order-1 lg:w-[54%]">
          <div className="flex min-h-[420px] flex-1 items-center justify-center rounded-2xl bg-[#F4F4F4]">
            <img src={mainImg} alt="" className="max-h-full max-w-full object-contain p-8" />
          </div>
          <div className="grid shrink-0 grid-cols-4 gap-4">
            {[0, 1, 2, 3].map((i) => (
              <button
                key={i}
                onClick={() => setMainImg(IMG)}
                className="flex aspect-[169/143] items-center justify-center rounded-xl bg-[#F4F4F4] p-3 transition-shadow hover:shadow"
              >
                <img src={IMG} alt="" className="h-full w-full object-contain" />
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* bottom: specs (right) + description (left) */}
      <div className="mt-14 grid gap-10 lg:grid-cols-2">
        {/* SPECS — left (Figma) */}
        <div className="lg:order-2">
          <h2 style={{ borderRight: '6px solid #006743' }} className="mb-5 pr-4 text-right text-xl font-bold text-[#191C1E]">
            المواصفات الفنية
          </h2>
          <div className="overflow-hidden rounded-xl border border-gray-200">
            {SPECS.map((row, i) => (
              <div key={row.label} className={`flex items-stretch ${i ? 'border-t border-gray-100' : ''}`}>
                {/* label cell (right, grey) */}
                <div className="w-[42%] shrink-0 bg-[#F2F4F6]/60 px-6 py-4 text-right text-sm font-semibold text-[#191C1E]">
                  {row.label}
                </div>
                {/* value cell (left) */}
                <div className="flex-1 px-6 py-4 text-right text-sm text-[#3E4942]">{row.value}</div>
              </div>
            ))}
          </div>
        </div>

        {/* DESCRIPTION — right (Figma) */}
        <div className="lg:order-1">
          <h2 style={{ borderRight: '6px solid #006743' }} className="mb-5 pr-4 text-right text-xl font-bold text-[#00331E]">
            معلومات عن المنتج
          </h2>
          <p className="text-right text-sm leading-7 text-[#656565]">{DESC}</p>
        </div>
      </div>
    </div>
  )
}
