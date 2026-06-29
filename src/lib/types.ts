// Shared domain types for the Azir storefront (mirrors the Laravel API resources).

/** Standard envelope returned by ApiResponseClass::sendResponse on the backend. */
export interface ApiResponse<T> {
  success: boolean
  data: T
  message?: string
}

export interface Brand {
  id: number
  name_ar: string | null
  name_en: string | null
  name?: string
  logo: string | null
  banner?: string | null
}

export interface Category {
  id: number
  name_ar: string | null
  name_en: string | null
}

export interface Supplier {
  id?: number
  name?: string
}

/** Raw product shape from ProductResource. */
export interface ApiProduct {
  id: number
  image: string | null
  name_ar: string | null
  name_en: string | null
  brand?: Brand | null
  sku?: string | null
  price?: number | string | null
  supplier?: Supplier | null
  category?: Category | null
  sub_category?: Category | null
  description?: string | null
  status?: string
  [key: string]: unknown
}

/** Product mapped for the UI cards (see mapProduct in queries). */
export interface UIProduct {
  id: number
  image: string | null
  brand: string
  title: string
  price: string
  supplier: string
  categoryId: number | null
  categoryName: string
}

export interface Address {
  id: number
  name?: string | null
  address?: string | null
  is_default?: boolean
  lat?: number | string | null
  lng?: number | string | null
  [key: string]: unknown
}

export interface OrderItem {
  product_id: number | null
  name: string
  price: string
  qty: number
  image: string
  ref?: string
}

export interface Order {
  id: number
  date?: string
  status?: string
  customer?: string
  total?: number
  items?: OrderItem[]
  eta?: string | null
  delivery_date?: string | null
  [key: string]: unknown
}

export interface BrandShow {
  brand: Brand
  products: ApiProduct[]
}

export interface CreateOrderPayload {
  items: OrderItem[]
  total: number
  payment_method: string
  delivery_period?: string | null
  delivery_date?: string | null
  address?: string | null
}
