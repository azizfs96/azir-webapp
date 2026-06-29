// Light prompt banner under the header inviting guests to sign in.
// Values taken 1:1 from Figma (Frame 174).
function UserAddIcon() {
  // user-add — brand green, fits 24×24 viewBox
  return (
    <svg className="h-7 w-7 text-brand" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="9" cy="7" r="4" />
      <path d="M3 21a6 6 0 0 1 12 0" />
      <path d="M19 8v6M22 11h-6" />
    </svg>
  )
}

export default function LoginBanner({ onLogin }) {
  return (
    <div className="mx-auto max-w-[887px] px-4 pt-6">
      <div className="flex flex-col-reverse items-center justify-between gap-3 rounded-[10px] bg-[#F5F5F5] px-6 py-5 sm:flex-row">
        {/* Text + icon on the right (icon is rightmost) */}
        <div className="flex items-center gap-3">
          {/* Icon box: 57×57, #E4E2E2, radius 7 */}
          <div
            className="flex h-14 w-14 shrink-0 items-center justify-center rounded-[7px]"
            style={{ backgroundColor: '#E4E2E2' }}
          >
            <UserAddIcon />
          </div>
          <div className="text-right">
            <p className="text-base font-semibold text-black">تسجيل الدخول</p>
            <p className="text-sm font-normal text-black/80">
              سجل الدخول وادخل الان . بعض الخصائص تتطلب تسجيل
            </p>
          </div>
        </div>

        {/* Green button on the left (corner radius 4px in Figma) */}
        <button onClick={onLogin} className="shrink-0 rounded bg-brand px-9 py-3.5 text-sm font-medium text-white transition-colors hover:bg-brand-dark">
          تسجيل دخول
        </button>
      </div>
    </div>
  )
}
