import { useMemo, useRef, useState } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  Clock,
  Copy,
  Globe,
  Info,
  LayoutGrid,
  Mail,
  MapPin,
  Phone,
  Plus,
  RotateCcw,
  Trash2,
  Upload,
} from 'lucide-react'
import ActionBar from '../components/layout/ActionBar'
import ClinicLogo from '../components/clinic/ClinicLogo'
import { SERVICE_ICONS, serviceIcon } from '../components/clinic/serviceIcons'
import { Button, Card, Modal, TextArea, cx } from '../components/ui/Primitives'
import { useApp } from '../store/AppStore'
import { useLang } from '../i18n/LanguageProvider'

/* ------------------------------------------------------------- Sections */

const SECTIONS = [
  { id: 'basic', icon: Info, keys: ['logo', 'name', 'tagline', 'type', 'specialty', 'description', 'status'] },
  { id: 'contact', icon: Phone, keys: ['phone', 'altPhone', 'email', 'website'] },
  { id: 'services', icon: LayoutGrid, keys: ['services'] },
  { id: 'hours', icon: Clock, keys: ['hours'] },
  { id: 'address', icon: MapPin, keys: ['city', 'country', 'address'] },
]

const PHONE_RE = /^\+?[\d\s-]{7,20}$/
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const WEB_RE = /^(https?:\/\/)?[\w-]+(\.[\w-]+)+(\/\S*)?$/i

/** Every day carries times, even a closed one, so reopening it has a sensible default. */
const normalize = (clinic) => ({
  ...clinic,
  logo: clinic.logo ?? null,
  hours: clinic.hours.map((h) => ({
    day: h.day,
    closed: !!h.closed,
    start: h.start || '08:00',
    end: h.end || '16:00',
  })),
})

const sectionSlice = (data, section) =>
  JSON.stringify(SECTIONS.find((s) => s.id === section).keys.map((k) => data[k]))

/** Returns `{ 'field.path': 'error.key' }`; an empty object means the draft can be saved. */
function validate(d) {
  const e = {}
  const need = (path, v) => {
    if (!String(v ?? '').trim()) e[path] = 'clinicEdit.errRequired'
  }
  need('name.ar', d.name.ar)
  need('name.en', d.name.en)
  need('type.ar', d.type.ar)
  need('type.en', d.type.en)

  if (!d.phone.trim()) e.phone = 'clinicEdit.errRequired'
  else if (!PHONE_RE.test(d.phone.trim())) e.phone = 'clinicEdit.errPhone'
  if (d.altPhone.trim() && !PHONE_RE.test(d.altPhone.trim())) e.altPhone = 'clinicEdit.errPhone'
  if (!d.email.trim()) e.email = 'clinicEdit.errRequired'
  else if (!EMAIL_RE.test(d.email.trim())) e.email = 'clinicEdit.errEmail'
  if (d.website.trim() && !WEB_RE.test(d.website.trim())) e.website = 'clinicEdit.errWebsite'

  d.services.forEach((s, i) => {
    need(`services.${i}.ar`, s.ar)
    need(`services.${i}.en`, s.en)
  })
  d.hours.forEach((h, i) => {
    if (!h.closed && !(h.start && h.end && h.start < h.end)) e[`hours.${i}`] = 'clinicEdit.errHours'
  })

  need('city.ar', d.city.ar)
  need('city.en', d.city.en)
  need('country.ar', d.country.ar)
  need('country.en', d.country.en)
  return e
}

const sectionOfError = (path) => {
  const root = path.split('.')[0]
  return SECTIONS.find((s) => s.keys.includes(root))?.id
}

/* ----------------------------------------------------------------- Logo */

const LOGO_TYPES = ['image/png', 'image/jpeg', 'image/svg+xml', 'image/webp']
const LOGO_MAX_BYTES = 2 * 1024 * 1024
// Logos are scaled down before saving so the stored record stays small.
const LOGO_MAX_SIDE = 320

