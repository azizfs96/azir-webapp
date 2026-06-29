import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import SectionHeader from './SectionHeader.jsx'
import { useBrands } from '../lib/queries.js'

// Cards per page: 6 on desktop (≥640px), 3 on mobile — matches the original grid.
function usePerPage() {
  const get = () => (typeof window !== 'undefined' && window.matchMedia('(min-width:640px)').matches ? 6 : 3)
  const [n, setN] = useState(get)
  useEffect(() => {
    const mq = window.matchMedia('(min-width:640px)')
    const on = () => setN(get())
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])
  return n
}

const A = '/figma-assets'
// Static fallback — shown only while loading or if no brands exist in the backend.
const FALLBACK = [
  { id: 'f1', name: 'HUAWEI', img: `${A}/huawei-seeklogo-1-2357_128.png` },
  { id: 'f2', name: 'HONOR', img: `${A}/hihonor-seeklogo-1-2357_130.png` },
  { id: 'f3', name: 'ANKER', img: `${A}/anker-2357_132.png` },
  { id: 'f4', name: 'SAMSUNG', img: `${A}/samsung-2357_137.png` },
  { id: 'f5', name: 'SAMSUNG', img: `${A}/samsung-2357_137.png` },
  { id: 'f6', name: 'APPLE', img: `${A}/apple-2357_139.png` },
]

// Single brand card — falls back to the brand name if the logo image fails to load.
// Clickable when it's a real backend brand (numeric id) → opens the brand page.
function BrandCard({ brand, onOpen }) {
  const [broken, setBroken] = useState(false)
  const clickable = typeof brand.id === 'number'
  return (
    <div
      onClick={clickable ? () => onOpen(brand.id) : undefined}
      role={clickable ? 'button' : undefined}
      className={`flex aspect-[259/174] items-center justify-center rounded-[10px] border border-[#DDDDDD] bg-[#F9F9F9] px-6 transition-shadow hover:shadow-md ${clickable ? 'cursor-pointer' : ''}`}
    >
      {brand.img && !broken ? (
        <img
          src={brand.img}
          alt={brand.name}
          className="max-h-9 max-w-[80%] object-contain"
          onError={() => setBroken(true)}
        />
      ) : (
        <span className="text-lg font-semibold tracking-wide text-gray-800">{brand.name}</span>
      )}
    </div>
  )
}

// "Shop by global brand" — carousel of brand logo cards (logos come from the backend /admins/brands).
export default function BrandStrip() {
  const { data: brands = [], isPending } = useBrands()
  const perPage = usePerPage()
  const [page, setPage] = useState(0)
  const navigate = useNavigate()
  const openBrand = (id) => navigate(`/brands/${id}`)

  // Map backend brands to the card shape.
  // While the request is in flight we render skeletons (NOT the static list) to avoid
  // a flash of the old logos that then swap for the real ones. The static list is only
  // a last-resort fallback when the backend genuinely returns no brands.
  const list = brands.length
    ? brands.map((b) => ({ id: b.id, name: b.name_en || b.name_ar || b.name || '', img: b.logo }))
    : isPending
      ? []
      : FALLBACK

  // Split into pages of `perPage` cards.
  const pages = []
  for (let i = 0; i < list.length; i += perPage) pages.push(list.slice(i, i + perPage))
  const pageCount = pages.length

  const viewportRef = useRef(null)
  const pageRefs = useRef([])

  // Derive the active page from the scroll position (works in both LTR & RTL).
  const onScroll = () => {
    const vp = viewportRef.current
    if (!vp) return
    const vpLeft = vp.getBoundingClientRect().left
    let best = 0
    let bestDist = Infinity
    pageRefs.current.forEach((el, i) => {
      if (!el) return
      const d = Math.abs(el.getBoundingClientRect().left - vpLeft)
      if (d < bestDist) {
        bestDist = d
        best = i
      }
    })
    setPage(best)
  }

  // Smoothly bring a page into view (scrollIntoView handles RTL direction for us).
  const goTo = (i) => {
    pageRefs.current[i]?.scrollIntoView({ behavior: 'smooth', inline: 'start', block: 'nearest' })
  }

  return (
    <section className="mx-auto max-w-7xl px-4 py-10">
      <SectionHeader title="تسوق حسب العلامة التجارية العالمية" />

      {/* loading skeletons — same card size, no flash of old logos */}
      {isPending ? (
        <div dir="rtl" className="grid grid-cols-3 gap-4 sm:grid-cols-6">
          {Array.from({ length: perPage }).map((_, i) => (
            <div key={i} className="aspect-[259/174] animate-pulse rounded-[10px] border border-[#DDDDDD] bg-[#F2F2F2]" />
          ))}
        </div>
      ) : (
        /* carousel viewport — native scroll-snap (swipeable, no transform) */
        <div
          ref={viewportRef}
          onScroll={onScroll}
          dir="rtl"
          className="flex snap-x snap-mandatory overflow-x-auto scroll-smooth [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {pages.map((p, pi) => (
            <div
              key={pi}
              ref={(el) => (pageRefs.current[pi] = el)}
              className="grid w-full shrink-0 snap-start grid-cols-3 gap-4 pb-1 sm:grid-cols-6"
            >
              {p.map((brand) => (
                <BrandCard key={brand.id} brand={brand} onOpen={openBrand} />
              ))}
            </div>
          ))}
        </div>
      )}

      {/* dots — one per page, active reflects current page, clickable */}
      {!isPending && pageCount > 1 && (
        <div className="mt-5 flex justify-center gap-2">
          {pages.map((_, i) => (
            <button
              key={i}
              onClick={() => goTo(i)}
              aria-label={`الصفحة ${i + 1}`}
              className={`h-2 rounded-full transition-all ${i === page ? 'w-6 bg-brand' : 'w-2 bg-gray-300 hover:bg-gray-400'}`}
            />
          ))}
        </div>
      )}
    </section>
  )
}
