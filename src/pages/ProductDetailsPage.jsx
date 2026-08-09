import { useState } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router-dom'
import { useCart } from '../lib/cart.jsx'
import { useProduct } from '../lib/queries.js'
import useAccountGate from '../lib/useAccountGate.js'

// Product details page (Figma — تفاصيل المنتج). RTL-first layout.
const A = '/figma-assets'
const IMG = `${A}/image-14-2357_185.png`

const SPECS = [
  { label: 'السعة (Capacity)', value: '63 أمبير (63 Amps)' },
  { label: 'الضمان (Warranty)', value: '24 شهراً (24 Months)' },
  { label: 'بلد المنشأ (Origin)', value: 'فرنسا (France)' },
  { label: 'نوع القاطع (Type)', value: 'iC60N Acti9' },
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

const fmtPrice = (n) => Number(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

export default function ProductDetailsPage() {
  const navigate = useNavigate()
  const { id } = useParams()
  const product = useLocation().state?.product
  const onBack = () => navigate('/products')
  const [qty, setQty] = useState(1)
  const [pickedImg, setPickedImg] = useState(null)
  const { addToCart } = useCart()
  const { locked, guard } = useAccountGate()

  // Real product (with supplier offers) from the backend; card state is the instant fallback.
  const { data: full } = useProduct(id)

  // supplier offers: the customer can pick any supplier — default is the cheapest (first).
  const offers = full?.offers || []
  const [selectedSupplierId, setSelectedSupplierId] = useState(null)
  const primary = offers.find((o) => o.supplier_id === selectedSupplierId) || offers[0] || null
  const others = offers.filter((o) => o !== primary)

  const title = full?.name_ar || product?.title || 'جهاز iPhone 16 Pro Max (256GB) تيتانيوم صحراوي'
  const brand = full?.brand?.name_ar || full?.brand?.name_en || product?.brand || 'Apple'
  const image = full?.image || product?.image || IMG
  // gallery: main image + up to 4 extra admin-uploaded images
  const gallery = [image, ...(Array.isArray(full?.images) ? full.images : [])].slice(0, 5)
  const mainImg = pickedImg || image
  const price = primary?.price != null ? fmtPrice(primary.price) : product?.price || '145.50'
  const supplierName = primary?.supplier_name || product?.supplier || 'شركة التوريدات العالمية'
  const minOrder = primary?.min_order_qty || 10
  const deliveryAvailable = primary ? primary.delivery_available : true
  const description = full?.description || DESC

  const item = {
    id: full?.id ?? product?.id ?? 'iphone-details',
    title,
    brand,
    ref: full?.sku || 'AZ-9821-X',
    price,
    image,
    supplier: supplierName,
    supplier_id: primary?.supplier_id ?? null,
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
          <span className="text-[15px] text-[#777777]">{brand}</span>
          <h1 className="text-2xl font-bold leading-snug text-[#00331E] sm:text-3xl">
            {title}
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
                <p
                  onClick={primary ? () => navigate(`/suppliers/${primary.supplier_id}`) : undefined}
                  className={`text-2xl font-bold text-brand-dark ${primary ? 'cursor-pointer hover:underline' : ''}`}
                >
                  {supplierName}
                </p>
              </div>
              <div className="text-right">
                <p className="text-2xl font-bold text-[#191C1E]">
                  {price} <Riyal />
                </p>
                <p className="text-sm text-[#3E4942]">السعر للقطعة شامل الضريبة</p>
              </div>
            </div>

            {/* min order — check icon on the right */}
            <div className="flex items-center justify-end gap-2 text-sm text-[#3E4942]">
              <span>الحد الأدنى للطلب هو {minOrder} أجهزة</span>
              <svg className="h-4 w-4 text-brand-dark" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="9" /><path d="m8.5 12 2.5 2.5 4.5-5" /></svg>
            </div>

            {/* delivery box — shown only when the supplier offers delivery (truck LEFT, text right) */}
            {deliveryAvailable && (
              <div className="flex items-center justify-between gap-3 rounded-xl bg-[#F2F4F6] p-4">
                <div className="text-right">
                  <p className="text-base font-bold text-[#191C1E]">توصيل سريع متاح</p>
                  <p className="text-sm text-[#3E4942]">الوصول المتوقع: الخميس، 12 ديسمبر</p>
                </div>
                <TruckIcon />
              </div>
            )}
          </div>

          {/* other suppliers — real offers; whole section hidden when there are none */}
          {others.length > 0 && (
            <>
              <button className="mt-1 flex items-center justify-end gap-1.5 text-sm text-gray-600">
                <span>أسعار الموردين الأخرين</span>
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="m6 9 6 6 6-6" /></svg>
              </button>

              {others.map((s, i) => (
                <div
                  key={s.supplier_id}
                  role="button"
                  onClick={() => setSelectedSupplierId(s.supplier_id)}
                  className="flex cursor-pointer items-center gap-3 rounded-xl border border-gray-200 p-4 transition-colors hover:border-brand-dark/60"
                >
                  {/* content (right) */}
                  <div className="flex flex-1 items-center justify-between">
                    <div className="text-right">
                      <p className="text-sm font-semibold text-gray-800">{s.supplier_name}</p>
                      <p className="text-xs text-gray-400">
                        {s.delivery_available ? 'خدمة التوصيل متاحة' : s.min_order_qty ? `الحد الأدنى للطلب ${s.min_order_qty} قطع` : 'استلام من المورد'}
                      </p>
                    </div>
                    <div className="text-left">
                      <p className="text-base font-bold text-[#012F1C]">
                        {fmtPrice(s.price)} <Riyal />
                      </p>
                      <span className="flex items-center gap-2">
                        <button
                          onClick={(e) => { e.stopPropagation(); setSelectedSupplierId(s.supplier_id) }}
                          className="text-xs text-brand underline"
                        >
                          اختيار المورد
                        </button>
                        <button
                          onClick={(e) => { e.stopPropagation(); navigate(`/suppliers/${s.supplier_id}`) }}
                          className="text-xs text-brand underline"
                        >
                          عرض المتجر
                        </button>
                      </span>
                    </div>
                  </div>
                  {/* letter badge on the LEFT (last child in RTL) */}
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gray-100 text-sm font-bold text-gray-600">
                    {String.fromCharCode(65 + i)}
                  </span>
                </div>
              ))}
            </>
          )}

          {/* actions: add-to-cart (left, wide) + stepper (right) */}
          <div className="mt-2 flex items-center gap-3">
            <div className="flex h-12 w-[130px] items-center justify-between rounded-lg border border-gray-200 text-gray-500">
              <button onClick={() => setQty((q) => q + 1)} className="flex h-full w-10 items-center justify-center border-l border-gray-200 text-xl">+</button>
              <span className="font-medium text-black">{qty}</span>
              <button onClick={() => setQty((q) => Math.max(1, q - 1))} className="flex h-full w-10 items-center justify-center border-r border-gray-200 text-xl">−</button>
            </div>
            <button onClick={guard(() => addToCart(item, qty))} className="flex h-12 flex-1 items-center justify-center gap-2 rounded-lg bg-brand-dark text-sm font-semibold text-white transition-opacity hover:opacity-90">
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
            {gallery.map((src, i) => (
              <button
                key={i}
                onClick={() => setPickedImg(src)}
                className="flex aspect-[169/143] items-center justify-center rounded-xl bg-[#F4F4F4] p-3 transition-shadow hover:shadow"
              >
                <img src={src} alt="" className="h-full w-full object-contain" />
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
          <p className="text-right text-sm leading-7 text-[#656565]">{description}</p>
        </div>
      </div>
    </div>
  )
}