/** Resolves to a PNG data URL no larger than LOGO_MAX_SIDE on either side. */
const readLogo = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onerror = reject
    reader.onload = () => {
      const img = new Image()
      img.onerror = reject
      img.onload = () => {
        // SVGs without a declared size report zero, so they get the full box.
        const w0 = img.naturalWidth || LOGO_MAX_SIDE
        const h0 = img.naturalHeight || LOGO_MAX_SIDE
        const scale = Math.min(1, LOGO_MAX_SIDE / Math.max(w0, h0))
        const canvas = document.createElement('canvas')
        canvas.width = Math.round(w0 * scale)
        canvas.height = Math.round(h0 * scale)
        canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height)
        resolve(canvas.toDataURL('image/png'))
      }
      img.src = reader.result
    }
    reader.readAsDataURL(file)
  })

function LogoField({ name, value, onChange }) {
  const { t } = useLang()
  const input = useRef(null)
  const [error, setError] = useState(null)
  const [dragging, setDragging] = useState(false)

  const take = async (file) => {
    if (!file) return
    if (!LOGO_TYPES.includes(file.type)) return setError('clinicEdit.errLogoType')
    if (file.size > LOGO_MAX_BYTES) return setError('clinicEdit.errLogoSize')
    try {
      onChange(await readLogo(file))
      setError(null)
    } catch {
      setError('clinicEdit.errLogoRead')
    }
  }

  return (
    <div>
      <p className="emed-label">{t('clinicEdit.logo')}</p>
      <div
        onDragOver={(e) => {
          e.preventDefault()
          setDragging(true)
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault()
          setDragging(false)
          take(e.dataTransfer.files?.[0])
        }}
        className={cx(
          'flex flex-wrap items-center gap-5 rounded-xl border border-dashed p-4 transition-colors',
          dragging ? 'border-teal-400 bg-teal-50/60' : 'border-line bg-[#FBFCFC]',
          error && 'border-red-300',
        )}
      >
        <ClinicLogo name={name} logo={value} className="border border-line bg-white" />
        <div className="min-w-0 flex-1">
          <p className="text-[13.5px] font-semibold text-ink-800">
            {value ? t('clinicEdit.logoCustom') : t('clinicEdit.logoDefault')}
          </p>
          <p className="mt-1 text-[12px] leading-relaxed text-ink-500">{t('clinicEdit.logoHint')}</p>
          <div className="mt-3 flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => input.current?.click()}
              className="inline-flex items-center gap-2 rounded-lg bg-teal-600 px-3.5 py-2 text-[12.5px] font-semibold text-white hover:bg-teal-700"
            >
              <Upload size={14} />
              {value ? t('clinicEdit.logoChange') : t('clinicEdit.logoUpload')}
            </button>
            {value ? (
              <button
                type="button"
                onClick={() => {
                  onChange(null)
                  setError(null)
                }}
                className="inline-flex items-center gap-2 rounded-lg border border-line bg-white px-3.5 py-2 text-[12.5px] font-semibold text-ink-700 hover:border-red-200 hover:bg-red-50 hover:text-red-600"
              >
                <RotateCcw size={14} />
                {t('clinicEdit.logoRemove')}
              </button>
            ) : null}
          </div>
          <FieldError code={error} />
        </div>
        <input
          ref={input}
          type="file"
          accept={LOGO_TYPES.join(',')}
          className="hidden"
          onChange={(e) => {
            take(e.target.files?.[0])
            // Clearing lets the same file be picked again after removing it.
            e.target.value = ''
          }}
        />
      </div>
    </div>
  )
}

/* ---------------------------------------------------------- Form pieces */

function FieldError({ code }) {
  const { t } = useLang()
  return code ? <p className="mt-1.5 text-[12px] font-medium text-red-600">{t(code)}</p> : null
}

function LangCaption({ lang }) {
  const { t } = useLang()
  return (
    <p className="mb-1.5 flex items-center gap-1.5 text-[11.5px] font-medium text-ink-500">
      <span className="rounded bg-[#EEF3F3] px-1.5 py-0.5 text-[10.5px] font-bold text-teal-700">
        {lang === 'ar' ? 'ع' : 'EN'}
      </span>
      {t(lang === 'ar' ? 'clinicEdit.inArabic' : 'clinicEdit.inEnglish')}
    </p>
  )
}

