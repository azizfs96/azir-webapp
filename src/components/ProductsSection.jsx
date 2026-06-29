import { useEffect, useState } from 'react'
import { getStoreProducts } from '../lib/api.js'
import SectionHeader from './SectionHeader.jsx'

// Live products from the backend (GET /stores/products).
export default function ProductsSection() {
  const [products, setProducts] = useState([])
  const [status, setStatus] = useState('loading') // loading | ready | error
  const [error, setError] = useState('')

  useEffect(() => {
    let alive = true
    getStoreProducts()
      .then((res) => {
        if (!alive) return
        setProducts(Array.isArray(res.data) ? res.data : [])
        setStatus('ready')
      })
      .catch((e) => {
        if (!alive) return
        setError(e.message)
        setStatus('error')
      })
    return () => {
      alive = false
    }
  }, [])

  return (
    <section className="mx-auto max-w-7xl px-4 py-10">
      <SectionHeader title="المنتجات" />

      {status === 'loading' && (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="aspect-[3/4] animate-pulse rounded-2xl bg-gray-100" />
          ))}
        </div>
      )}

      {status === 'error' && (
        <p className="rounded-xl bg-red-50 p-4 text-center text-sm font-medium text-red-600">
          تعذّر تحميل المنتجات: {error}
        </p>
      )}

      {status === 'ready' && products.length === 0 && (
        <p className="rounded-xl bg-gray-50 p-6 text-center text-sm text-gray-500">
          لا توجد منتجات حالياً.
        </p>
      )}

      {status === 'ready' && products.length > 0 && (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {products.map((p) => (
            <article
              key={p.id}
              className="group overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm transition-shadow hover:shadow-md"
            >
              <div className="aspect-square overflow-hidden bg-gray-50">
                <img
                  src={p.image}
                  alt={p.name_ar || p.name_en}
                  className="h-full w-full object-contain p-3 transition-transform group-hover:scale-105"
                  loading="lazy"
                />
              </div>
              <div className="flex flex-col gap-1 p-3 text-right">
                {p.brand?.name_ar && (
                  <span className="text-xs text-brand">{p.brand.name_ar}</span>
                )}
                <h3 className="line-clamp-2 text-sm font-semibold text-gray-900">
                  {p.name_ar || p.name_en}
                </h3>
                {p.sku && <span className="text-xs text-gray-400">SKU: {p.sku}</span>}
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  )
}
