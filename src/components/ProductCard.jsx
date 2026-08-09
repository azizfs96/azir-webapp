import { useState } from 'react'
import { useCart } from '../lib/cart.jsx'
import useAccountGate from '../lib/useAccountGate.js'

// Product card (Figma 2467:992 — Frame 215). Static for now.
function HeartIcon() {
  return (
    <svg className="h-[22px] w-[22px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M12 21s-7-4.5-9.5-9A4.5 4.5 0 0 1 12 6a4.5 4.5 0 0 1 9.5 6c-2.5 4.5-9.5 9-9.5 9Z" />
    </svg>
  )
}
function CartIcon({ className = 'h-4 w-4' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <circle cx="9" cy="20" r="1.4" />
      <circle cx="18" cy="20" r="1.4" />
      <path d="M2 3h3l2.4 12.3a1 1 0 0 0 1 .8h9.2a1 1 0 0 0 1-.8L21 7H6" />
    </svg>
  )
}
function Riyal() {
  // Saudi Riyal mark
  return <span className="text-[15px] font-bold text-[#012F1C]">ر.س</span>
}

export default function ProductCard({ product, onFavorite, onOpen, onAdded }) {
  const [qty, setQty] = useState(1)
  const [fav, setFav] = useState(false)
  const { addToCart } = useCart()
  const { locked, guard } = useAccountGate()
  const p = product

  return (
    <div className="flex flex-col gap-4">
      {/* image */}
      <div className="relative aspect-[298/238] overflow-hidden rounded-[8px] bg-[#F9F9F9]">
        <img src={p.image} alt={p.title} className="h-full w-full object-contain p-2" loading="lazy" />
        <button
          onClick={guard(() => {
            setFav((v) => !v)
            onFavorite?.(p)
          })}
          className={`absolute left-3 top-4 flex h-[37px] w-[37px] items-center justify-center rounded-[7px] border border-[#E8E8E8] transition-colors ${
            fav ? 'bg-red-500 text-white' : 'bg-brand-dark text-white'
          }`}
          aria-label="المفضلة"
        >
          <HeartIcon />
        </button>
      </div>

      {/* info (right-aligned, RTL) */}
      <div dir="rtl" className="flex flex-col gap-2 text-right">
        <span className="w-full text-[16px] text-[#777777]">{p.brand}</span>
        <h3
          onClick={() => onOpen?.(p)}
          className="min-h-[62px] w-full cursor-pointer text-[20px] font-semibold leading-[31px] text-[#00331E] transition-colors hover:text-brand"
        >
          {p.title}
        </h3>

        <div className="flex w-full items-center justify-start gap-1.5">
          <span className="text-[24px] font-bold leading-9 text-[#012F1C]">{p.price}</span>
          <Riyal />
          <span className="text-[14px] font-medium text-[#C8C7C7]">/ سعر القطعة الواحدة</span>
        </div>

        <span className="w-full text-[14px] text-[#404040]">المورد: {p.supplier}</span>
      </div>

      {/* actions: stepper (right) + add-to-cart (left) */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex h-10 w-[116px] items-center justify-between rounded-[7px] border border-[#E8E8E8] text-[#8E8E8E]">
          <button onClick={() => setQty((q) => q + 1)} className="flex h-full w-9 items-center justify-center border-l border-[#E2E2E2] text-lg">+</button>
          <span className="text-[15px] font-medium text-black">{qty}</span>
          <button onClick={() => setQty((q) => Math.max(1, q - 1))} className="flex h-full w-9 items-center justify-center border-r border-[#E2E2E2] text-lg">−</button>
        </div>

        <button
          onClick={guard(() => {
            addToCart(p, qty)
            onAdded?.()
          })}
          className="flex h-10 flex-1 items-center justify-center gap-2 rounded-[8px] bg-brand-dark text-[14px] text-white transition-opacity hover:opacity-90"
        >
          اضف للسلة
          <CartIcon className="h-4 w-4" />
        </button>
      </div>
    </div>
  )
}
