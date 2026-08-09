import { useEffect, useState } from 'react'
import { useProfile, useUpdateProfile } from '../lib/queries.js'
import AccountSidebar from '../components/AccountSidebar.jsx'

// إعدادات الحساب الشخصية (Figma — الاعدادات_حسابك الشخصي).
// RTL: sidebar (3 cards) on the RIGHT, form card on the LEFT. bg #F7F9FB.

const labelCls = 'w-full text-right text-[16px] leading-6 text-[#7C7C7C]'

function PenIcon() {
  return (
    <svg className="h-5 w-5 shrink-0 text-[#7C7C7C]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
    </svg>
  )
}
function Chevron() {
  return (
    <svg className="h-5 w-5 shrink-0 text-[#7C7C7C]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
      <path d="m6 9 6 6 6-6" />
    </svg>
  )
}

export function CheckCircleIcon() {
  return (
    <svg className="h-5 w-5 shrink-0 text-[#006C4B]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="12" r="9" />
      <path d="m8.5 12 2.5 2.5 4.5-5" />
    </svg>
  )
}

/* text field — label above (right), input 50h border #D0D0D0 r6; icon on the LEFT inside (pen by default) */
export function Field({ label, value, onChange, type = 'text', active, icon }) {
  return (
    <div className="flex w-full flex-col items-end gap-1.5">
      <span className={labelCls}>{label}</span>
      <div className={`flex h-[50px] w-full items-center gap-3 rounded-[6px] border px-3.5 ${active ? 'border-[#006C4B]' : 'border-[#D0D0D0]'}`}>
        {icon || <PenIcon />}
        <input
          type={type}
          value={value ?? ''}
          onChange={(e) => onChange(e.target.value)}
          className="h-full min-w-0 flex-1 bg-transparent text-right text-[16px] text-[#00331E] outline-none placeholder:text-[#7C7C7C]"
        />
      </div>
    </div>
  )
}

/* phone field — "+966" pinned LEFT, number typed on the right */
export function PhoneField({ label, value, onChange }) {
  return (
    <div className="flex w-full flex-col items-end gap-1.5">
      <span className={labelCls}>{label}</span>
      {/* RTL: input first → number on the RIGHT; +966 second → pinned LEFT (matches design) */}
      <div className="flex h-[50px] w-full items-center gap-3 rounded-[6px] border border-[#D0D0D0] px-3.5">
        <input
          type="tel"
          dir="ltr"
          value={value ?? ''}
          onChange={(e) => onChange(e.target.value)}
          className="h-full min-w-0 flex-1 bg-transparent text-right text-[16px] text-[#00331E] outline-none placeholder:text-[#7C7C7C]"
          placeholder="55 123 4567"
        />
        <span className="shrink-0 text-[16px] text-[#7C7C7C]">+966</span>
      </div>
    </div>
  )
}

