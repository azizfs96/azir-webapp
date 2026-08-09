// Tiny typed API client for the Laravel backend (wbl-web).
// Override the base URL with VITE_API_URL in a .env file if needed.
import type {
  ApiResponse,
  ApiProduct,
  Brand,
  BrandShow,
  Category,
  Address,
  Order,
  CreateOrderPayload,
  ProductsPage,
  Supplier,
} from './types.ts'

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1'

const TOKEN_KEY = 'azir_store_token'

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY)
}
export function setToken(token: string | null | undefined): void {
  if (token) localStorage.setItem(TOKEN_KEY, token)
}
export function clearToken(): void {
  localStorage.removeItem(TOKEN_KEY)
}

interface RequestOptions {
  method?: string
  body?: unknown
  auth?: boolean
}

/** Pull the first Laravel validation message out of an error envelope, if any. */
function firstValidationMessage(data: { data?: unknown }): string | null {
  if (data.data && typeof data.data === 'object') {
    const first = Object.values(data.data as Record<string, unknown>).flat()[0]
    return typeof first === 'string' ? first : null
  }
  return null
}

async function parseOrThrow<T>(res: Response): Promise<ApiResponse<T>> {
  let data: Partial<ApiResponse<T>> & { data?: unknown } = {}
  try {
    data = await res.json()
  } catch {
    /* non-JSON response */
  }
  if (!res.ok || data.success === false) {
    throw new Error(firstValidationMessage(data) || data.message || 'حدث خطأ، حاول مرة أخرى.')
  }
  return data as ApiResponse<T>
}

async function request<T>(path: string, { method = 'GET', body, auth = false }: RequestOptions = {}): Promise<ApiResponse<T>> {
  const headers: Record<string, string> = { Accept: 'application/json' }
  if (body) headers['Content-Type'] = 'application/json'
  if (auth) {
    const token = getToken()
    if (token) headers.Authorization = `Bearer ${token}`
  }

  let res: Response
  try {
    res = await fetch(`${BASE_URL}${path}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    })
  } catch {
    throw new Error('تعذّر الاتصال بالخادم. تأكد أن الباكاند يعمل.')
  }

  if (res.status === 401) {
    clearToken()
    throw new Error('انتهت الجلسة، سجّل الدخول من جديد.')
  }

  return parseOrThrow<T>(res)
}

async function post<T>(path: string, body: unknown): Promise<ApiResponse<T>> {
  let res: Response
  try {
    res = await fetch(`${BASE_URL}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(body),
    })
  } catch {
    throw new Error('تعذّر الاتصال بالخادم. تأكد أن الباكاند يعمل.')
  }
  return parseOrThrow<T>(res)
}

// multipart/form-data POST (for file uploads), with auth
async function postForm<T>(path: string, formData: FormData): Promise<ApiResponse<T>> {
  const headers: Record<string, string> = { Accept: 'application/json' }
  const token = getToken()
  if (token) headers.Authorization = `Bearer ${token}`

  let res: Response
  try {
    res = await fetch(`${BASE_URL}${path}`, { method: 'POST', headers, body: formData })
  } catch {
    throw new Error('تعذّر الاتصال بالخادم. تأكد أن الباكاند يعمل.')
  }
  return parseOrThrow<T>(res)
}

// Merchant (store) OTP login
export function sendStoreOtp(mobile: string) {
  return post<unknown>('/stores/send-otp', { mobile })
}
export function verifyStoreOtp(mobile: string, code: string) {
  return post<{ token?: string }>('/stores/verify-otp', { mobile, code })
}

// Authenticated store data
export function getStoreCategories() {
  return request<Category[]>('/stores/categories', { auth: true })
}
export interface ProductFilters {
  search?: string
  categories?: (number | string)[]
  brands?: (number | string)[]
  minPrice?: number | null
  maxPrice?: number | null
}

export function getStoreProducts(page = 1, filters: ProductFilters = {}) {
  const params = new URLSearchParams({ page: String(page) })
  if (filters.search) params.set('search', filters.search)
  if (filters.categories?.length) params.set('categories', filters.categories.join(','))
  if (filters.brands?.length) params.set('brands', filters.brands.join(','))
  if (filters.minPrice != null) params.set('min_price', String(filters.minPrice))
  if (filters.maxPrice != null) params.set('max_price', String(filters.maxPrice))
  return request<ProductsPage>(`/stores/products?${params}`, { auth: true })
}
export function getStoreProduct(id: number | string) {
  return request<ApiProduct>(`/stores/products/${id}`, { auth: true })
}
export function getStoreBrands() {
  return request<Brand[]>('/stores/brands', { auth: true })
}
export function getStoreBrand(id: number | string) {
  return request<BrandShow>(`/stores/brands/${id}`, { auth: true })
}
export function getStoreSupplier(id: number | string) {
  return request<{ supplier: Supplier & { image?: string; description?: string | null }; products: ApiProduct[] }>(
    `/stores/suppliers/${id}`,
    { auth: true },
  )
}
export function getCategoryProducts(categoryId: number | string) {
  return request<ApiProduct[]>(`/stores/category/${categoryId}/products`, { auth: true })
}

// Placed orders
export function getMyOrders() {
  return request<Order[]>('/stores/my-orders', { auth: true })
}
export function createOrder(payload: CreateOrderPayload) {
  return request<Order>('/stores/my-orders', { method: 'POST', body: payload, auth: true })
}

// Account-settings profile
export interface StoreProfile {
  id: number
  profile_completed: boolean
  /** true when name is still empty — optional reminder to fill account settings */
  needs_profile_details?: boolean
  name: string | null
  email: string | null
  mobile: string | null
  job_title: string | null
  whatsapp: string | null
  preferred_language: 'ar' | 'en'
  company: string | null
  company_name: string | null
  company_email: string | null
  company_type: string | null
  company_size: string | null
  monthly_purchases: 'small' | 'medium' | 'large' | null
}
export function getProfile() {
  return request<StoreProfile>('/stores/profile', { auth: true })
}
export function updateProfile(payload: Partial<StoreProfile>) {
  return request<StoreProfile>('/stores/profile', { method: 'PUT', body: payload, auth: true })
}

// Delivery addresses
export function getAddresses() {
  return request<Address[]>('/stores/addresses', { auth: true })
}
export function createAddress(formData: FormData) {
  return postForm<Address>('/stores/addresses', formData)
}
export function setDefaultAddress(id: number | string) {
  return request<Address>(`/stores/addresses/${id}/default`, { method: 'POST', auth: true })
}
export function deleteAddress(id: number | string) {
  return request<unknown>(`/stores/addresses/${id}`, { method: 'DELETE', auth: true })
}
