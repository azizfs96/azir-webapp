import { useState, useEffect } from 'react'

// Add product to favorite lists (Figma node — قوائم المفضلة).
const LISTS = [
  { id: 1, name: 'ملحقات' },
  { id: 2, name: 'الأجهزة الأكثر مبيعاً للتجر' },
  { id: 3, name: 'نواقص مستودع فرع جدة' },
  { id: 4, name: 'الطلبات الشهرية الدورية' },
]

function BookmarkIcon({ filled }) {
  return (
    <svg className="h-6 w-6" viewBox="0 0 24 24" fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4-7 4V4a1 1 0 0 1 1-1Z" />
      {filled && <path d="m9 10 2 2 4-4" stroke="#fff" strokeWidth="2" fill="none" />}
    </svg>
  )
}

export default function FavoriteModal({ open, onClose }) {
  const [selected, setSelected] = useState(4)
  const [creating, setCreating] = useState(false)
  const [newName, setNewName] = useState('')

  useEffect(() => {
    if (open) {
      setSelected(4)
      setCreating(false)
      setNewName('')
    }
  }, [open])

  if (!open) return null

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 p-4" onClick={onClose}>
      <div
        dir="rtl"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[720px] overflow-hidden rounded-2xl bg-white p-7 shadow-2xl"
      >
        {/* header */}
        <div className="relative flex flex-col items-center gap-2 text-center">
          <button onClick={onClose} className="absolute left-0 top-0 flex h-7 w-7 items-center justify-center rounded-full bg-[#F2F0F0] text-gray-600 hover:text-gray-900" aria-label="إغلاق">
            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d="M6 6l12 12M18 6L6 18" /></svg>
          </button>
          <h2 className="text-2xl font-bold text-brand-darker">إضافة المنتج للقوائم المفضلة</h2>
          <p className="text-sm text-gray-500">اختر إحدى قوائمك الحالية لإضافة المنتج إليها أو أنشئ قائمة جديدة مخصصة.</p>
        </div>

        {/* lists */}
        <div className="mt-7 grid grid-cols-2 gap-4 sm:grid-cols-4">
          {LISTS.map((list) => {
            const active = selected === list.id
            return (
              <button
                key={list.id}
                dir="ltr"
                onClick={() => setSelected(list.id)}
                className={`flex flex-col items-start gap-6 rounded-xl border p-4 transition-colors ${
                  active ? 'border-2 border-brand-dark' : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <span className={active ? 'text-brand-dark' : 'text-gray-300'}>
                  <BookmarkIcon filled={active} />
                </span>
                <span dir="rtl" className={`w-full text-right text-sm font-medium ${active ? 'text-brand-darker' : 'text-gray-700'}`}>
                  {list.name}
                </span>
              </button>
            )
          })}
        </div>

        {/* create new */}
        <div className="mt-5">
          {creating ? (
            <input
              autoFocus
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="اسم القائمة الجديدة"
              className="w-full rounded-lg border border-gray-200 px-4 py-2.5 text-right text-sm outline-none focus:border-brand"
            />
          ) : (
            <button onClick={() => setCreating(true)} className="flex items-center gap-1.5 text-sm font-semibold text-brand">
              <span>إنشاء قائمة مفضلة جديدة</span>
              <span className="text-lg leading-none">+</span>
            </button>
          )}
        </div>

        {/* confirm */}
        <button
          onClick={onClose}
          className="mt-6 w-full rounded-lg bg-brand-dark py-3 text-sm font-semibold text-white transition-opacity hover:opacity-90"
        >
          اضف الان
        </button>
      </div>
    </div>
  )
}
