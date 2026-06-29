import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useProducts } from '../lib/queries.js'
import ProductCard from '../components/ProductCard.jsx'
import FilterSidebar from '../components/FilterSidebar.jsx'
import FavoriteModal from '../components/FavoriteModal.jsx'

const A = '/figma-assets'

// Brand logos row (smaller cards, Figma Frame 87)
const BRANDS = [
  `${A}/huawei-seeklogo-1-2357_128.png`,
  `${A}/huawei-seeklogo-1-2357_128.png`,
  `${A}/hihonor-seeklogo-1-2357_130.png`,
  `${A}/hihonor-seeklogo-1-2357_130.png`,
  `${A}/huawei-seeklogo-1-2357_128.png`,
  `${A}/samsung-2357_137.png`,
  `${A}/anker-2357_132.png`,
  `${A}/samsung-2357_137.png`,
  `${A}/apple-2357_139.png`,
]

function SearchIcon() {
  return (
    <svg className="h-6 w-6 text-[#7C7C7C]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </svg>
  )
}

export default function ProductsPage() {
  const navigate = useNavigate()
  const [favOpen, setFavOpen] = useState(false)
  const { data: products = [], isPending, isError, error } = useProducts()

  const openProduct = (p) => navigate(`/products/${p.id}`, { state: { product: p } })

  return (
    <div className="mx-auto max-w-[1740px] px-6 py-8">
      {/* search (icon on the right, RTL) */}
      <div className="flex justify-center">
        <div dir="rtl" className="flex h-16 w-full max-w-[739px] items-center gap-2 rounded-[6px] border border-[#C0C0C0] bg-[#F9F9F9] px-6">
          <SearchIcon />
          <input
            className="h-full flex-1 bg-transparent text-right text-[20px] font-medium text-gray-800 outline-none placeholder:text-[#7C7C7C]"
            placeholder="ابحث عن منتج او مورد ..."
          />
        </div>
      </div>

      {/* brands */}
      <div dir="ltr" className="mt-9 grid grid-cols-3 gap-4 sm:grid-cols-5 lg:grid-cols-9">
        {BRANDS.map((src, i) => (
          <div key={i} className="flex aspect-[166/108] items-center justify-center rounded-[6px] border border-[#DDDDDD] bg-[#F9F9F9] px-4">
            <img src={src} alt="" className="max-h-6 max-w-[80%] object-contain" />
          </div>
        ))}
      </div>

      {/* products (left) + filters (right) — matches Figma */}
      <div className="mt-12 flex flex-col gap-12 lg:flex-row">
        <FilterSidebar />
        <div className="flex-1">
          {isPending && (
            <div className="grid grid-cols-1 gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="flex flex-col gap-4">
                  <div className="aspect-[298/238] animate-pulse rounded-[8px] bg-gray-100" />
                  <div className="h-4 w-2/3 animate-pulse self-end rounded bg-gray-100" />
                  <div className="h-9 w-full animate-pulse rounded bg-gray-100" />
                </div>
              ))}
            </div>
          )}

          {isError && (
            <p className="rounded-xl bg-red-50 p-4 text-center text-sm font-medium text-red-600">
              تعذّر تحميل المنتجات: {error?.message}
            </p>
          )}

          {!isPending && !isError && products.length === 0 && (
            <p className="rounded-xl bg-gray-50 p-8 text-center text-sm text-gray-500">لا توجد منتجات حالياً.</p>
          )}

          {!isPending && !isError && products.length > 0 && (
            <div className="grid grid-cols-1 gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {products.map((p) => (
                <ProductCard key={p.id} product={p} onFavorite={() => setFavOpen(true)} onOpen={openProduct} />
              ))}
            </div>
          )}
        </div>
      </div>

      <FavoriteModal open={favOpen} onClose={() => setFavOpen(false)} />
    </div>
  )
}
