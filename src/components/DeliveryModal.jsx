import { useState } from 'react'
import { useAddresses, useSetDefaultAddress } from '../lib/queries.js'
import AddLocationModal from './AddLocationModal.jsx'

function PinIcon({ className = 'h-5 w-5' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M12 21s-7-5.686-7-11a7 7 0 1 1 14 0c0 5.314-7 11-7 11Z" />
      <circle cx="12" cy="10" r="2.5" />
    </svg>
  )
}

export default function DeliveryModal({ open, onClose }) {
  const [addOpen, setAddOpen] = useState(false)
  const { data: addresses = [], isPending, isError, error } = useAddresses({ enabled: open })
  const setDefault = useSetDefaultAddress()

  if (!open) return null

  const current = addresses.find((a) => a.is_default) || addresses[0]
  const choose = (a) => setDefault.mutate(a.id)

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={onClose}>
        <div
          dir="rtl"
          onClick={(e) => e.stopPropagation()}
          className="flex max-h-[88vh] w-full max-w-[640px] flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
        >
          {/* header */}
          <div className="flex items-center justify-between px-7 pt-6">
            <button onClick={onClose} className="flex h-7 w-7 items-center justify-center rounded-full bg-gray-100 text-gray-500 hover:text-gray-800" aria-label="إغلاق">
              <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M6 6l12 12M18 6L6 18" /></svg>
            </button>
            <h2 className="text-2xl font-bold text-brand-darker">التوصيل إلى</h2>
          </div>

          <div className="flex flex-col gap-4 overflow-y-auto px-7 py-5">
            {/* add new */}
            <div>
              <button
                onClick={() => setAddOpen(true)}
                className="flex items-center gap-2 rounded-lg bg-brand-dark px-4 py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-90"
              >
                <PinIcon className="h-4 w-4" />
                اضافة موقع جديد
              </button>
            </div>

            {isPending && <div className="h-16 animate-pulse rounded-xl bg-gray-100" />}
            {isError && (
              <p className="rounded-xl bg-red-50 p-3 text-center text-sm font-medium text-red-600">{error?.message}</p>
            )}

            {!isPending && !isError && current && (
              <div className="flex items-center justify-between gap-3 rounded-xl border border-gray-200 p-4">
                <div className="flex items-center gap-3">
                  <PinIcon className="h-5 w-5 text-brand" />
                  <span className="text-sm text-gray-800">{current.address || current.name}</span>
                </div>
                <span className="shrink-0 rounded-md bg-brand-50 px-2 py-1 text-xs font-medium text-brand">العنوان الحالي</span>
              </div>
            )}

            {/* other saved addresses */}
            {!isPending && !isError &&
              addresses
                .filter((a) => !a.is_default && a.id !== current?.id)
                .map((a) => (
                  <button
                    key={a.id}
                    onClick={() => choose(a)}
                    className="flex items-center gap-3 rounded-xl border border-gray-100 p-4 text-right transition-colors hover:border-brand"
                  >
                    <PinIcon className="h-5 w-5 text-gray-400" />
                    <span className="text-sm text-gray-700">{a.address || a.name}</span>
                  </button>
                ))}

            {/* map placeholder / empty hint */}
            <div className="flex h-72 flex-col items-center justify-center gap-2 rounded-xl bg-gray-100 text-gray-400">
              <PinIcon className="h-9 w-9 text-[#6E8BD6]" />
              <span className="text-sm">حدد عنوان علي الخريطة</span>
            </div>
          </div>
        </div>
      </div>

      <AddLocationModal open={addOpen} onClose={() => setAddOpen(false)} />
    </>
  )
}
