import { useEffect, useRef, useState } from 'react'
import { useCreateAddress } from '../lib/queries.js'

// Load Leaflet (CSS + JS) from CDN once, no npm install needed.
let leafletPromise
function loadLeaflet() {
  if (window.L) return Promise.resolve(window.L)
  if (leafletPromise) return leafletPromise
  leafletPromise = new Promise((resolve, reject) => {
    const css = document.createElement('link')
    css.rel = 'stylesheet'
    css.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css'
    document.head.appendChild(css)
    const js = document.createElement('script')
    js.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js'
    js.onload = () => resolve(window.L)
    js.onerror = reject
    document.head.appendChild(js)
  })
  return leafletPromise
}

async function reverseGeocode(lat, lng) {
  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&accept-language=ar`
    )
    const data = await res.json()
    const a = data.address || {}
    const line1 = [a.suburb || a.neighbourhood || a.city_district, a.city || a.town, a.postcode]
      .filter(Boolean)
      .join('، ')
    const line2 = a.road || a.pedestrian || ''
    return { line1: line1 || data.display_name || '', line2, full: data.display_name || '' }
  } catch {
    return { line1: '', line2: '', full: '' }
  }
}

const RIYADH = [24.7136, 46.6753]

// Field label (16px, #7C7C7C) + input (h50, border #D0D0D0, radius 6)
const labelCls = 'text-right text-[16px] leading-6 text-[#7C7C7C]'
const inputCls =
  'h-[50px] w-full rounded-[6px] border border-[#D0D0D0] px-4 text-right text-[16px] text-gray-900 outline-none transition-colors focus:border-brand placeholder:text-[#7C7C7C]'

function Field({ label, required, children }) {
  return (
    <div className="flex w-full flex-col gap-1.5">
      <label className={labelCls}>
        {label}
        {required && '*'}
      </label>
      {children}
    </div>
  )
}

function ImgBoxIcon() {
  return (
    <svg className="h-[30px] w-[30px]" viewBox="0 0 24 24" fill="none" stroke="#7C7C7C" strokeWidth="2">
      <rect x="3" y="3" width="18" height="18" rx="2" />
      <circle cx="9" cy="10" r="1.6" />
      <path d="m6 18 5-5 4 4 3-3 3 3" />
    </svg>
  )
}

export default function AddLocationModal({ open, onClose, onSaved }) {
  const mapEl = useRef(null)
  const mapRef = useRef(null)
  const markerRef = useRef(null)

  const [coords, setCoords] = useState(null)
  const [addr, setAddr] = useState({ line1: 'حي النخيل، الرياض 13315', line2: 'طريق الأمير محمد بن سلمان', full: '' })
  const [form, setForm] = useState({ name: '', building_number: '', floor: '', extra_details: '', receiving_time: '' })
  const [images, setImages] = useState([])
  const [error, setError] = useState('')
  const createAddr = useCreateAddress()
  const saving = createAddr.isPending

  const setField = (k, v) => setForm((f) => ({ ...f, [k]: v }))

  useEffect(() => {
    if (!open) return
    loadLeaflet().then((L) => {
      if (!mapEl.current || mapRef.current) return
      const map = L.map(mapEl.current).setView(RIYADH, 12)
      mapRef.current = map
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '© OpenStreetMap' }).addTo(map)
      map.on('click', async (e) => {
        const { lat, lng } = e.latlng
        setCoords({ lat, lng })
        if (markerRef.current) markerRef.current.setLatLng(e.latlng)
        else markerRef.current = L.marker(e.latlng).addTo(map)
        setAddr(await reverseGeocode(lat, lng))
      })
      setTimeout(() => map.invalidateSize(), 150)
    })
    return () => {
      if (mapRef.current) {
        mapRef.current.remove()
        mapRef.current = null
        markerRef.current = null
      }
    }
  }, [open])

  if (!open) return null

  const onPickImages = (e) => {
    const files = Array.from(e.target.files || [])
    setImages((prev) => [...prev, ...files].slice(0, 4))
  }

  const save = async () => {
    if (!form.name.trim()) return setError('أدخل اسم الموقع')
    setError('')
    const fd = new FormData()
    Object.entries(form).forEach(([k, v]) => v && fd.append(k, v))
    if (addr.full || addr.line1) fd.append('address', addr.full || `${addr.line1} - ${addr.line2}`)
    if (coords) {
      fd.append('lat', String(coords.lat))
      fd.append('lng', String(coords.lng))
    }
    images.forEach((file) => fd.append('images[]', file))
    try {
      const res = await createAddr.mutateAsync(fd)
      onSaved?.(res.data)
      onClose()
    } catch (e) {
      setError(e.message)
    }
  }

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 p-4" onClick={onClose}>
      <div
        dir="rtl"
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[92vh] w-full max-w-[1000px] flex-col overflow-hidden rounded-[10px] bg-white shadow-2xl"
      >
        {/* header */}
        <div className="flex items-center justify-between px-[53px] pt-7">
          <button onClick={onClose} className="flex h-[30px] w-[30px] items-center justify-center rounded-full bg-[#F2F0F0] text-black hover:opacity-80" aria-label="إغلاق">
            <svg className="h-[18px] w-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"><path d="M6 6l12 12M18 6L6 18" /></svg>
          </button>
          <h2 className="text-[32px] font-semibold leading-[48px] text-brand-darker">اضافة موقع جديد</h2>
        </div>

        <div className="flex flex-col gap-[27px] overflow-y-auto px-[53px] py-7">
          {/* map (977×416, radius 10) */}
          <div ref={mapEl} className="h-[416px] w-full shrink-0 overflow-hidden rounded-[10px] bg-[#F9F9F9]" />

          {/* address (two lines, #454545) */}
          <div className="flex flex-col gap-1.5 text-right">
            <p className="text-[24px] font-semibold leading-9 text-[#454545]">{addr.line1}</p>
            <p className="text-[20px] font-normal leading-[30px] text-[#454545]">{addr.line2}</p>
          </div>

          {/* form (gap 24) */}
          <div className="flex flex-col gap-6">
            <Field label="اسم الموقع" required>
              <input className={inputCls} placeholder="خالد بن سعد المطيري" value={form.name} onChange={(e) => setField('name', e.target.value)} />
            </Field>

            {/* two columns: building (right) + floor (left) */}
            <div className="grid grid-cols-1 gap-x-[45px] gap-y-6 sm:grid-cols-2">
              <Field label="رقم المبنى" required>
                <input className={inputCls} placeholder="" value={form.building_number} onChange={(e) => setField('building_number', e.target.value)} />
              </Field>
              <Field label="الموقع في الدور" required>
                <input className={inputCls} placeholder="" value={form.floor} onChange={(e) => setField('floor', e.target.value)} />
              </Field>
            </div>

            <Field label="تفاصيل إضافية للعنوان">
              <input className={inputCls} placeholder="اضف بعض المعلومات" value={form.extra_details} onChange={(e) => setField('extra_details', e.target.value)} />
            </Field>

            {/* images: 4 boxes 230×166, radius 10 */}
            <div className="flex flex-col gap-2.5">
              <span className={labelCls}>صور الموقع (٤ صور كحد أقصى)</span>
              <div className="grid grid-cols-2 gap-[19px] sm:grid-cols-4">
                {Array.from({ length: 4 }).map((_, i) => {
                  const file = images[i]
                  return (
                    <label key={i} className="flex h-[166px] cursor-pointer flex-col items-center justify-center gap-1.5 overflow-hidden rounded-[10px] border border-[#D0D0D0] text-[#7C7C7C] transition-colors hover:border-brand">
                      {file ? (
                        <img src={URL.createObjectURL(file)} alt="" className="h-full w-full object-cover" />
                      ) : (
                        <>
                          <ImgBoxIcon />
                          <span className="text-[16px]">اضافة صورة</span>
                        </>
                      )}
                      {!file && <input type="file" accept="image/*" className="hidden" onChange={onPickImages} />}
                    </label>
                  )
                })}
              </div>
            </div>

            {/* receiving time with calendar icon */}
            <Field label="وقت الاستلام">
              <div className="flex h-[50px] w-full items-center gap-2 rounded-[6px] border border-[#D0D0D0] px-4">
                <svg className="h-6 w-6 shrink-0 text-[#7C7C7C]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 9h18M8 3v4M16 3v4" /></svg>
                <input className="h-full flex-1 bg-transparent text-right text-[16px] text-gray-900 outline-none placeholder:text-[#7C7C7C]" placeholder="اضف وقت الاستلام" value={form.receiving_time} onChange={(e) => setField('receiving_time', e.target.value)} />
              </div>
            </Field>

            {error && <p className="text-center text-sm font-medium text-red-600">{error}</p>}
          </div>
        </div>

        {/* footer: save button on the left (#006C4B, 207×60, radius 9.5) */}
        <div className="flex border-t border-gray-100 px-[53px] py-5">
          <button onClick={save} disabled={saving} style={{ backgroundColor: '#006C4B' }} className="h-[60px] w-[207px] rounded-[9.5px] text-[16px] font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-60">
            {saving ? '...جارٍ الحفظ' : 'حفظ التغيرات'}
          </button>
        </div>
      </div>
    </div>
  )
}
