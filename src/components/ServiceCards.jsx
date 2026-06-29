// Two promotional service cards (Frame 510). Exact Figma values.
// Card 820×340 #F3F3F3 r10 · title 32/48 w600 #003827 · sub 16/23 #003827 · btn 180×46 p13/36 r6 #0A7D50
const A = '/figma-assets'
const CARDS = [
  {
    img: `${A}/image-67-2586_168.png`,
    title: 'خدمة اقتراح وتوثيق الموردين',
    text: 'هل تملك موردين خارج المنصة وترغب في الاستفادة منهم ؟',
    cta: 'اقترح موردك الحالي',
  },
  {
    img: `${A}/fdfba326-d52c-4f19-9798-a47c42993913-1-2586_181.png`,
    title: 'طلب منتج بمواصفات خاصة',
    text: 'هل تبحث عن جهاز أو كمية ضخمة بمواصفات محددة ؟',
    cta: 'اطلب منتج مخصص',
  },
]

export default function ServiceCards() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-10">
      <div className="grid gap-[43px] md:grid-cols-2">
        {CARDS.map((card) => (
          <div key={card.title} className="@container">
            {/* aspect 820/340 keeps Figma proportions; bg/radius exact */}
            <div
              className="relative flex items-center gap-4 overflow-hidden rounded-[10px] bg-[#F3F3F3] px-[3.9cqw]"
              style={{ aspectRatio: '820 / 340' }}
            >
            {/* Green glow accents (Ellipse 78/79, #057C57, blur 45.85) */}
            <div
              className="pointer-events-none absolute left-1/2 top-[-10px] h-[20px] w-[67%] -translate-x-1/2 rounded-full bg-[#057C57]"
              style={{ filter: 'blur(45.85px)' }}
            />
            <div
              className="pointer-events-none absolute bottom-[-8px] left-[-12px] h-[18px] w-[113%] rounded-full bg-[#057C57]"
              style={{ filter: 'blur(45.85px)' }}
            />

            {/* Text (right) */}
            <div className="relative flex flex-1 flex-col items-end gap-[2.68cqw] text-right">
              <div className="flex flex-col items-end gap-[1.34cqw]">
                <h3 className="text-[3.9cqw] font-semibold leading-[1.5] text-ink">{card.title}</h3>
                <p className="text-[1.95cqw] font-normal leading-[1.44] text-ink">{card.text}</p>
              </div>
              <button className="flex h-[5.6cqw] items-center justify-center rounded-[0.73cqw] bg-brand px-[4.4cqw] text-[1.95cqw] font-medium text-white transition-colors hover:bg-brand-dark">
                {card.cta}
              </button>
            </div>

            {/* Illustration (left) — Figma image ≈ 331×305 within an 820×340 card (≈40% width) */}
            <img
              src={card.img}
              alt=""
              className="h-[88%] w-[40%] shrink-0 object-contain"
            />
          </div>
          </div>
        ))}
      </div>
    </section>
  )
}
