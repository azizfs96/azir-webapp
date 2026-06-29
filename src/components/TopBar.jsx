// Thin top bar: delivery location on the right, language toggle on the left.
function PinIcon() {
  return (
    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M12 21s-7-5.686-7-11a7 7 0 1 1 14 0c0 5.314-7 11-7 11Z" />
      <circle cx="12" cy="10" r="2.5" />
    </svg>
  )
}

export default function TopBar() {
  return (
    <div className="bg-brand-dark text-white/90">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-1.5 text-xs sm:text-sm">
        <div className="flex min-w-0 items-center gap-2">
          <PinIcon />
          <span className="truncate">
            التوصيل الى طريق الأمير محمد بن سلمان، حي النخيل، الرياض 13315
          </span>
        </div>
        <button className="flex shrink-0 items-center gap-1 font-medium transition-opacity hover:opacity-80">
          <span aria-hidden>🌐</span> English
        </button>
      </div>
    </div>
  )
}
