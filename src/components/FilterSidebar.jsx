import { useState } from 'react'

// Filter sidebar (Figma 2467:992 — Frame 212).
// RTL: title on the right + chevron on the left; each row = label (left) + checkbox (right), packed right.
const SECTIONS = [
  { title: 'الأقسام', items: ['هواتف ذكية', 'أجهزة لوحية (تابلت)', 'ملحقات وإكسسوارات', 'شواحن وبطاريات', 'ساعات'] },
  { title: 'نوع المنتج', items: ['أجهزة آيفون (iPhone)', 'أجهزة أندرويد (Android)', 'سماعات لاسلكية', 'كابلات توصيل وسريعة'] },
  { title: 'العلامة التجارية', items: ['أبل (Apple)', 'سامسونج (Samsung)', 'أنكر (Anker)', 'سوني (Sony)'] },
  { title: 'خيارات التوريد', items: ['متوفر في المخزون جاهز للشحن فوري', 'شحن مجاني للمنشآت'] },
]

function Chevron({ open }) {
  return (
    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#D9D9D9]">
      <svg className={`h-3 w-3 text-[#00331E] transition-transform ${open ? '' : '-rotate-90'}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
        <path d="m6 9 6 6 6-6" />
      </svg>
    </span>
  )
}

function CheckRow({ label }) {
  return (
    <label className="flex w-full cursor-pointer items-center justify-start gap-2">
      <input type="checkbox" className="h-5 w-5 shrink-0 cursor-pointer rounded-[3px] border border-[#BDBDBD] accent-brand-dark" />
      <span className="text-right text-[16px] text-black">{label}</span>
    </label>
  )
}

function Header({ title, open, onToggle }) {
  // title on the right, chevron on the left
  return (
    <button onClick={onToggle} className="flex w-full items-center justify-between">
      <span className="text-[20px] text-[#302E2E]">{title}</span>
      <Chevron open={open} />
    </button>
  )
}

function Section({ title, items }) {
  const [open, setOpen] = useState(true)
  return (
    <div className="border-b border-[#E2E2E2] px-5 py-5">
      <Header title={title} open={open} onToggle={() => setOpen((o) => !o)} />
      {open && (
        <div className="mt-4 flex flex-col gap-3.5">
          {items.map((label) => (
            <CheckRow key={label} label={label} />
          ))}
        </div>
      )}
    </div>
  )
}

function PriceSection() {
  const [open, setOpen] = useState(true)
  const [min, setMin] = useState(100)
  const [max, setMax] = useState(300)
  return (
    <div className="px-5 py-5">
      <Header title="السعر" open={open} onToggle={() => setOpen((o) => !o)} />
      {open && (
        <div className="mt-6">
          <div className="relative h-3 rounded-full bg-[#F6F5F5]">
            <div className="absolute h-3 rounded-full bg-[#BCBBBB]" style={{ right: `${(min / 500) * 100}%`, left: `${100 - (max / 500) * 100}%` }} />
          </div>
          <div className="mt-2 flex justify-between text-[14px] text-black">
            <span>{max}</span>
            <span>{min}</span>
          </div>
          <div className="mt-3 flex gap-3">
            <input type="range" min="0" max="500" value={min} onChange={(e) => setMin(Math.min(+e.target.value, max))} className="w-full accent-brand-dark" />
            <input type="range" min="0" max="500" value={max} onChange={(e) => setMax(Math.max(+e.target.value, min))} className="w-full accent-brand-dark" />
          </div>
        </div>
      )}
    </div>
  )
}

export default function FilterSidebar() {
  return (
    <aside dir="rtl" className="w-full shrink-0 self-start rounded-[10px] border border-[#DADADA] lg:w-[360px]">
      {SECTIONS.map((s) => (
        <Section key={s.title} title={s.title} items={s.items} />
      ))}
      <Section title="خيارات التوريد" items={['متوفر في المخزون جاهز للشحن فوري', 'شحن مجاني للمنشآت']} />
      <PriceSection />
    </aside>
  )
}
