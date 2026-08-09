import { useState, useRef, useEffect } from 'react'
import { sendStoreOtp, verifyStoreOtp, setToken } from '../lib/api.js'

// Login + verification modal (Figma 2588:650 / 2588:897), wired to the Laravel backend.
// Must match the OTP length configured in the Authentica dashboard (Application settings).
const OTP_LEN = 4

function CloseIcon() {
  return (
    <svg className="h-[3.7cqw] w-[3.7cqw]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <path d="M6 6l12 12M18 6L6 18" />
    </svg>
  )
}
// Minimal Saudi flag (green with white sword line)
function FlagSA() {
  return (
    <span className="inline-flex h-[2.6cqw] w-[3.8cqw] items-center justify-center overflow-hidden rounded-[0.3cqw] bg-[#1A7D52]">
      <span className="h-[0.35cqw] w-[70%] rounded-full bg-white" />
    </span>
  )
}

const greenBtn =
  'h-[7.77cqw] w-full rounded-[0.63cqw] text-[2.31cqw] font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-60'
const greenStyle = { backgroundColor: 'rgba(0, 108, 75, 0.92)' }

function ErrorMsg({ children }) {
  if (!children) return null
  return <p className="text-center text-[1.9cqw] font-medium text-red-600">{children}</p>
}

