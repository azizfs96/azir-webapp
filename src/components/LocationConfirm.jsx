import { useAddresses } from '../lib/queries.js'

const FALLBACK = 'طريق الأمير محمد بن سلمان، حي النخيل، الرياض 13315'

// Shown for cash-on-delivery: confirm the delivery location chosen earlier (top-bar address).
export default function LocationConfirm({ onConfirm, onBack }) {
  const { data: addresses = [] } = useAddresses()
  const def = addresses.find((a) => a.is_default) || addresses[0]
  const address = def?.address || def?.name || FALLBACK

  return (
    <div dir="rtl" className="min-h-screen bg-[#F7F9FB] px-6 py-12 lg:px-20">
      <div className="mx-auto max-w-[760px]">
        <button onClick={onBack} className="mb-6 flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-800">
          <span>الرجوع</span>
          <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="m9 6 6 6-6 6" /></svg>
        </button>

        <div className="rounded-2xl border border-[#BDCAC0]/30 bg-white p-8 shadow-sm">
          <h1 className="mb-2 text-right text-2xl font-bold text-[#191C1E]">تأكيد موقع التوصيل</h1>
          <p className="mb-6 text-right text-sm text-gray-500">سيتم توصيل طلبك والدفع عند الاستلام على هذا العنوان:</p>

          {/* address card */}
          <div className="flex items-center justify-end gap-3 rounded-xl border border-[#BDCAC0] bg-[#F7F9FB] p-5">
            <span className="rounded-md bg-brand-50 px-2 py-1 text-xs font-medium text-brand">العنوان الحالي</span>
            <span className="flex-1 text-right text-base font-medium text-[#191C1E]">{address}</span>
            <svg className="h-6 w-6 shrink-0 text-brand" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 21s-7-5.686-7-11a7 7 0 1 1 14 0c0 5.314-7 11-7 11Z" /><circle cx="12" cy="10" r="2.5" /></svg>
          </div>

          {/* map preview */}
          <div className="mt-5 flex h-56 flex-col items-center justify-center gap-2 rounded-xl bg-gray-100 text-gray-400">
            <svg className="h-9 w-9 text-[#6E8BD6]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 21s-7-5.686-7-11a7 7 0 1 1 14 0c0 5.314-7 11-7 11Z" /><circle cx="12" cy="10" r="2.5" /></svg>
            <span className="text-sm">موقع التوصيل على الخريطة</span>
          </div>

          <button onClick={onConfirm} className="mt-7 w-full rounded-[10px] bg-[#006C4B] py-4 text-lg font-semibold text-white transition-opacity hover:opacity-90">
            تأكيد الطلب والدفع عند الاستلام
          </button>
        </div>
      </div>
    </div>
  )
}
