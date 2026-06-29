import { useMemo, useRef, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useBrand } from '../lib/queries.js'
import ProductCard from '../components/ProductCard.jsx'
import FavoriteModal from '../components/FavoriteModal.jsx'

// Brand landing page (صفحة عرض الماركة) — a DISTINCT design from the products page:
// hero banner + category quick-nav + product sections grouped by category (horizontal rows).
export default function BrandPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [favOpen, setFavOpen] = useState(false)
  const { data, isPending, isError, error } = useBrand(id)
  const brand = data?.brand
  const products = data?.products || []
  const sectionRefs = useRef({})

  const openProduct = (p) => navigate(`/products/${p.id}`, { state: { product: p } })

  // Group the brand's products by category (the brand→product link comes from the backend).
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

  const brandName = brand?.name_ar || brand?.name || ''

  return (
    <div dir="rtl" className="min-h-screen bg-white">
      {/* ===== Hero banner ===== */}
      <div className="mx-auto max-w-[1740px] px-6 pt-8">
        {isPending ? (
          <div className="aspect-[1704/408] w-full animate-pulse rounded-[12px] bg-gray-100" />
        ) : brand?.banner ? (
          <div className="overflow-hidden rounded-[12px]">
            <img src={brand.banner} alt={brandName} className="aspect-[1704/408] w-full object-cover" />
          </div>
        ) : (
          <div className="flex aspect-[1704/408] w-full items-center justify-center rounded-[12px] bg-gradient-to-l from-[#012F1C] via-[#024d34] to-[#006C4B]">
            {brand?.logo ? (
              <img src={brand.logo} alt={brandName} className="max-h-28 max-w-[40%] object-contain brightness-0 invert" />
            ) : (
              <span className="text-5xl font-extrabold tracking-wide text-white">{brandName}</span>
            )}
          </div>
        )}
      </div>

      {/* ===== Category quick-nav (square tiles, matching the design) ===== */}
      {groups.length > 0 && (
        <div className="mx-auto max-w-[1740px] px-6 pt-8">
          <div dir="rtl" className="grid grid-cols-3 gap-5 sm:grid-cols-4 lg:grid-cols-7">
            {groups.map((g) => (
              <button
                key={g.name}
                onClick={() => scrollToCategory(g.name)}
                className="group flex flex-col items-center gap-3.5"
              >
                <span className="flex aspect-[222/142] w-full items-center justify-center overflow-hidden rounded-[10px] bg-[#F4F4F4] transition-shadow group-hover:shadow-md">
                  <img src={g.items[0]?.image} alt={g.name} className="h-full w-full object-contain p-4 transition-transform group-hover:scale-105" />
                </span>
                <span className="text-lg font-medium text-[#012F1C]">{g.name}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* ===== Loading / error / empty ===== */}
      <div className="mx-auto max-w-[1740px] px-6 py-12">
        {isPending && (
          <div className="flex flex-col gap-6">
            <div className="h-9 w-48 animate-pulse self-end rounded bg-gray-100" />
            <div className="flex gap-7 overflow-hidden">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="w-[300px] shrink-0">
                  <div className="aspect-[298/238] animate-pulse rounded-[10px] bg-gray-100" />
                  <div className="mt-4 h-4 w-2/3 animate-pulse rounded bg-gray-100" />
                  <div className="mt-3 h-9 w-full animate-pulse rounded bg-gray-100" />
                </div>
              ))}
            </div>
          </div>
        )}

        {isError && (
          <p className="rounded-xl bg-red-50 p-4 text-center text-sm font-medium text-red-600">
            تعذّر تحميل منتجات العلامة: {error?.message}
          </p>
        )}

        {!isPending && !isError && groups.length === 0 && (
          <div className="flex flex-col items-center gap-4 py-20 text-center">
            <svg className="h-16 w-16 text-gray-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4"><rect x="3" y="4" width="18" height="16" rx="2" /><path d="M3 9h18" /></svg>
            <p className="text-lg text-gray-500">لا توجد منتجات لهذه العلامة حالياً.</p>
            <button onClick={() => navigate('/products')} className="rounded-[10px] bg-brand-dark px-8 py-3 text-white">تصفّح كل المنتجات</button>
          </div>
        )}

        {/* ===== Product sections grouped by category ===== */}
        {!isPending && !isError && groups.length > 0 && (
          <div className="flex flex-col gap-16">
            {groups.map((g) => (
              <section key={g.name} ref={(el) => (sectionRefs.current[g.name] = el)}>
                {/* header: title (right) + "view all" (left) */}
                <div className="mb-7 flex items-center justify-between">
                  <h2 className="text-3xl font-bold text-[#012F1C]">{g.name}</h2>
                  {g.items.length > 4 && (
                    <button className="rounded-[8px] border border-[#D8D8D8] bg-[#EBEAEA] px-5 py-2.5 text-base font-medium text-[#012F1C] transition-colors hover:bg-[#e0dede]">
                      عرض الكل
                    </button>
                  )}
                </div>
                {/* horizontal row of product cards (design unchanged) */}
                <div className="flex gap-7 overflow-x-auto pb-3 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                  {g.items.map((p) => (
                    <div key={p.id} className="w-[300px] shrink-0">
                      <ProductCard product={p} onFavorite={() => setFavOpen(true)} onOpen={openProduct} />
                    </div>
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}
      </div>

      <FavoriteModal open={favOpen} onClose={() => setFavOpen(false)} />
    </div>
  )
}
