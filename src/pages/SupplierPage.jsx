import { useMemo, useRef, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useSupplier } from '../lib/queries.js'
import ProductCard from '../components/ProductCard.jsx'
import FavoriteModal from '../components/FavoriteModal.jsx'

// Supplier profile page (بروفايل المورد — Figma 2661:635).
// RTL layout: banner → avatar+name (right side) → category tiles → promo banner → sections by category.

// Subtle arabesque-style pattern for the banner (brand green, no external asset needed).
const PATTERN = `url("data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns='http://www.w3.org/2000/svg' width='80' height='80' viewBox='0 0 80 80'><g fill='none' stroke='%23ffffff' stroke-opacity='0.08' stroke-width='2'><path d='M0 40h80M40 0v80'/><circle cx='40' cy='40' r='24'/><path d='M40 16l24 24-24 24-24-24z'/></g></svg>`,
)}")`

export default function SupplierPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [favOpen, setFavOpen] = useState(false)
  const { data, isPending, isError, error } = useSupplier(id)
  const supplier = data?.supplier
  const products = data?.products || []
  const sectionRefs = useRef({})

  const openProduct = (p) => navigate(`/products/${p.id}`, { state: { product: p } })

  // group products by category (RTL sections like the design)
  const groups = useMemo(() => {
    const map = new Map()
    for (const p of products) {
      const key = p.categoryName || 'أخرى'
      if (!map.has(key)) map.set(key, [])
      map.get(key).push(p)
    }
    return [...map.entries()].map(([name, items]) => ({ name, items }))
  }, [products])

  const scrollToCategory = (name) => {
    sectionRefs.current[name]?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const name = supplier?.name || ''

  return (
    <div dir="rtl" className="min-h-screen bg-white">
      <div className="mx-auto max-w-[1740px] px-6 pt-8">
        {/* ===== Banner (supplier's uploaded banner; green pattern fallback, 1704×408) ===== */}
        <div className="relative">
          {supplier?.banner ? (
            <img
              src={supplier.banner}
              alt={name}
              className="aspect-[1704/408] w-full rounded-[4px] border border-[#DDDDDD] object-cover"
            />
          ) : (
            <div
              className="aspect-[1704/408] w-full rounded-[4px] border border-[#DDDDDD] bg-[#0F5C40]"
              style={{ backgroundImage: PATTERN }}
            />
          )}

          {/* avatar + name — anchored to the RIGHT edge (Figma: left:1530/1920 ⇒ right side), overlapping the banner bottom */}
          <div className="absolute -bottom-[150px] right-8 flex w-[160px] flex-col items-center gap-3.5 sm:right-16 sm:w-[200px] lg:right-24 lg:w-[227px]">
            <div className="flex aspect-[227/220] w-full items-center justify-center overflow-hidden rounded-full border-4 border-white bg-[#E5E5E5] shadow-md">
              {isPending ? (
                <div className="h-full w-full animate-pulse bg-gray-200" />
              ) : supplier?.image ? (
                <img src={supplier.image} alt={name} className="h-full w-full object-cover" />
              ) : (
                <svg className="h-20 w-20 text-gray-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4 4-6 8-6s8 2 8 6" /></svg>
              )}
            </div>
            <h1 className="w-full text-center text-[32px] font-semibold leading-[48px] text-black">{name}</h1>
          </div>
        </div>

        {/* spacer for the overlapping avatar block */}
        <div className="h-[170px]" />

        {/* ===== Category tiles (square, first from the RIGHT) ===== */}
        {groups.length > 0 && (
          <div dir="rtl" className="grid grid-cols-3 gap-5 sm:grid-cols-4 lg:grid-cols-7">
            {groups.map((g) => (
              <button key={g.name} onClick={() => scrollToCategory(g.name)} className="group flex flex-col items-center gap-3.5">
                <span className="flex aspect-[222/142] w-full items-center justify-center overflow-hidden rounded-[7px] bg-[#F4F4F4] transition-shadow group-hover:shadow-md">
                  <img src={g.items[0]?.image} alt={g.name} className="h-full w-full object-contain p-4 transition-transform group-hover:scale-105" />
                </span>
                <span className="text-[21px] font-medium leading-8 text-[#012F1C]">{g.name}</span>
              </button>
            ))}
          </div>
        )}

        {/* ===== Promo banner (1704×528, grey, hero text on the LEFT like the design) ===== */}
        <div className="relative mt-12 overflow-hidden rounded-[10px] bg-[#E9E9E9]">
          {/* dir=ltr pins the text block to the physical LEFT (Figma: frame at left:43px) */}
          <div dir="ltr" className="flex aspect-[1704/528] w-full items-center">
            <div dir="rtl" className="flex w-full flex-col items-center gap-8 px-8 lg:w-[46%] lg:px-12">
              <div className="flex flex-col items-center gap-3.5 text-center">
                <h2 className="text-3xl font-bold leading-snug text-[#012F1C] sm:text-5xl lg:text-[64px] lg:leading-[97px]">
                  شامل. موثوق. بين يديك.
                </h2>
                <p className="max-w-[611px] text-sm font-medium leading-6 text-[#012F1C] sm:text-lg lg:text-[20px] lg:leading-[30px]">
                  اكتشف أكبر منصة للإلكترونيات، من الهواتف الذكية وحتى الملحقات الدقيقة. آلاف المنتجات من موردين معتمدين في مكان واحد.
                </p>
              </div>
              <button
                onClick={() => scrollToCategory(groups[0]?.name)}
                className="rounded-[4px] bg-[#0A7D50] px-12 py-3.5 text-[20px] font-medium text-white transition-opacity hover:opacity-90"
              >
                ابدأ التداول الآن
              </button>
            </div>
          </div>
          {/* dots — bottom center */}
          <div dir="ltr" className="absolute bottom-5 left-1/2 flex -translate-x-1/2 gap-3">
            {[0, 1, 2].map((i) => (
              <span key={i} className="h-[18px] w-[18px] rounded-full bg-white" />
            ))}
            <span className="h-[18px] w-[18px] rounded-full bg-[#0A7D50]" />
          </div>
        </div>

        {/* ===== States ===== */}
        <div className="py-12">
          {isPending && (
            <div className="flex flex-col gap-6">
              <div className="h-10 w-52 animate-pulse self-start rounded bg-gray-100" />
              <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div key={i}>
                    <div className="aspect-[370/296] animate-pulse rounded-[10px] bg-gray-100" />
                    <div className="mt-4 h-5 w-2/3 animate-pulse rounded bg-gray-100" />
                    <div className="mt-3 h-10 w-full animate-pulse rounded bg-gray-100" />
                  </div>
                ))}
              </div>
            </div>
          )}

          {isError && (
            <p className="rounded-xl bg-red-50 p-4 text-center text-sm font-medium text-red-600">
              تعذّر تحميل صفحة المورد: {error?.message}
            </p>
          )}

          {!isPending && !isError && groups.length === 0 && (
            <div className="flex flex-col items-center gap-4 py-16 text-center">
              <svg className="h-16 w-16 text-gray-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4"><rect x="3" y="4" width="18" height="16" rx="2" /><path d="M3 9h18" /></svg>
              <p className="text-lg text-gray-500">لا توجد منتجات لهذا المورد حالياً.</p>
              <button onClick={() => navigate('/products')} className="rounded-[10px] bg-brand-dark px-8 py-3 text-white">تصفّح كل المنتجات</button>
            </div>
          )}

          {/* ===== Sections by category — title RIGHT, "عرض الكل" LEFT ===== */}
          {!isPending && !isError && groups.length > 0 && (
            <div className="flex flex-col gap-20">
              {groups.map((g) => (
                <section key={g.name} ref={(el) => (sectionRefs.current[g.name] = el)}>
                  <div className="mb-12 flex items-center justify-between">
                    <h2 className="text-[36px] font-bold leading-[54px] text-[#012F1C]">{g.name}</h2>
                    <button onClick={() => navigate('/products')} className="text-[24px] font-medium leading-9 text-[#012F1C] hover:underline">
                      عرض الكل
                    </button>
                  </div>
                  <div className="grid grid-cols-1 gap-x-10 gap-y-14 sm:grid-cols-2 lg:grid-cols-4">
                    {g.items.slice(0, 4).map((p) => (
                      <ProductCard key={p.id} product={p} onFavorite={() => setFavOpen(true)} onOpen={openProduct} />
                    ))}
                  </div>
                </section>
              ))}
            </div>
          )}
        </div>
      </div>

      <FavoriteModal open={favOpen} onClose={() => setFavOpen(false)} />
    </div>
  )
}
