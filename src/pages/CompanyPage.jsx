import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useProfile, useUpdateProfile, useAddresses, useSetDefaultAddress } from '../lib/queries.js'
import AccountSidebar from '../components/AccountSidebar.jsx'
import AddLocationModal from '../components/AddLocationModal.jsx'
import { Field, SelectField, CheckCircleIcon } from './AccountPage.jsx'

function PinIcon({ className = 'h-5 w-5' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M12 21s-7-5.686-7-11a7 7 0 1 1 14 0c0 5.314-7 11-7 11Z" />
      <circle cx="12" cy="10" r="2.5" />
    </svg>
  )
}

/* ادارة المواقع — same shared addresses store as the top-bar delivery modal */
function LocationsTab() {
  const [addOpen, setAddOpen] = useState(false)
  const { data: addresses = [] } = useAddresses()
  const setDefault = useSetDefaultAddress()
  const current = addresses.find((a) => a.is_default) || addresses[0]

  return (
    <>
      <h3 className="w-full text-right text-[20px] font-medium leading-[30px] text-[#00331E]">مواقع للمنشأة</h3>

      {/* add button — right, green (Figma) */}
      <button
        onClick={() => setAddOpen(true)}
        className="self-start rounded-[8px] bg-[#006743] px-5 py-3 text-[15px] font-semibold text-white transition-opacity hover:opacity-90"
      >
        اضف موقع جديد على الخريطة
      </button>

      {/* address rows — pin+text RIGHT, "العنوان الحالي" badge LEFT for the default */}
      <div className="flex w-full flex-col gap-3">
        {addresses.map((a) => {
          const isCurrent = a.id === current?.id
          return (
            <button
              key={a.id}
              onClick={() => !isCurrent && setDefault.mutate(a.id)}
              className={`flex w-full items-center justify-between gap-3 rounded-[8px] border bg-white px-4 py-3.5 text-right transition-colors ${
                isCurrent ? 'border-[#D0D0D0]' : 'border-[#E5E5E5] hover:border-[#006C4B]/50'
              }`}
            >
              <span className="flex min-w-0 items-center gap-2.5">
                <PinIcon className={`h-5 w-5 shrink-0 ${isCurrent ? 'text-[#006C4B]' : 'text-[#7C7C7C]'}`} />
                <span className="truncate text-[16px] font-semibold text-[#191C1E]">{a.address || a.name}</span>
              </span>
              {isCurrent && (
                <span className="shrink-0 rounded-[6px] border border-[#006C4B]/30 bg-[#F5FAF8] px-2.5 py-1 text-[12px] font-medium text-[#006C4B]">
                  العنوان الحالي
                </span>
              )}
            </button>
          )
        })}
        {addresses.length === 0 && (
          <p className="w-full rounded-[8px] bg-[#F7F9FB] p-5 text-center text-[15px] text-[#7C7C7C]">لا توجد مواقع محفوظة بعد.</p>
        )}
      </div>

      {/* map placeholder (Figma) */}
      <div className="flex min-h-[280px] w-full flex-col items-center justify-center gap-3 rounded-[10px] bg-[#F4F4F4]">
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#E3EBF7]">
          <PinIcon className="h-6 w-6 text-[#3B6FD6]" />
        </span>
        <span className="text-[14px] text-[#7C7C7C]">حدد عنوان علي الخريطة</span>
      </div>

      <AddLocationModal open={addOpen} onClose={() => setAddOpen(false)} />
    </>
  )
}

// المنشأة والفريق > معلومات المنشأة (Figma — الاعدادات_المنشأة والفريق).
// RTL: sidebar RIGHT, form column LEFT. Tabs above the card, active tab = معلومات المنشأة (rightmost).

const TABS = [
  { key: 'info', label: 'معلومات المنشأة' },
  { key: 'verification', label: 'التوثيق وتفاصيل الفاتورة الضريبية' },
  { key: 'locations', label: 'ادارة المواقع' },
  { key: 'team', label: 'اعضاء الفريق' },
]

// المشتريات الشهرية — RTL order: صغيرة first (right) → كبيرة last (left), like the design
const PURCHASE_TIERS = [
  { value: 'small', title: 'منشأة صغيرة', desc: 'اقل من 50,000' },
  { value: 'medium', title: 'منشأة متوسطة', desc: 'من 50,000 الي 100,000 ريال' },
  { value: 'large', title: 'منشأة كبيرة', desc: 'اكثر من 150,000 ريال' },
]

