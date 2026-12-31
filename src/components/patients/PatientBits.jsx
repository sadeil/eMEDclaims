import { ShieldCheck, ShieldOff } from 'lucide-react'
import { cx } from '../ui/Primitives'
import { useLang } from '../../i18n/LanguageProvider'

/** ISO date -> DD/MM/YYYY. Kept numeric and left-to-right in both languages. */
export function DateText({ value }) {
  if (!value) return <span className="text-ink-500">-</span>
  const [y, m, d] = value.split('-')
  return <span className="emed-ltr">{`${d}/${m}/${y}`}</span>
}

/** Bilingual record fields ({ en, ar }) pick the interface language. */
export const useLocalized = () => {
  const { lang } = useLang()
  return (v) => (v && typeof v === 'object' ? v[lang] || v.en || v.ar : v)
}

/** Whole years since an ISO date of birth. */
export const ageFrom = (dob) => {
  if (!dob) return null
  const [y, m, d] = dob.split('-').map(Number)
  const now = new Date()
  let age = now.getFullYear() - y
  if (now.getMonth() + 1 < m || (now.getMonth() + 1 === m && now.getDate() < d)) age -= 1
  return age
}

export function GenderPill({ gender }) {
  const { tv } = useLang()
  return (
    <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-line bg-white px-3 py-1 text-[12.5px] text-ink-700">
      <span className={gender === 'Male' ? 'text-sky-600' : 'text-pink-500'}>
        {gender === 'Male' ? '♂' : '♀'}
      </span>
      {tv(gender)}
    </span>
  )
}

/**
 * Insured or not, at a glance. Integrated and external insurance both count
 * as insured; the provider and card number live in the patient's profile.
 */
export function InsuranceBadge({ insurance }) {
  const { t } = useLang()
  const insured = insurance?.type === 'Integrated' || insurance?.type === 'External'
  const Icon = insured ? ShieldCheck : ShieldOff
  return (
    <span
      className={cx(
        'inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1 text-[12.5px] font-medium',
        insured ? 'bg-[#E9F7F1] text-[#0E9F6E]' : 'bg-[#F1F4F5] text-ink-600',
      )}
    >
      <Icon size={13} />
      {insured ? t('insurance.insured') : t('insurance.notInsured')}
    </span>
  )
}

const TONES = {
  Completed: 'bg-[#E9F7F1] text-[#0E9F6E]',
  Scheduled: 'bg-teal-50 text-teal-700',
  'No-Show': 'bg-[#FFF4E5] text-[#B45309]',
  Cancelled: 'bg-[#FEECEF] text-[#E11D48]',
}

/** Appointment status. */
export function RecordStatus({ status }) {
  const { tv } = useLang()
  return (
    <span
      className={cx(
        'inline-flex items-center whitespace-nowrap rounded-full px-3 py-1 text-[12.5px] font-medium',
        TONES[status] || 'bg-[#F1F4F5] text-ink-600',
      )}
    >
      {tv(status)}
    </span>
  )
}

/**
 * Initials on a soft teal disc. Arabic letters join when placed together, so
 * an Arabic name shows its first letter only.
 */
export function PatientAvatar({ name, size = 34, className }) {
  const { lang } = useLang()
  const text = (name?.[lang] || name?.en || name?.ar || '').trim()
  const parts = text.split(/\s+/)
  const initials =
    lang === 'ar'
      ? parts[0]?.[0] ?? ''
      : ((parts[0]?.[0] ?? '') + (parts.length > 1 ? parts[parts.length - 1][0] : '')).toUpperCase()
  return (
    <span
      aria-hidden="true"
      style={{ width: size, height: size, fontSize: Math.round(size * 0.38) }}
      className={cx(
        'inline-flex shrink-0 items-center justify-center rounded-full bg-teal-50 font-semibold text-teal-700 ring-1 ring-teal-100',
        className,
      )}
    >
      {initials}
    </span>
  )
}

/** Table cell classes shared by every Patients table (matches Doctors). */
export const TH = 'whitespace-nowrap px-4 py-[14px] text-start text-[13.5px] font-semibold'
export const TD = 'px-4 py-3.5 text-[13.5px] text-ink-800'
