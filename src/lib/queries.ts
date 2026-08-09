import { QueryClient, useQuery, useInfiniteQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  getStoreProducts,
  getStoreProduct,
  getStoreBrands,
  getStoreBrand,
  getStoreSupplier,
  getStoreCategories,
  getProfile,
  updateProfile,
  getAddresses,
  createAddress,
  setDefaultAddress,
  deleteAddress,
  type ProductFilters,
} from './api.ts'
import type { ApiProduct, Brand, UIProduct } from './types.ts'

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60_000, // 1 min fresh → fewer refetches
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
})

// ---- Products ----
function mapProduct(p: ApiProduct): UIProduct {
  return {
    id: p.id,
    image: p.image,
    brand: p.brand?.name_ar || p.brand?.name_en || '',
    title: p.name_ar || p.name_en || '',
    price: p.price != null ? Number(p.price).toLocaleString('en-US') : '—',
    supplier: p.supplier?.name || '',
    categoryId: p.category?.id ?? null,
    categoryName: p.category?.name_ar || p.category?.name_en || 'أخرى',
  }
}

// Paginated catalog — infinite scroll / "load more". The backend returns { items, meta }.
// Filters are part of the query key, so changing them refetches page 1 automatically.
export function useProductsInfinite(filters: ProductFilters = {}) {
  return useInfiniteQuery({
    queryKey: ['products', 'infinite', filters],
    queryFn: ({ pageParam }) => getStoreProducts(pageParam, filters),
    initialPageParam: 1,
    getNextPageParam: (lastPage) => {
      const m = lastPage.data?.meta
      return m && m.current_page < m.last_page ? m.current_page + 1 : undefined
    },
    select: (data) => ({
      products: data.pages.flatMap((pg) => (pg.data?.items || []).map(mapProduct)),
      total: data.pages[0]?.data?.meta?.total ?? 0,
    }),
    staleTime: 5 * 60_000,
    gcTime: 30 * 60_000,
  })
}

// Single product with supplier offers (details page). Returns the RAW ApiProduct
// so the page can read offers/description/details on top of the card fields.
export function useProduct(id: number | string | undefined) {
  return useQuery({
    queryKey: ['product', String(id)],
    queryFn: () => getStoreProduct(id as number | string),
    enabled: id != null,
    select: (res) => res.data ?? null,
    staleTime: 5 * 60_000,
  })
}

// ---- Categories (filter sidebar) ----
export function useCategories() {
  return useQuery({
    queryKey: ['categories'],
    queryFn: getStoreCategories,
    select: (res) => (Array.isArray(res.data) ? res.data : []),
    staleTime: 30 * 60_000, // categories rarely change
  })
}

// ---- Brands ----
export function useBrands() {
  return useQuery({
    queryKey: ['brands'],
    queryFn: getStoreBrands,
    select: (res) => (Array.isArray(res.data) ? res.data : []),
    staleTime: 5 * 60_000,
    gcTime: 30 * 60_000,
  })
}

// One brand landing page: { brand, products }
export function useBrand(id: number | string | undefined) {
  return useQuery({
    queryKey: ['brand', String(id)],
    queryFn: () => getStoreBrand(id as number | string),
    enabled: id != null,
    select: (res): { brand: Brand | null; products: UIProduct[] } => ({
      brand: res.data?.brand || null,
      products: Array.isArray(res.data?.products) ? res.data.products.map(mapProduct) : [],
    }),
    staleTime: 5 * 60_000,
  })
}

// Supplier profile page: { supplier, products (priced with the supplier's own offers) }
export function useSupplier(id: number | string | undefined) {
  return useQuery({
    queryKey: ['supplier', String(id)],
    queryFn: () => getStoreSupplier(id as number | string),
    enabled: id != null,
    select: (res) => ({
      supplier: res.data?.supplier || null,
      products: Array.isArray(res.data?.products) ? res.data.products.map(mapProduct) : [],
    }),
    staleTime: 5 * 60_000,
  })
}

// ---- Account profile (settings page) ----
export function useProfile() {
  return useQuery({
    queryKey: ['profile'],
    queryFn: getProfile,
    select: (res) => res.data ?? null,
  })
}

export function useUpdateProfile() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: updateProfile,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['profile'] }),
  })
}

// ---- Addresses ----
export function useAddresses({ enabled = true }: { enabled?: boolean } = {}) {
  return useQuery({
    queryKey: ['addresses'],
    queryFn: getAddresses,
    select: (res) => (Array.isArray(res.data) ? res.data : []),
    enabled,
  })
}

export function useCreateAddress() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (formData: FormData) => createAddress(formData),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['addresses'] }),
  })
}

export function useSetDefaultAddress() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: number | string) => setDefaultAddress(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['addresses'] }),
  })
}

export function useDeleteAddress() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: number | string) => deleteAddress(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['addresses'] }),
  })
}