/** `bare` drops the language caption, for rows that share one column header. */
function LangInput({ lang, value, onChange, error, multiline, placeholder, bare }) {
  const Input = multiline ? TextArea : 'input'
  return (
    <div>
      {bare ? null : <LangCaption lang={lang} />}
      <Input
        dir={lang === 'ar' ? 'rtl' : 'ltr'}
        lang={lang}
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        rows={multiline ? 3 : undefined}
        className={cx('emed-field', error && 'border-red-300 bg-red-50/40')}
      />
      <FieldError code={error} />
    </div>
  )
}

/** One label over an Arabic and an English input, each typed in its own direction. */
function BilingualField({ label, hint, required, value, onChange, errors = {}, multiline }) {
  return (
    <div>
      <p className={cx('emed-label', required && 'emed-req')}>{label}</p>
      {hint ? <p className="-mt-1 mb-2.5 text-[12px] text-ink-500">{hint}</p> : null}
      <div className="grid gap-3 md:grid-cols-2">
        <LangInput
          lang="ar"
          value={value.ar}
          error={errors.ar}
          multiline={multiline}
          onChange={(ar) => onChange({ ...value, ar })}
        />
        <LangInput
          lang="en"
          value={value.en}
          error={errors.en}
          multiline={multiline}
          onChange={(en) => onChange({ ...value, en })}
        />
      </div>
    </div>
  )
}

/** Contact values are Latin, so the whole control runs left to right in both languages. */
function LtrField({ label, required, icon: Icon, value, onChange, error, placeholder, type = 'text' }) {
  return (
    <div>
      <p className={cx('emed-label', required && 'emed-req')}>{label}</p>
      <div
        dir="ltr"
        className={cx(
          'flex overflow-hidden rounded-lg border bg-[#F7F9FA] transition-colors focus-within:border-teal-400 focus-within:bg-white focus-within:ring-2 focus-within:ring-teal-100',
          error ? 'border-red-300' : 'border-line',
        )}
      >
        <span className="flex w-11 shrink-0 items-center justify-center border-e border-line text-teal-600">
          <Icon size={16} />
        </span>
        <input
          type={type}
          value={value}
          placeholder={placeholder}
          onChange={(e) => onChange(e.target.value)}
          className="min-w-0 flex-1 bg-transparent px-3.5 py-2.5 text-[14px] text-ink-800 outline-none placeholder:text-ink-500"
        />
      </div>
      <FieldError code={error} />
    </div>
  )
}

function Switch({ checked, onChange, label }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={cx(
        'relative inline-flex h-[22px] w-[40px] shrink-0 items-center rounded-full transition-colors',
        checked ? 'bg-teal-600' : 'bg-gray-300',
      )}
    >
      <span
        className={cx(
          'absolute top-[3px] h-4 w-4 rounded-full bg-white shadow transition-all',
          checked ? 'start-[21px]' : 'start-[3px]',
        )}
      />
    </button>
  )
}

/* ------------------------------------------------------------- Sections */

