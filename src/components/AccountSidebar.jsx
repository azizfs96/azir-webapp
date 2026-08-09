import { useNavigate } from 'react-router-dom'
import { useProfile } from '../lib/queries.js'

// Shared right-hand sidebar for the account-settings pages.
// active: 'personal' | 'company' — activeSub: highlighted sub-link (company pages).

function NavRow({ icon, label, active, onClick }) {
  return (
    <button
      onClick={onClick}
      className={`flex w-full items-center justify-between rounded-[10px] px-3.5 py-4 ${active ? 'bg-[#F5FAF8]' : ''}`}
    >
      <span className={`flex items-center gap-3 ${active ? 'text-[#006C4B]' : 'text-[#7C7C7C]'}`}>
        <span className={`flex h-[50px] w-[50px] items-center justify-center rounded-[16px] ${active ? 'bg-[#006C4B] text-white' : 'bg-[#F6F6F6] text-[#7C7C7C]'}`}>
          {icon}
        </span>
        <span className="text-[20px] font-medium">{label}</span>
      </span>
      {active && <span className="h-2 w-2 rounded-full bg-[#006C4B]" />}
    </button>
  )
}

const ICONS = {
  person: <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4 4-6 8-6s8 2 8 6" /></svg>,
  building: <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M3 21V8l7-5 7 5v13M21 21V11h-4" /><path d="M8 12h2M8 16h2" /></svg>,
  wallet: <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="3" y="6" width="18" height="14" rx="2" /><path d="M16 12h3M3 10h18" /></svg>,
  heart: <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M12 21s-7.5-4.9-9.5-9.4C1 8 3 5 6.2 5c2 0 3.4 1.1 4.3 2.6h3c.9-1.5 2.3-2.6 4.3-2.6C21 5 23 8 21.5 11.6 19.5 16.1 12 21 12 21Z" transform="scale(0.92) translate(1,0)" /></svg>,
  globe: <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c2.5 2.6 3.8 5.7 3.8 9S14.5 18.4 12 21c-2.5-2.6-3.8-5.7-3.8-9S9.5 5.6 12 3Z" /></svg>,
  help: <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="12" cy="12" r="9" /><path d="M9.5 9.5a2.5 2.5 0 0 1 4.9.7c0 1.6-2.4 2-2.4 3.3M12 17h.01" /></svg>,
}

export const COMPANY_SUB_LINKS = [
  { key: 'info', label: 'معلومات المنشأة' },
  { key: 'verification', label: 'التوثيق وتفاصيل الفاتورة الضريبية' },
  { key: 'locations', label: 'ادارة المواقع' },
  { key: 'team', label: 'اعضاء الفريق' },
]

export default function AccountSidebar({ active = 'personal', activeSub = null }) {
  const navigate = useNavigate()
  const { data: profile } = useProfile()
  const firstLetter = (profile?.name || 'م').trim().charAt(0)

  return (
    <aside className="flex w-full shrink-0 flex-col gap-8 lg:w-[511px]">
      {/* profile card — RTL: items-start = RIGHT edge */}
      <div className="rounded-[10px] border border-[#DDDDDD] bg-white px-7 py-10">
        <div className="flex flex-col items-start gap-9">
          <div className="flex items-center gap-3.5">
            <span className="flex h-[70px] w-[70px] items-center justify-center rounded-full bg-[#006C4B] text-[32px] font-medium text-white">
              {firstLetter}
            </span>
            <div className="flex flex-col items-start gap-1 text-right">
              <span className="text-[20px] font-medium leading-[30px] text-black">{profile?.name || '—'}</span>
              <span className="text-[16px] font-medium leading-6 text-[#B2B0B0]">
                {profile?.job_title || 'صاحب منشأة'}{profile?.company ? ` . ${profile.company}` : ''}
              </span>
            </div>
          </div>

          <div className="flex w-full flex-col gap-3">
            <div className="flex w-full items-center justify-between">
              <span className="text-[16px] font-medium text-[#7C7C7C]">توثيق الحساب المؤسسي</span>
              <span className="text-[14px] font-medium text-[#006C4B]">72%</span>
            </div>
            <div dir="rtl" className="h-3.5 w-full overflow-hidden rounded-[18px] bg-[#E9E9E9]">
              <div className="h-full rounded-[18px] bg-[#006C4B]" style={{ width: '72%' }} />
            </div>
            <p className="w-full text-right text-[16px] font-medium leading-6 text-[#7C7C7C]">
              أكمل توثيق الفاتورة الضريبية لرفع مستوى الحساب وفتح كامل الميزات.
            </p>
          </div>
        </div>
      </div>

      {/* nav card */}
      <div className="rounded-[10px] border border-[#DDDDDD] bg-white px-5 py-5">
        <NavRow icon={ICONS.person} label="حسابك وبياناتك الشخصية" active={active === 'personal'} onClick={() => navigate('/account')} />
        {/* company block — highlighted as a whole when active (design) */}
        <div className={active === 'company' ? 'rounded-[10px] bg-[#F5FAF8] pb-3' : 'pb-3'}>
          <NavRow icon={ICONS.building} label="المنشأة والفريق" active={active === 'company'} onClick={() => navigate('/account/company')} />
          <div className="mr-[76px] flex flex-col gap-3 border-r border-[#D0D0D0] pr-5 pt-1">
            {COMPANY_SUB_LINKS.map((s) => (
              <button
                key={s.key}
                onClick={() => navigate(s.key === 'info' ? '/account/company' : `/account/company?tab=${s.key}`)}
                className={`text-right text-[16px] leading-6 ${activeSub === s.key ? 'text-[#006C4B]' : 'text-[#7C7C7C] hover:text-[#006C4B]'}`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* misc card */}
      <div className="rounded-[10px] border border-[#DDDDDD] bg-white px-5 py-5">
        <NavRow icon={ICONS.wallet} label="المحفظة الرقمية" />
        <NavRow icon={ICONS.heart} label="القوائم المفضلة" />
        <NavRow icon={ICONS.globe} label="اللغة" />
        <NavRow icon={ICONS.help} label="المساعدة" />
      </div>
    </aside>
  )
}
