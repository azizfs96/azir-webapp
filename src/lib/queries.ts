import { QueryClient, useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  getStoreProducts,
  getStoreBrands,
  getStoreBrand,
  getAddresses,
  createAddress,
  setDefaultAddress,
  deleteAddress,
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

export function useProducts() {
  return useQuery({
    queryKey: ['products'],
    queryFn: getStoreProducts,
    select: (res) => (Array.isArray(res.data) ? res.data.map(mapProduct) : []),
    staleTime: 5 * 60_000, // products rarely change → 5 min cache, no refetch on revisit
    gcTime: 30 * 60_000, // keep in memory 30 min so cart→products is instant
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
