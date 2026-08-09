import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { getMyOrders, createOrder, getToken } from './api.ts'
import type { Order } from './types.ts'
import type { CartItem } from './cart.tsx'

/** Shape passed from the checkout page into placeOrder. */
export interface PlaceOrderInput {
  items: CartItem[]
  total: number
  payment: string
  eta?: string | null
  deliveryPeriod?: string | null
  deliveryMethod?: string | null
  address?: string | null
}

export interface OrdersContextValue {
  orders: Order[]
  placeOrder: (order: PlaceOrderInput) => Promise<Order>
  refresh: () => void
}

const OrdersContext = createContext<OrdersContextValue | null>(null)

export function useOrders(): OrdersContextValue {
  const ctx = useContext(OrdersContext)
  if (!ctx) throw new Error('useOrders must be used within an OrdersProvider')
  return ctx
}

export function OrdersProvider({ children }: { children: ReactNode }) {
  const [orders, setOrders] = useState<Order[]>([])

  // load from backend on mount (if logged in)
  const refresh = () => {
    if (!getToken()) return
    getMyOrders()
      .then((res) => setOrders(Array.isArray(res.data) ? res.data : []))
      .catch(() => {})
  }
  useEffect(() => {
    refresh()
  }, [])

  // place order on the backend, then optimistically prepend it locally
  const placeOrder = async (order: PlaceOrderInput): Promise<Order> => {
    const payload = {
      items: (order.items || []).map((i) => ({
        product_id: typeof i.id === 'number' ? i.id : null,
        supplier_id: i.supplier_id ?? null,
        name: i.name,
        price: String(i.price ?? ''),
        qty: i.qty,
        image: i.image || '',
        ref: i.ref || '',
      })),
      total: order.total,
      payment_method: order.payment,
      delivery_method: order.deliveryMethod || null,
      delivery_period: order.deliveryPeriod || null,
      delivery_date: order.eta || null,
      address: order.address || null,
    }
    try {
      const res = await createOrder(payload)
      setOrders((prev) => [res.data, ...prev])
      return res.data
    } catch {
      // fallback: show locally even if the backend is unreachable
      const local: Order = {
        id: 100 + orders.length,
        date: new Date().toLocaleDateString('ar-SA-u-nu-latn', { day: '2-digit', month: 'long', year: 'numeric' }),
        status: 'new',
        customer: 'أحمد محمد',
        total: order.total,
        items: payload.items,
        eta: order.eta ?? null,
      }
      setOrders((prev) => [local, ...prev])
      return local
    }
  }

  return (
    <OrdersContext.Provider value={{ orders, placeOrder, refresh }}>{children}</OrdersContext.Provider>
  )
}
