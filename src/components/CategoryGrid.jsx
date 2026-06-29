import SectionHeader from './SectionHeader.jsx'

const A = '/figma-assets'
// All cards share the same size (328×210 box + label below). Row 1 has 5, row 2 has 2.
const ROW1 = [
  { label: 'سماعات', tint: 'bg-tint-cream', img: `${A}/image-49-2357_204.png` },
  { label: 'ساعات', tint: 'bg-tint-lime', img: `${A}/image-46-2357_161.png` },
  { label: 'شواحن', tint: 'bg-tint-mist', img: `${A}/Gemini-Generated-Image-lzjiclzjiclzjicl--2357_169.png` },
  { label: 'تابلت', tint: 'bg-tint-butter', img: `${A}/image-45-2357_177.png` },
  { label: 'جوالات', tint: 'bg-tint-pink', img: `${A}/image-14-2357_185.png` },
]
const ROW2 = [
  { label: 'اخرى', tint: 'bg-tint-pink', img: `${A}/image-14-2357_195.png` },
  { label: 'حماية', tint: 'bg-tint-aqua', img: `${A}/image-47-2476_771.png` },
]

function Tile({ cat }) {
  return (
    <button className="group flex flex-col items-center gap-5">
      <div
        className={`flex aspect-[328/210] w-full items-center justify-center overflow-hidden rounded-[10px] ${cat.tint}`}
      >
        <img
          src={cat.img}
          alt={cat.label}
          className="h-full w-full object-contain p-2 transition-transform group-hover:scale-105"
        />
      </div>
      <span className="text-3xl font-medium text-brand-darker">{cat.label}</span>
    </button>
  )
}

export default function CategoryGrid() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-10">
      <SectionHeader title="تصفح حسب الفئة" />
      <div dir="ltr" className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        {ROW1.map((cat) => (
          <Tile key={cat.label} cat={cat} />
        ))}
      </div>
      {/* Row 2: two cards aligned to the right (Figma: flex-end) */}
      <div dir="ltr" className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        {ROW2.map((cat, i) => (
          <div key={cat.label} className={i === 0 ? 'lg:col-start-4' : ''}>
            <Tile cat={cat} />
          </div>
        ))}
      </div>
    </section>
  )
}
