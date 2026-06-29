import SectionHeader from './SectionHeader.jsx'

const A = '/figma-assets'
const SUPPLIERS = [
  `${A}/image-51-2366_103.png`,
  `${A}/image-51-2366_105.png`,
  `${A}/image-51-2366_108.png`,
  `${A}/image-51-2366_111.png`,
  `${A}/image-51-2366_114.png`,
  `${A}/image-51-2366_117.png`,
]

// "Certified suppliers" — row of supplier logo cards.
export default function SuppliersStrip() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-10">
      <SectionHeader title="الموردون المعتمدون" />
      <div dir="ltr" className="grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-6">
        {SUPPLIERS.map((src, i) => (
          <div
            key={i}
            className="flex aspect-[270/181] items-center justify-center rounded-[10px] bg-[#F3F3F3] p-6 transition-shadow hover:shadow-md"
          >
            <img src={src} alt="مورد معتمد" className="max-h-[72%] max-w-[60%] object-contain" />
          </div>
        ))}
      </div>
      <div className="mt-5 flex justify-center gap-2">
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            className={`h-2 rounded-full ${i === 0 ? 'w-6 bg-brand' : 'w-2 bg-gray-300'}`}
          />
        ))}
      </div>
    </section>
  )
}
