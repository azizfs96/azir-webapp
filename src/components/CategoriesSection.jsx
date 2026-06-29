import { useEffect, useState } from 'react'
import { getStoreCategories } from '../lib/api.js'
import SectionHeader from './SectionHeader.jsx'

const TINTS = ['bg-tint-cream', 'bg-tint-lime', 'bg-tint-mist', 'bg-tint-butter', 'bg-tint-pink', 'bg-tint-aqua']

// Live categories from the backend (GET /stores/categories).
export default function CategoriesSection({ onSelect }) {
  const [categories, setCategories] = useState([])
  const [status, setStatus] = useState('loading')
  const [error, setError] = useState('')

  useEffect(() => {
    let alive = true
    getStoreCategories()
      .then((res) => {
        if (!alive) return
        setCategories(Array.isArray(res.data) ? res.data : [])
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
      <SectionHeader title="تصفح حسب الفئة" />

      {status === 'loading' && (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-24 animate-pulse rounded-2xl bg-gray-100" />
          ))}
        </div>
      )}

      {status === 'error' && (
        <p className="rounded-xl bg-red-50 p-4 text-center text-sm font-medium text-red-600">
          تعذّر تحميل الفئات: {error}
        </p>
      )}

      {status === 'ready' && (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-6">
          {categories.map((c, i) => (
            <button
              key={c.id}
              onClick={() => onSelect?.(c)}
              className={`flex h-24 items-center justify-center rounded-2xl ${TINTS[i % TINTS.length]} p-4 text-center text-base font-semibold text-brand-darker transition-transform hover:-translate-y-1`}
            >
              {c.name_ar || c.name_en}
            </button>
          ))}
        </div>
      )}
    </section>
  )
}
