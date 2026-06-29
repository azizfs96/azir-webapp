import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'

export interface CartItem {
  id: number | string
  name: string
  brand?: string
  ref: string
  price: string | number
  image: string | null
  supplier: string
  qty: number
}

/** A product (UI card shape) that can be added to the cart. */
export interface AddableProduct {
  id: number | string
  title?: string
  name?: string
  brand?: string
  ref?: string
  sku?: string
  price: string | number
  image: string | null
  supplier?: string
}

export interface CartContextValue {
  items: CartItem[]
  addToCart: (product: AddableProduct, qty?: number) => void
  setQty: (id: CartItem['id'], qty: number) => void
  removeItem: (id: CartItem['id']) => void
  clear: () => void
  count: number
  subtotal: number
  num: (price: unknown) => number
}

const CartContext = createContext<CartContextValue | null>(null)

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart must be used within a CartProvider')
  return ctx
}

const num = (price: unknown): number => parseFloat(String(price ?? 0).replace(/,/g, '')) || 0

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('azir_cart') || '[]') || []
    } catch {
      return []
    }
  })
  const [toast, setToast] = useState('')

  useEffect(() => {
    localStorage.setItem('azir_cart', JSON.stringify(items))
  }, [items])

  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(''), 2500)
    return () => clearTimeout(t)
  }, [toast])

  const addToCart = (product: AddableProduct, qty = 1) => {
    setToast('تمت إضافة المنتج إلى السلة')
    setItems((prev) => {
      const existing = prev.find((i) => i.id === product.id)
      if (existing) {
        return prev.map((i) => (i.id === product.id ? { ...i, qty: i.qty + qty } : i))
      }
      return [
        ...prev,
        {
          id: product.id,
          name: product.title || product.name || '',
          brand: product.brand,
          ref: product.ref || product.sku || `AZ-${product.id}`,
          price: product.price,
          image: product.image,
          supplier: product.supplier || 'شركة التوريدات العالمية',
          qty,
        },
      ]
    })
  }

  const setQty = (id: CartItem['id'], qty: number) =>
    setItems((prev) => prev.map((i) => (i.id === id ? { ...i, qty: Math.max(1, qty) } : i)))
  const removeItem = (id: CartItem['id']) => setItems((prev) => prev.filter((i) => i.id !== id))
  const clear = () => setItems([])

  const count = items.reduce((s, i) => s + i.qty, 0)
  const subtotal = items.reduce((s, i) => s + num(i.price) * i.qty, 0)

  return (
    <CartContext.Provider value={{ items, addToCart, setQty, removeItem, clear, count, subtotal, num }}>
      {children}
      {toast && (
        <div dir="rtl" className="fixed left-1/2 top-28 z-[100] -translate-x-1/2">
          <div className="flex items-center gap-3 rounded-xl border border-[#0F8257]/20 bg-white px-6 py-3.5 text-sm font-semibold text-[#191C1E] shadow-2xl ring-1 ring-black/5">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#0F8257] text-white">
              <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="m5 12 5 5 9-10" /></svg>
            </span>
            {toast}
          </div>
        </div>
      )}
    </CartContext.Provider>
  )
}
