// Footer (Frame 358): bg #006C4B, emblem on the left, logo + tagline on the right.
export default function Footer() {
  return (
    <footer className="mt-10 bg-brand-dark text-white">
      <div className="mx-auto flex max-w-[1736px] items-center justify-between gap-6 px-20 py-16">
        {/* Emblem (left) */}
        <div className="flex h-32 w-32 items-center justify-center rounded-2xl bg-white/10 text-5xl sm:h-44 sm:w-44">
          ⬡
        </div>

        {/* Logo + tagline (right) */}
        <div className="flex flex-col items-end gap-3.5 text-right">
          <img src="/figma-assets/AZIR-LOGO.png" alt="azir" className="h-[89px] w-auto object-contain" />
          <p className="text-xl font-medium text-[#E4E4E4]">
            مستقبل التجارة الإلكترونية بين الشركات
          </p>
        </div>
      </div>
    </footer>
  )
}
