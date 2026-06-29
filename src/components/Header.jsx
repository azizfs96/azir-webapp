// Top bar (Frame 210): h119, bg #006C4B. Account/lang left, location pill center, logo right.
function PinIcon() {
  return (
    <svg className="h-[17px] w-[17px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M12 21s-7-5.686-7-11a7 7 0 1 1 14 0c0 5.314-7 11-7 11Z" />
      <circle cx="12" cy="10" r="2.5" />
    </svg>
  )
}
function ChevronDown() {
  return (
    <svg className="h-[11px] w-[11px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="m6 9 6 6 6-6" />
    </svg>
  )
}
function PersonIcon() {
  return (
    <svg className="h-[21px] w-[21px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21a8 8 0 0 1 16 0" />
    </svg>
  )
}
function GlobeIcon() {
  return (
    <svg className="h-[21px] w-[21px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3c2.5 2.5 2.5 15 0 18M12 3c-2.5 2.5-2.5 15 0 18" />
    </svg>
  )
}

export default function Header() {
  return (
    <header className="bg-brand-dark text-white">
      <div className="mx-auto flex h-[83px] max-w-[1920px] items-center justify-between px-20">
        {/* Right (RTL first): logo */}
        <a href="#" className="flex shrink-0 items-center gap-1.5 text-[21px] font-bold tracking-tight">
          azir
          <span className="flex h-[22px] w-[22px] items-center justify-center rounded bg-white/15 text-sm">⬡</span>
        </a>

        {/* Center: delivery location pill (border #F8F8F8, radius 3) */}
        <button className="flex items-center gap-1 rounded-[3px] border border-[#F8F8F8] px-[13px] py-[14px] text-[13px] font-bold transition-colors hover:bg-white/10">
          <ChevronDown />
          <span className="whitespace-nowrap">
            التوصيل الى طريق الأمير محمد بن سلمان، حي النخيل، الرياض 13315
          </span>
          <PinIcon />
        </button>

        {/* Left (RTL last): account + language cluster (gap 45 → 31) */}
        <div className="flex items-center gap-[31px]">
          <button dir="ltr" className="flex items-center gap-2 text-sm font-medium transition-opacity hover:opacity-80">
            <span>انشاء حساب</span>
            <PersonIcon />
          </button>
          <button dir="ltr" className="flex items-center gap-2 text-sm font-medium transition-opacity hover:opacity-80">
            <span>English</span>
            <GlobeIcon />
          </button>
        </div>
      </div>
    </header>
  )
}
