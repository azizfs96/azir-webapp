// Hero banner (Frame 353): full-width image with overlaid headline + CTA.
// Proportions match Figma: card 1680×590, headline 64/96, subtitle 20/30, text block 757px.
export default function Hero() {
  return (
    <section className="mx-auto max-w-7xl px-4 pt-6">
      <div
        className="@container relative w-full overflow-hidden rounded-[10px] bg-[#C9C8C8]"
        style={{ aspectRatio: '1680 / 590' }}
      >
        {/* Background scene from Figma (image 38) */}
        <img
          src="/figma-assets/image-38-2357_106.png"
          alt=""
          className="absolute inset-0 h-full w-full object-cover"
        />

        {/* Content overlaid on the left (Figma: text block at left:5%, width 757/1680 ≈ 45%) */}
        <div className="absolute inset-y-0 left-[5%] flex w-[45%] items-center">
          <div className="flex w-full flex-col items-center gap-[2.4cqw] text-center">
            <h1 className="text-[3.81cqw] font-bold leading-[1.5] text-brand-darker">
              شامل. موثوق. بين يديك.
            </h1>
            <p className="text-[1.19cqw] font-medium leading-[1.5] text-brand-darker">
              اكتشف أكبر منصة للإلكترونيات، من الهواتف الذكية وحتى الملحقات الدقيقة.
              آلاف المنتجات من موردين معتمدين في مكان واحد.
            </p>
            <button className="mt-[1.5cqw] rounded-[4px] bg-brand px-[2cqw] py-[0.8cqw] text-[1.17cqw] font-medium text-white transition-colors hover:bg-brand-dark">
              ابدأ التداول الآن
            </button>
          </div>
        </div>

        {/* Carousel dots */}
        <div className="absolute bottom-[3%] left-1/2 flex -translate-x-1/2 gap-2.5">
          {[0, 1, 2, 3].map((i) => (
            <span
              key={i}
              className={`h-[1.07cqw] w-[1.07cqw] rounded-full ${
                i === 3 ? 'bg-brand' : 'bg-white'
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  )
}