/* radio card 341×73 — text block on the RIGHT, radio circle pinned LEFT (Figma: Ellipse left:16) */
function TierCard({ tier, selected, onSelect }) {
  return (
    <button
      type="button"
      onClick={onSelect}
      className={`relative flex h-[73px] w-full items-center rounded-[6px] border px-4 text-right transition-colors ${
        selected ? 'border-[#006C4B]' : 'border-[#7C7C7C] hover:border-[#006C4B]/60'
      }`}
    >
      {/* RTL: flex-start (default) = content hugs the RIGHT; lines right-aligned via items-start */}
      <span className="flex flex-col items-start gap-1 pl-10">
        <span className="text-[12px] leading-[18px] text-[#7C7C7C]">{tier.title}</span>
        <span className={`text-[16px] leading-6 ${selected ? 'text-[#006C4B]' : 'text-[#7C7C7C]'}`}>{tier.desc}</span>
      </span>
      {/* radio — LEFT side */}
      <span
        className={`absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 rounded-full bg-white ${
          selected ? 'border-[6px] border-[#006C4B]' : 'border-4 border-[#D0D0D0]'
        }`}
      />
    </button>
  )
}

export default function CompanyPage() {
  const { data: profile } = useProfile()
  const save = useUpdateProfile()
  const [params, setParams] = useSearchParams()
  const tab = params.get('tab') || 'info'
  const setTab = (key) => setParams(key === 'info' ? {} : { tab: key })

  const [form, setForm] = useState({
    company_name: '',
    company_email: '',
    company_type: '',
    company_size: '',
    monthly_purchases: '',
    commercial_register: '',
    tax_number: '',
  })
  useEffect(() => {
    if (profile) {
      setForm({
        company_name: profile.company_name ?? '',
        company_email: profile.company_email ?? '',
        company_type: profile.company_type ?? '',
        company_size: profile.company_size ?? '',
        monthly_purchases: profile.monthly_purchases ?? '',
        commercial_register: profile.commercial_register ?? '',
        tax_number: profile.tax_number ?? '',
      })
    }
  }, [profile])

  const verified = !!(form.commercial_register && form.tax_number)

  const set = (k) => (v) => setForm((f) => ({ ...f, [k]: v }))
  const onSave = () => save.mutate(form)

  return (
    <div dir="rtl" className="min-h-screen bg-[#F7F9FB] px-6 py-16 lg:px-28">
      {/* RTL flex-row: FIRST child lands on the RIGHT → sidebar first */}
      <div className="mx-auto flex max-w-[1680px] flex-col items-start justify-between gap-9 lg:flex-row">
        <AccountSidebar active="company" activeSub={tab} />

        {/* ===== FORM COLUMN — LEFT ===== */}
        <div className="flex w-full flex-1 flex-col items-center gap-10">
          {/* title */}
          {/* RTL: self-start = RIGHT edge (Figma: title block hugs the right) */}
          <div className="flex w-full max-w-[560px] flex-col gap-1 self-start">
            <h1 className="w-full text-right text-[32px] font-semibold leading-[48px] text-[#00331E]">المنشأة والفريق</h1>
            <p className="w-full text-right text-[20px] leading-[30px] text-[#7C7C7C]">إدارة بيانات منشأتك، حجم العمليات، والفِرق المرتبطة بحساب أزير المؤسسي.</p>
          </div>

          <div className="flex w-full flex-col items-start gap-6">
            {/* tabs — RTL: first = RIGHT, active green (self-start = right edge) */}
            <div className="flex flex-wrap gap-3 self-start">
              {TABS.map((t) => (
                <button
                  key={t.key}
                  onClick={() => setTab(t.key)}
                  className={`h-[42px] rounded-[10px] px-4 text-[16px] leading-6 transition-colors ${
                    t.key === tab
                      ? 'bg-[#006C4B] text-white'
                      : 'border border-[#D0D0D0] bg-white text-[#7C7C7C] hover:border-[#006C4B]/50'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {/* form card 1132×526 */}
            <div className="w-full rounded-[10px] border border-[#DDDDDD] bg-white px-8 py-8 lg:px-9">
              <div className="flex flex-col items-start gap-8">
                {tab !== 'locations' && (
                  <h2 className="w-full max-w-[448px] self-start text-right text-[24px] font-medium leading-9 text-[#00331E]">
                    {TABS.find((t) => t.key === tab)?.label}
                  </h2>
                )}

                {/* ===== التوثيق وتفاصيل الفاتورة الضريبية ===== */}
                {tab === 'verification' && (
                  <>
                    <div className="grid w-full grid-cols-1 gap-x-11 gap-y-6 lg:grid-cols-2">
                      {/* RTL: السجل التجاري (right) | الرقم الضريبي (left) — green check icon inside */}
                      <Field
                        label="رقم السجل التجاري*"
                        value={form.commercial_register}
                        onChange={set('commercial_register')}
                        icon={<CheckCircleIcon />}
                      />
                      <Field
                        label="الرقم الضريبي*"
                        value={form.tax_number}
                        onChange={set('tax_number')}
                        icon={<CheckCircleIcon />}
                      />
                    </div>

                    {/* verified banner — icon RIGHT, text to its left */}
                    {verified && (
                      <div className="flex w-full items-start gap-3 rounded-[10px] bg-[#F5FAF8] px-4 py-4">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#006C4B] text-white">
                          <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="m5 12 5 5 9-10" /></svg>
                        </span>
                        <div className="flex flex-col gap-1 text-right">
                          <span className="text-[16px] font-semibold text-[#00331E]">حساب موثّق بالكامل</span>
                          <span className="text-[14px] leading-6 text-[#7C7C7C]">
                            تم التحقق من سجلك التجاري وربطه بالرقم الضريبي. أصبح بإمكانك إصدار فواتير ضريبية رسمية بشعار منشأتك تلقائيًا.
                          </span>
                        </div>
                      </div>
                    )}
                  </>
                )}

                {/* ===== ادارة المواقع ===== */}
                {tab === 'locations' && <LocationsTab />}

                {/* ===== placeholder for the team tab ===== */}
                {tab === 'team' && (
                  <p className="w-full rounded-[10px] bg-[#F7F9FB] p-8 text-center text-[16px] text-[#7C7C7C]">
                    هذا القسم قيد الإعداد.
                  </p>
                )}

                {/* ===== معلومات المنشأة ===== */}
                {tab === 'info' && (
                <div className="grid w-full grid-cols-1 gap-x-11 gap-y-6 lg:grid-cols-2">
                  {/* row 1: اسم المنشأة* (right) | إيميل المنشأة (left) */}
                  <Field label="اسم المنشأة*" value={form.company_name} onChange={set('company_name')} />
                  <Field label="إيميل المنشأة" value={form.company_email} onChange={set('company_email')} type="email" />
                  {/* row 2: نوع المنشأة* (right) | حجم المنشأة (left) */}
                  <SelectField
                    label="نوع المنشأة*"
                    value={form.company_type}
                    onChange={set('company_type')}
                    options={[
                      { value: '', label: 'اختر النوع' },
                      { value: 'تاجر جملة', label: 'تاجر جملة' },
                      { value: 'تاجر تجزئة', label: 'تاجر تجزئة' },
                      { value: 'موزع', label: 'موزع' },
                      { value: 'أخرى', label: 'أخرى' },
                    ]}
                  />
                  <SelectField
                    label="حجم المنشأة"
                    value={form.company_size}
                    onChange={set('company_size')}
                    options={[
                      { value: '', label: 'اختر الحجم' },
                      { value: 'فرع واحد', label: 'فرع واحد' },
                      { value: '2-5 فروع', label: '2-5 فروع' },
                      { value: 'أكثر من 5 فروع', label: 'أكثر من 5 فروع' },
                    ]}
                  />
                </div>
                )}

                {/* المشتريات الشهرية — 3 radio cards in a row (info tab) */}
                {tab === 'info' && (
                <div className="flex w-full flex-col gap-1.5">
                  <span className="w-full text-right text-[16px] leading-6 text-[#7C7C7C]">المشتريات الشهرية</span>
                  <div className="grid w-full grid-cols-1 gap-1.5 sm:grid-cols-3">
                    {PURCHASE_TIERS.map((tier) => (
                      <TierCard
                        key={tier.value}
                        tier={tier}
                        selected={form.monthly_purchases === tier.value}
                        onSelect={() => set('monthly_purchases')(tier.value)}
                      />
                    ))}
                  </div>
                </div>
                )}

                {/* save — bottom LEFT like the design (form tabs only) */}
                {(tab === 'info' || tab === 'verification') && (
                <div className="flex w-full justify-end lg:justify-start" dir="ltr">
                  <button
                    onClick={onSave}
                    disabled={save.isPending}
                    className="h-[50px] w-[207px] rounded-[9.5px] bg-[#006C4B] text-[16px] font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-60"
                  >
                    {save.isPending ? '...جارٍ الحفظ' : 'حفظ التغيرات'}
                  </button>
                </div>
                )}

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
    </div>
  )
}
