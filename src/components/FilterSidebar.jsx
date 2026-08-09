import { useState } from 'react'
import { useCategories, useBrands } from '../lib/queries.js'

// Filter sidebar (Figma 2467:992 — Frame 212). Controlled: real categories/brands + working price range.
// RTL: title on the right + chevron on the left; each row = label (left) + checkbox (right), packed right.

const PRICE_MAX = 10000

// Static design rows (no backend concept behind them yet) — kept for design parity.
const TYPE_ITEMS = ['أجهزة آيفون (iPhone)', 'أجهزة أندرويد (Android)', 'سماعات لاسلكية', 'كابلات توصيل وسريعة']
const SUPPLY_ITEMS = ['متوفر في المخزون جاهز للشحن فوري', 'شحن مجاني للمنشآت']

function Chevron({ open }) {
  return (
    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#D9D9D9]">
      <svg className={`h-3 w-3 text-[#00331E] transition-transform ${open ? '' : '-rotate-90'}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
        <path d="m6 9 6 6 6-6" />
      </svg>
    </span>
  )
}

function CheckRow({ label, checked, onChange }) {
  return (
    <label className="flex w-full cursor-pointer items-center justify-start gap-2">
      <input
        type="checkbox"
        checked={checked ?? false}
        onChange={onChange || (() => {})}
        className="h-5 w-5 shrink-0 cursor-pointer rounded-[3px] border border-[#BDBDBD] accent-brand-dark"
      />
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

function Section({ title, children }) {
  const [open, setOpen] = useState(true)
  return (
    <div className="border-b border-[#E2E2E2] px-5 py-5">
      <Header title={title} open={open} onToggle={() => setOpen((o) => !o)} />
      {open && <div className="mt-4 flex flex-col gap-3.5">{children}</div>}
    </div>
  )
}

function PriceSection({ value, onChange }) {
  const [open, setOpen] = useState(true)
  const min = value.min ?? 0
  const max = value.max ?? PRICE_MAX
  return (
    <div className="px-5 py-5">
      <Header title="السعر" open={open} onToggle={() => setOpen((o) => !o)} />
      {open && (
        <div className="mt-6">
          <div className="relative h-3 rounded-full bg-[#F6F5F5]">
            <div className="absolute h-3 rounded-full bg-[#BCBBBB]" style={{ right: `${(min / PRICE_MAX) * 100}%`, left: `${100 - (max / PRICE_MAX) * 100}%` }} />
          </div>
          <div className="mt-2 flex justify-between text-[14px] text-black">
            <span>{max.toLocaleString('en-US')}</span>
            <span>{min.toLocaleString('en-US')}</span>
          </div>
          <div className="mt-3 flex gap-3">
            <input
              type="range"
              min="0"
              max={PRICE_MAX}
              step="50"
              value={min}
              onChange={(e) => onChange({ min: Math.min(+e.target.value, max), max: value.max })}
              className="w-full accent-brand-dark"
            />
            <input
              type="range"
              min="0"
              max={PRICE_MAX}
              step="50"
              value={max}
              onChange={(e) => onChange({ min: value.min, max: Math.max(+e.target.value, min) })}
              className="w-full accent-brand-dark"
            />
          </div>
        </div>
      )}
    </div>
  )
}

/**
 * Controlled filter sidebar.
 * value: { categories: number[], brands: number[], price: { min: number|null, max: number|null } }
 */
export default function FilterSidebar({ value, onChange }) {
  const { data: categories = [] } = useCategories()
  const { data: brands = [] } = useBrands()

  const toggle = (key, id) => {
    const list = value[key]
    onChange({ ...value, [key]: list.includes(id) ? list.filter((x) => x !== id) : [...list, id] })
  }

  return (
    <aside dir="rtl" className="w-full shrink-0 self-start rounded-[10px] border border-[#DADADA] lg:w-[360px]">
      {/* الأقسام — real backend categories */}
      <Section title="الأقسام">
        {categories.map((c) => (
          <CheckRow
            key={c.id}
            label={c.name_ar || c.name_en}
            checked={value.categories.includes(c.id)}
            onChange={() => toggle('categories', c.id)}
          />
        ))}
      </Section>

      {/* نوع المنتج — design rows (no backend mapping yet) */}
      <Section title="نوع المنتج">
        {TYPE_ITEMS.map((label) => (
          <CheckRow key={label} label={label} />
        ))}
      </Section>

      {/* العلامة التجارية — real backend brands */}
      <Section title="العلامة التجارية">
        {brands.map((b) => (
          <CheckRow
            key={b.id}
            label={b.name_ar || b.name_en || b.name}
            checked={value.brands.includes(b.id)}
            onChange={() => toggle('brands', b.id)}
          />
        ))}
      </Section>

      {/* خيارات التوريد — design rows */}
      <Section title="خيارات التوريد">
        {SUPPLY_ITEMS.map((label) => (
          <CheckRow key={label} label={label} />
        ))}
      </Section>

      <PriceSection value={value.price} onChange={(price) => onChange({ ...value, price })} />
    </aside>
  )
}