function PhoneStep({ mobile, setMobile, onSend, loading, error }) {
  return (
    <>
      <div className="mt-[5cqw] flex flex-col gap-[1.4cqw]">
        <label className="text-right text-[2.31cqw] font-medium text-black">رقم الجوال</label>
        <div dir="ltr" className="flex h-[8.7cqw] items-stretch overflow-hidden rounded-[8px] border border-[#D2D2D2]">
          <div className="flex items-center gap-[0.8cqw] border-r border-[#D2D2D2] px-[1.8cqw] text-[2.31cqw] font-medium text-black">
            <FlagSA />
            <span>+966</span>
          </div>
          <input
            type="tel"
            dir="ltr"
            value={mobile}
            onChange={(e) => setMobile(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && onSend()}
            placeholder="05xxxxxxxx"
            className="min-w-0 flex-1 bg-transparent px-[2cqw] text-left text-[2.31cqw] text-black outline-none placeholder:text-[#9A9A9A]"
          />
        </div>
      </div>

      <div className="mt-[6cqw] flex flex-col gap-[2cqw]">
        <ErrorMsg>{error}</ErrorMsg>
        <button onClick={onSend} disabled={loading} style={greenStyle} className={greenBtn}>
          {loading ? '...جارٍ الإرسال' : 'إرسال رمز التحقق'}
        </button>
      </div>
    </>
  )
}

function OtpStep({ mobile, onVerified }) {
  const [digits, setDigits] = useState(Array(OTP_LEN).fill(''))
  const [seconds, setSeconds] = useState(59)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const refs = useRef([])

  useEffect(() => {
    if (seconds <= 0) return
    const t = setTimeout(() => setSeconds((s) => s - 1), 1000)
    return () => clearTimeout(t)
  }, [seconds])

  const set = (i, v) => {
    v = v.replace(/\D/g, '').slice(-1)
    setDigits((d) => d.map((x, j) => (j === i ? v : x)))
    if (v && i < OTP_LEN - 1) refs.current[i + 1]?.focus()
  }
  const onKey = (i, e) => {
    if (e.key === 'Backspace' && !digits[i] && i > 0) refs.current[i - 1]?.focus()
  }

  const confirm = async () => {
    const code = digits.join('')
    if (code.length < OTP_LEN) {
      setError('أدخل رمز التحقق كاملاً')
      return
    }
    setError('')
    setLoading(true)
    try {
      const res = await verifyStoreOtp(mobile, code)
      setToken(res.data) // backend returns the plain token in data
      onVerified()
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  const resend = async () => {
    try {
      await sendStoreOtp(mobile)
      setSeconds(59)
      setDigits(Array(OTP_LEN).fill(''))
      setError('')
    } catch (e) {
      setError(e.message)
    }
  }

  const mm = String(Math.floor(seconds / 60)).padStart(2, '0')
  const ss = String(seconds % 60).padStart(2, '0')

  return (
    <>
      <div className="mt-[5cqw] flex flex-col items-center gap-[1.2cqw]">
        <h3 className="text-[2.94cqw] font-semibold text-black">تحقق من هويتك</h3>
        <p dir="rtl" className="text-center text-[1.7cqw] text-[#6E6E6E]">
          تم إرسال رمز التحقق المكون من {OTP_LEN} أرقام إلى الرقم: <span dir="ltr">+966 {mobile}</span>
        </p>
      </div>

      {/* OTP boxes */}
      <div dir="ltr" className="mt-[4cqw] flex items-center justify-center gap-[2cqw]">
        {digits.map((d, i) => (
          <input
            key={i}
            ref={(el) => (refs.current[i] = el)}
            value={d}
            onChange={(e) => set(i, e.target.value)}
            onKeyDown={(e) => onKey(i, e)}
            inputMode="numeric"
            maxLength={1}
            className="h-[8.6cqw] w-[8.6cqw] rounded-[1cqw] border border-[#D2D2D2] text-center text-[3.2cqw] font-semibold text-black outline-none focus:border-brand"
          />
        ))}
      </div>

      {/* Resend timer */}
      <p className="mt-[3.4cqw] text-center text-[1.9cqw] text-[#6E6E6E]">
        {seconds > 0 ? (
          <>
            إعادة إرسال الرمز خلال{' '}
            <span className="font-semibold text-brand" dir="ltr">
              {mm}:{ss}
            </span>{' '}
            ثانية
          </>
        ) : (
          <button onClick={resend} className="font-semibold text-brand underline">
            إعادة إرسال الرمز
          </button>
        )}
      </p>

      <div className="mt-[4cqw] flex flex-col gap-[2cqw]">
        <ErrorMsg>{error}</ErrorMsg>
        <button onClick={confirm} disabled={loading} style={greenStyle} className={greenBtn}>
          {loading ? '...جارٍ التحقق' : 'تأكيد ودخول'}
        </button>
      </div>
    </>
  )
}

export default function LoginModal({ open, onClose, onLoggedIn }) {
  const [step, setStep] = useState('phone')
  const [mobile, setMobile] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (open) {
      setStep('phone')
      setError('')
      setLoading(false)
    }
  }, [open])

  if (!open) return null

  const sendOtp = async () => {
    if (!mobile.trim()) {
      setError('أدخل رقم الجوال')
      return
    }
    setError('')
    setLoading(true)
    try {
      await sendStoreOtp(mobile.trim())
      setStep('otp')
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  const handleVerified = () => {
    onClose()
    onLoggedIn?.()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={onClose}>
      <div
        dir="rtl"
        onClick={(e) => e.stopPropagation()}
        className="@container w-full max-w-[560px] overflow-hidden rounded-[10px] bg-white shadow-2xl"
      >
        <div className="flex flex-col px-[4.2cqw] py-[4.6cqw]">
          {/* Header: title (right) + close (left) */}
          <div className="flex items-center justify-between">
            <h2 className="text-[3.36cqw] font-semibold text-black">تسجيل الدخول إلى حسابك</h2>
            <button onClick={onClose} className="text-black/70 transition-opacity hover:opacity-60" aria-label="إغلاق">
              <CloseIcon />
            </button>
          </div>

          {step === 'phone' ? (
            <PhoneStep mobile={mobile} setMobile={setMobile} onSend={sendOtp} loading={loading} error={error} />
          ) : (
            <OtpStep mobile={mobile.trim()} onVerified={handleVerified} />
          )}

          {/* Bottom link (shared) */}
          <p className="mt-[2.42cqw] text-center text-[2.31cqw] font-medium text-black">
            ليس لديك حساب ؟{' '}
            <a href="#" className="font-semibold text-[#1D875E] underline">
              إنشاء حساب جديد
            </a>
          </p>
        </div>
      </div>
    </div>
  )
}