function BasicSection({ draft, set, errors }) {
  const { t } = useLang()
  const err = (k) => ({ ar: errors[`${k}.ar`], en: errors[`${k}.en`] })
  return (
    <div className="space-y-6">
      <LogoField name={draft.name} value={draft.logo} onChange={(logo) => set({ logo })} />
      <BilingualField
        label={t('clinicEdit.clinicName')}
        required
        value={draft.name}
        errors={err('name')}
        onChange={(name) => set({ name })}
      />
      <BilingualField
        label={t('clinicEdit.tagline')}
        hint={t('clinicEdit.taglineHint')}
        value={draft.tagline}
        onChange={(tagline) => set({ tagline })}
      />
      <div className="space-y-6">
        <BilingualField
          label={t('clinic.type')}
          required
          value={draft.type}
          errors={err('type')}
          onChange={(type) => set({ type })}
        />
        <BilingualField
          label={t('clinic.specialty')}
          value={draft.specialty}
          onChange={(specialty) => set({ specialty })}
        />
      </div>
      <BilingualField
        label={t('clinic.description')}
        multiline
        value={draft.description}
        onChange={(description) => set({ description })}
      />

      <div>
        <p className="emed-label">{t('clinicEdit.status')}</p>
        <div className="inline-flex rounded-lg border border-line bg-[#F7F9FA] p-1">
          {['Active', 'Inactive'].map((s) => {
            const on = draft.status === s
            return (
              <button
                key={s}
                type="button"
                onClick={() => set({ status: s })}
                className={cx(
                  'inline-flex items-center gap-2 rounded-md px-4 py-1.5 text-[13px] font-semibold transition-colors',
                  on ? 'bg-white text-ink-900 shadow-card' : 'text-ink-500 hover:text-ink-800',
                )}
              >
                <span
                  className={cx(
                    'h-2 w-2 rounded-full',
                    s === 'Active' ? 'bg-[#0E9F6E]' : 'bg-[#E11D48]',
                    !on && 'opacity-40',
                  )}
                />
                {t(`clinic.status${s}`)}
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}

function ContactSection({ draft, set, errors }) {
  const { t } = useLang()
  return (
    <div className="grid gap-6 md:grid-cols-2">
      <LtrField
        label={t('clinic.mainPhone')}
        required
        icon={Phone}
        type="tel"
        placeholder="+970 59 000 0000"
        value={draft.phone}
        error={errors.phone}
        onChange={(phone) => set({ phone })}
      />
      <LtrField
        label={t('clinic.altPhone')}
        icon={Phone}
        type="tel"
        placeholder="+970 59 000 0000"
        value={draft.altPhone}
        error={errors.altPhone}
        onChange={(altPhone) => set({ altPhone })}
      />
      <LtrField
        label={t('clinic.email')}
        required
        icon={Mail}
        type="email"
        placeholder="info@clinic.ps"
        value={draft.email}
        error={errors.email}
        onChange={(email) => set({ email })}
      />
      <LtrField
        label={t('clinic.website')}
        icon={Globe}
        placeholder="https://www.clinic.ps"
        value={draft.website}
        error={errors.website}
        onChange={(website) => set({ website })}
      />
    </div>
  )
}

function IconPicker({ value, onChange }) {
  const { t } = useLang()
  const [open, setOpen] = useState(false)
  const Current = serviceIcon(value)
  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label={t('clinicEdit.chooseIcon')}
        title={t('clinicEdit.chooseIcon')}
        className="flex h-[42px] items-center gap-1 rounded-lg border border-line bg-white px-2.5 text-teal-600 hover:border-teal-300"
      >
        <Current size={18} />
        <ChevronDown size={13} className="text-ink-500" />
      </button>
      {open ? (
        <>
          <button
            type="button"
            aria-hidden="true"
            tabIndex={-1}
            className="fixed inset-0 z-10 cursor-default"
            onClick={() => setOpen(false)}
          />
          <div className="absolute start-0 top-full z-20 mt-1.5 grid w-[204px] grid-cols-5 gap-1 rounded-lg border border-line bg-white p-2 shadow-tooltip">
            {Object.entries(SERVICE_ICONS).map(([key, Icon]) => (
              <button
                key={key}
                type="button"
                onClick={() => {
                  onChange(key)
                  setOpen(false)
                }}
                className={cx(
                  'flex h-9 w-9 items-center justify-center rounded-md transition-colors',
                  key === value ? 'bg-teal-600 text-white' : 'text-ink-600 hover:bg-teal-50 hover:text-teal-700',
                )}
              >
                <Icon size={17} />
              </button>
            ))}
          </div>
        </>
      ) : null}
    </div>
  )
}

function ServicesSection({ draft, set, errors }) {
  const { t } = useLang()
  const update = (i, patch) =>
    set({ services: draft.services.map((s, j) => (j === i ? { ...s, ...patch } : s)) })
  const remove = (i) => set({ services: draft.services.filter((_, j) => j !== i) })
  const add = () =>
    set({ services: [...draft.services, { id: `s${Date.now()}`, icon: 'general', ar: '', en: '' }] })

  return (
    <div>
      {draft.services.length === 0 ? (
        <p className="rounded-lg bg-[#F7F9FA] px-4 py-6 text-center text-[13px] text-ink-500">
          {t('clinicEdit.noServices')}
        </p>
      ) : (
        <ul className="space-y-2.5">
          <li aria-hidden="true" className="hidden items-center gap-3 px-3.5 md:flex">
            <span className="w-6 shrink-0" />
            <span className="w-[58px] shrink-0" />
            <div className="grid flex-1 grid-cols-2 gap-3">
              <LangCaption lang="ar" />
              <LangCaption lang="en" />
            </div>
            <span className="w-[42px] shrink-0" />
          </li>
          {draft.services.map((s, i) => (
            <li key={s.id} className="rounded-xl border border-line bg-[#FBFCFC] p-3">
              <div className="flex items-start gap-3">
                <span className="mt-[9px] flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-teal-50 text-[11.5px] font-bold text-teal-700">
                  {i + 1}
                </span>
                <div>
                  <IconPicker value={s.icon} onChange={(icon) => update(i, { icon })} />
                </div>
                <div className="grid min-w-0 flex-1 gap-3 md:grid-cols-2">
                  <LangInput
                    lang="ar"
                    bare
                    value={s.ar}
                    error={errors[`services.${i}.ar`]}
                    onChange={(ar) => update(i, { ar })}
                  />
                  <LangInput
                    lang="en"
                    bare
                    value={s.en}
                    error={errors[`services.${i}.en`]}
                    onChange={(en) => update(i, { en })}
                  />
                </div>
                <button
                  type="button"
                  onClick={() => remove(i)}
                  aria-label={t('clinicEdit.removeService')}
                  title={t('clinicEdit.removeService')}
                  className="flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-lg border border-line bg-white text-ink-500 transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
      <button
        type="button"
        onClick={add}
        className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-teal-300 bg-teal-50/40 py-3 text-[13px] font-semibold text-teal-700 transition-colors hover:bg-teal-50"
      >
        <Plus size={16} />
        {t('clinicEdit.addService')}
      </button>
    </div>
  )
}

function HoursSection({ draft, set, errors }) {
  const { t, tv } = useLang()
  const update = (i, patch) =>
    set({ hours: draft.hours.map((h, j) => (j === i ? { ...h, ...patch } : h)) })
  const firstOpen = draft.hours.find((h) => !h.closed)
  const applyToAll = () =>
    firstOpen &&
    set({
      hours: draft.hours.map((h) => (h.closed ? h : { ...h, start: firstOpen.start, end: firstOpen.end })),
    })

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-[12.5px] text-ink-500">{t('clinicEdit.hoursHint')}</p>
        <button
          type="button"
          onClick={applyToAll}
          disabled={!firstOpen}
          className="inline-flex items-center gap-2 rounded-lg border border-line bg-white px-3 py-1.5 text-[12.5px] font-semibold text-ink-700 hover:bg-gray-50 disabled:opacity-50"
        >
          <Copy size={14} />
          {t('clinicEdit.applyToAll', { day: firstOpen ? tv(firstOpen.day) : '' })}
        </button>
      </div>

      <div className="overflow-hidden rounded-xl border border-line">
        {draft.hours.map((h, i) => {
          const open = !h.closed
          const err = errors[`hours.${i}`]
          return (
            <div
              key={h.day}
              className={cx(
                'flex flex-wrap items-center gap-x-5 gap-y-2 border-b border-line px-4 py-3 last:border-0',
                !open && 'bg-[#FAFBFB]',
                err && 'bg-red-50/50',
              )}
            >
              <p className="w-[92px] text-[13.5px] font-bold text-ink-800">{tv(h.day)}</p>
              <div className="flex w-[110px] items-center gap-2.5">
                <Switch
                  checked={open}
                  onChange={(v) => update(i, { closed: !v })}
                  label={t('clinicEdit.openOn', { day: tv(h.day) })}
                />
                <span className={cx('text-[12.5px] font-medium', open ? 'text-teal-700' : 'text-[#E11D48]')}>
                  {open ? t('clinicEdit.open') : t('clinic.closed')}
                </span>
              </div>
              {open ? (
                // From and To follow the reading order; each time itself stays left to right.
                <div className="flex items-center gap-2">
                  <input
                    type="time"
                    dir="ltr"
                    value={h.start}
                    onChange={(e) => update(i, { start: e.target.value })}
                    aria-label={t('clinicEdit.from')}
                    className="emed-field w-[128px] py-2"
                  />
                  <span className="text-ink-500">–</span>
                  <input
                    type="time"
                    dir="ltr"
                    value={h.end}
                    onChange={(e) => update(i, { end: e.target.value })}
                    aria-label={t('clinicEdit.to')}
                    className="emed-field w-[128px] py-2"
                  />
                </div>
              ) : (
                <p className="text-[12.5px] text-ink-500">{t('clinicEdit.closedAllDay')}</p>
              )}
              {err ? <p className="w-full text-[12px] font-medium text-red-600">{t(err)}</p> : null}
            </div>
          )
        })}
      </div>
    </div>
  )
}

function AddressSection({ draft, set, errors }) {
  const { t } = useLang()
  const err = (k) => ({ ar: errors[`${k}.ar`], en: errors[`${k}.en`] })
  return (
    <div className="space-y-6">
      <div className="space-y-6">
        <BilingualField
          label={t('clinic.city')}
          required
          value={draft.city}
          errors={err('city')}
          onChange={(city) => set({ city })}
        />
        <BilingualField
          label={t('clinic.country')}
          required
          value={draft.country}
          errors={err('country')}
          onChange={(country) => set({ country })}
        />
      </div>
      <BilingualField
        label={t('clinic.detailedAddress')}
        hint={t('clinicEdit.addressHint')}
        multiline
        value={draft.address}
        onChange={(address) => set({ address })}
      />
    </div>
  )
}

const SECTION_BODY = {
  basic: BasicSection,
  contact: ContactSection,
  services: ServicesSection,
  hours: HoursSection,
  address: AddressSection,
}

/* ----------------------------------------------------------------- Page */

export default function ClinicEdit() {
  const { section } = useParams()
  const { clinic, updateClinic, notify } = useApp()
  const { t, isRtl } = useLang()
  const navigate = useNavigate()

  const original = useMemo(() => normalize(clinic), [clinic])
  const [draft, setDraft] = useState(original)
  const [errors, setErrors] = useState({})
  const [confirmLeave, setConfirmLeave] = useState(false)

  const current = SECTIONS.find((s) => s.id === section)
  if (!current) return <Navigate to="/clinic/edit/basic" replace />

  const set = (patch) => {
    const next = { ...draft, ...patch }
    setDraft(next)
    // Once a save has flagged problems, re-check as the user fixes them.
    if (Object.keys(errors).length) setErrors(validate(next))
  }

  const dirtySections = SECTIONS.filter((s) => sectionSlice(draft, s.id) !== sectionSlice(original, s.id)).map(
    (s) => s.id,
  )
  const errorSections = new Set(Object.keys(errors).map(sectionOfError))
  const dirty = dirtySections.length > 0

  const goTo = (id) => navigate(`/clinic/edit/${id}`, { replace: true })

  const save = () => {
    const found = validate(draft)
    setErrors(found)
    const keys = Object.keys(found)
    if (keys.length) {
      // Show the first section that needs attention, preferring the one on screen.
      const target = errorSections.has(section) ? section : sectionOfError(keys[0])
      if (target !== section) goTo(target)
      notify(t('clinicEdit.fixErrors'))
      return
    }
    const trimmed = { ...draft }
    ;['phone', 'altPhone', 'email', 'website'].forEach((k) => (trimmed[k] = draft[k].trim()))
    updateClinic(trimmed)
    notify(t('toast.clinicUpdated'))
    navigate('/clinic')
  }

  const leave = () => (dirty ? setConfirmLeave(true) : navigate('/clinic'))

  const Body = SECTION_BODY[current.id]
  const BackIcon = isRtl ? ArrowRight : ArrowLeft

  return (
    <>
      <ActionBar
        crumbs={[
          { label: t('clinic.settings') },
          { label: t('clinic.title'), to: '/clinic' },
          { label: t('clinicEdit.crumb') },
        ]}
      />

      <div className="px-8 pb-28">
        <Card className="mb-5 flex items-center gap-4 px-6 py-5">
          <button
            type="button"
            onClick={leave}
            aria-label={t('clinicEdit.back')}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-line text-ink-700 hover:bg-gray-50"
          >
            <BackIcon size={17} />
          </button>
          <div>
            <h1 className="text-[21px] font-bold text-ink-900">{t('clinicEdit.title')}</h1>
            <p className="mt-0.5 text-[12.5px] text-ink-500">{t('clinicEdit.subtitle')}</p>
          </div>
        </Card>

        <div className="grid items-start gap-5 lg:grid-cols-[250px_minmax(0,1fr)]">
          {/* Section list */}
          <Card className="p-2.5 lg:sticky lg:top-5">
            <nav className="space-y-1">
              {SECTIONS.map((s) => {
                const active = s.id === section
                const hasError = errorSections.has(s.id)
                const changed = dirtySections.includes(s.id)
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => goTo(s.id)}
                    className={cx(
                      'flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-start text-[13.5px] font-medium transition-colors',
                      active ? 'bg-teal-50 text-teal-800' : 'text-ink-700 hover:bg-gray-50',
                    )}
                  >
                    <span
                      className={cx(
                        'flex h-8 w-8 shrink-0 items-center justify-center rounded-lg',
                        active ? 'bg-teal-600 text-white' : 'bg-[#F1F5F5] text-teal-700',
                      )}
                    >
                      <s.icon size={16} />
                    </span>
                    <span className="flex-1">{t(`clinicEdit.section.${s.id}`)}</span>
                    {hasError ? (
                      <span className="h-2 w-2 rounded-full bg-red-500" title={t('clinicEdit.hasErrors')} />
                    ) : changed ? (
                      <span className="h-2 w-2 rounded-full bg-amber-400" title={t('clinicEdit.unsaved')} />
                    ) : null}
                  </button>
                )
              })}
            </nav>
          </Card>

          {/* Active section */}
          <Card className="overflow-visible">
            <div className="flex items-center gap-3.5 border-b border-line px-6 py-5">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-50 text-teal-600">
                <current.icon size={19} />
              </span>
              <div>
                <h2 className="text-[16px] font-bold text-ink-900">{t(`clinicEdit.section.${current.id}`)}</h2>
                <p className="mt-0.5 text-[12.5px] text-ink-500">{t(`clinicEdit.desc.${current.id}`)}</p>
              </div>
            </div>
            <div className="px-6 py-6">
              <Body draft={draft} set={set} errors={errors} />
            </div>
          </Card>
        </div>
      </div>

      {/* Save bar, pinned to the bottom of the content area */}
      <div className="fixed bottom-0 end-0 start-[250px] z-30 border-t border-line bg-white/95 px-8 py-3.5 backdrop-blur">
        <div className="flex items-center gap-3">
          <p className="flex items-center gap-2 text-[12.5px] text-ink-500">
            {dirty ? (
              <>
                <span className="h-2 w-2 rounded-full bg-amber-400" />
                {t('clinicEdit.unsavedCount', { count: dirtySections.length })}
              </>
            ) : (
              <>
                <Check size={14} className="text-teal-600" />
                {t('clinicEdit.noChanges')}
              </>
            )}
          </p>
          <div className="ms-auto flex items-center gap-3">
            <Button variant="outline" onClick={leave}>
              {t('common.cancel')}
            </Button>
            <Button icon={Check} onClick={save} disabled={!dirty}>
              {t('clinicEdit.save')}
            </Button>
          </div>
        </div>
      </div>

      <Modal
        open={confirmLeave}
        onClose={() => setConfirmLeave(false)}
        title={t('clinicEdit.discardTitle')}
        width="max-w-[460px]"
        footer={
          <>
            <Button variant="outline" onClick={() => setConfirmLeave(false)}>
              {t('clinicEdit.keepEditing')}
            </Button>
            <Button
              className="bg-red-600 hover:bg-red-700"
              onClick={() => {
                setConfirmLeave(false)
                navigate('/clinic')
              }}
            >
              {t('clinicEdit.discard')}
            </Button>
          </>
        }
      >
        <p className="text-[13.5px] text-ink-700">{t('clinicEdit.discardBody')}</p>
      </Modal>
    </>
  )
}