/* select field — chevron on the LEFT */
export function SelectField({ label, value, onChange, options }) {
  return (
    <div className="flex w-full flex-col items-end gap-1.5">
      <span className={labelCls}>{label}</span>
      <div className="relative flex h-[50px] w-full items-center rounded-[6px] border border-[#D0D0D0]">
        <span className="pointer-events-none absolute left-3.5"><Chevron /></span>
        <select
          value={value ?? ''}
          onChange={(e) => onChange(e.target.value)}
          className="h-full w-full appearance-none bg-transparent pl-11 pr-3.5 text-right text-[16px] text-[#7C7C7C] outline-none"
        >
          {options.map((o) => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>
      </div>
    </div>
  )
}

export default function AccountPage() {
  const { data: profile, isPending } = useProfile()
  const save = useUpdateProfile()

  const [form, setForm] = useState({ name: '', email: '', mobile: '', job_title: '', whatsapp: '', preferred_language: 'ar' })
  useEffect(() => {
    if (profile) {
      setForm({
        name: profile.name ?? '',
        email: profile.email ?? '',
        mobile: profile.mobile ?? '',
        job_title: profile.job_title ?? '',
        whatsapp: profile.whatsapp ?? '',
        preferred_language: profile.preferred_language ?? 'ar',
      })
    }
  }, [profile])

  const set = (k) => (v) => setForm((f) => ({ ...f, [k]: v }))
  const firstLetter = (profile?.name || 'م').trim().charAt(0)

  const onSave = () => save.mutate(form)

  return (
    <div dir="rtl" className="min-h-screen bg-[#F7F9FB] px-6 py-16 lg:px-28">
      {/* RTL flex-row: FIRST child lands on the RIGHT → sidebar first */}
      <div className="mx-auto flex max-w-[1680px] flex-col items-start justify-between gap-9 lg:flex-row">
        {/* ===== SIDEBAR — RIGHT (shared) ===== */}
        <AccountSidebar active="personal" />

        {/* ===== FORM COLUMN — LEFT ===== */}
        <div className="flex w-full flex-1 flex-col items-center gap-10">
          {/* title */}
          {/* RTL: self-start = RIGHT edge (Figma: title block hugs the right) */}
          <div className="flex w-full max-w-[560px] flex-col gap-1 self-start">
            <h1 className="w-full text-right text-[32px] font-semibold leading-[48px] text-[#00331E]">إعدادات الحساب الشخصية</h1>
            <p className="w-full text-right text-[20px] leading-[30px] text-[#7C7C7C]">حدّث بياناتك الأساسية ومعلومات التواصل المرتبطة بحسابك في أزير.</p>
          </div>

          {/* form card 1132×526 */}
          <div className="w-full rounded-[10px] border border-[#DDDDDD] bg-white px-8 py-8 lg:px-9">
            <div className="flex flex-col items-start gap-8">
              {/* section head — self-start = RIGHT edge in RTL */}
              <div className="flex w-full max-w-[448px] flex-col gap-1.5 self-start">
                <h2 className="w-full text-right text-[20px] font-medium leading-[30px] text-[#00331E]">معلومات الاتصال والوظيفة</h2>
                <p className="w-full text-right text-[16px] leading-6 text-[#7C7C7C]">تُستخدم هذه البيانات للتواصل الرسمي وإصدار الفواتير.</p>
              </div>

              {/* grid: RTL → first child of each row lands on the RIGHT.
                  Always rendered; values fill in when the profile arrives (no skeleton gate). */}
              {(
                <div className="grid w-full grid-cols-1 gap-x-11 gap-y-6 lg:grid-cols-2">
                  {/* row 1: الاسم (right) | البريد (left) */}
                  <Field label="الاسم" value={form.name} onChange={set('name')} active />
                  <Field label="البريد الإلكتروني" value={form.email} onChange={set('email')} type="email" />
                  {/* row 2: رقم الجوال (right) | الوظيفة (left) */}
                  <PhoneField label="رقم الجوال" value={form.mobile} onChange={set('mobile')} />
                  <SelectField
                    label="الوظيفة"
                    value={form.job_title}
                    onChange={set('job_title')}
                    options={[
                      { value: '', label: 'اختر الوظيفة' },
                      { value: 'صاحب المنشأة', label: 'صاحب المنشأة' },
                      { value: 'مدير المشتريات', label: 'مدير المشتريات' },
                      { value: 'محاسب', label: 'محاسب' },
                      { value: 'موظف', label: 'موظف' },
                    ]}
                  />
                  {/* row 3: واتساب (right) | اللغة (left) */}
                  <PhoneField label="رقم التواصل عبر واتساب" value={form.whatsapp} onChange={set('whatsapp')} />
                  <SelectField
                    label="اللغة المفضلة للتواصل"
                    value={form.preferred_language}
                    onChange={set('preferred_language')}
                    options={[
                      { value: 'ar', label: 'العربية' },
                      { value: 'en', label: 'English' },
                    ]}
                  />
                </div>
              )}

              {/* save — bottom LEFT like the design */}
              <div className="flex w-full justify-end lg:justify-start" dir="ltr">
                <button
                  onClick={onSave}
                  disabled={save.isPending}
                  className="h-[50px] w-[207px] rounded-[9.5px] bg-[#006743] text-[16px] font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-60"
                >
                  {save.isPending ? '...جارٍ الحفظ' : 'حفظ التغيرات'}
                </button>
              </div>

              {save.isSuccess && (
                <p className="w-full text-right text-sm font-medium text-[#006C4B]">تم حفظ التغييرات بنجاح ✓</p>
              )}
              {save.isError && (
                <p className="w-full text-right text-sm font-medium text-red-600">{save.error?.message}</p>
              )}
            </div>
          </div>
        </div>

      </div>
    </div>
  )
}
