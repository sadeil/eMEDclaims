import { forwardRef, useState } from 'react'
import { Check, ChevronDown, CheckCircle2, Eye, EyeOff, X, XCircle } from 'lucide-react'
import { PASSWORD_RULES } from '../../data/mockData'
import { useLang } from '../../i18n/LanguageProvider'

export const cx = (...parts) => parts.filter(Boolean).join(' ')

/* ---------------------------------------------------------------- Buttons */

const variants = {
  primary: 'bg-teal-600 text-white hover:bg-teal-700 border border-transparent',
  outline: 'bg-white text-ink-800 hover:bg-gray-50 border border-line',
  ghost: 'bg-white text-ink-700 hover:bg-gray-50 border border-line',
  subtle: 'bg-teal-50 text-teal-700 hover:bg-teal-100 border border-transparent',
}

export const Button = forwardRef(function Button(
  { variant = 'primary', className, icon: Icon, kbd, children, ...rest },
  ref,
) {
  return (
    <button
      ref={ref}
      type="button"
      className={cx(
        'inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-[13.5px] font-semibold',
        'transition-colors disabled:cursor-not-allowed disabled:opacity-50',
        variants[variant],
        className,
      )}
      {...rest}
    >
      {Icon ? <Icon size={16} strokeWidth={2} /> : null}
      {children}
      {kbd ? (
        <span className="emed-ltr ms-1 text-[12px] font-medium opacity-70">{kbd}</span>
      ) : null}
    </button>
  )
})

/* ----------------------------------------------------------------- Inputs */

export function Field({ label, required, children, className, hint }) {
  return (
    <div className={className}>
      <label className={cx('emed-label', required && 'emed-req')}>{label}</label>
      {children}
      {hint ? <p className="mt-1.5 text-[12.5px] text-ink-500">{hint}</p> : null}
    </div>
  )
}

export const TextInput = forwardRef(function TextInput({ className, ...rest }, ref) {
  return <input ref={ref} type="text" className={cx('emed-field', className)} {...rest} />
})

export function TextArea({ className, ...rest }) {
  return <textarea rows={4} className={cx('emed-field resize-y', className)} {...rest} />
}

/**
 * Option *values* stay in English so stored data, filters and lookups are
 * language-independent; only the visible label is translated.
 */
export function Select({ value, onChange, options, placeholder, className, ...rest }) {
  const { tv } = useLang()
  return (
    <div className={cx('relative', className)}>
      <select
        value={value}
        onChange={onChange}
        className={cx('emed-field appearance-none pe-9', !value && 'text-ink-500')}
        {...rest}
      >
        <option value="">{placeholder}</option>
        {options.map((o) => (
          <option key={o} value={o} className="text-ink-800">
            {tv(o)}
          </option>
        ))}
      </select>
      <ChevronDown
        size={16}
        className="pointer-events-none absolute end-3 top-1/2 -translate-y-1/2 text-ink-500"
      />
    </div>
  )
}

export function PasswordInput({ value, onChange, ...rest }) {
  const { t } = useLang()
  const [show, setShow] = useState(false)
  return (
    <div className="relative">
      <input
        type={show ? 'text' : 'password'}
        value={value}
        onChange={onChange}
        className="emed-field pe-10"
        {...rest}
      />
      <button
        type="button"
        onClick={() => setShow((s) => !s)}
        aria-label={show ? t('field.hidePassword') : t('field.showPassword')}
        className="absolute end-3 top-1/2 -translate-y-1/2 text-ink-500 hover:text-ink-700"
      >
        {show ? <Eye size={16} /> : <EyeOff size={16} />}
      </button>
    </div>
  )
}

/** The 4-rule checklist that appears under every password field in eMED. */
export function PasswordChecklist({ value }) {
  const { t } = useLang()
  return (
    <ul className="mt-2 space-y-1">
      {PASSWORD_RULES.map((rule) => {
        const ok = rule.test(value || '')
        return (
          <li key={rule.id} className="flex items-center gap-2 text-[13px]">
            {ok ? (
              <Check size={13} className="text-teal-600" strokeWidth={2.5} />
            ) : (
              <X size={13} className="text-ink-500" strokeWidth={2.5} />
            )}
            <span className={ok ? 'text-teal-700' : 'text-ink-600'}>{t(rule.labelKey)}</span>
          </li>
        )
      })}
    </ul>
  )
}

export const passwordIsValid = (v) => PASSWORD_RULES.every((r) => r.test(v || ''))

export function RadioGroup({ name, value, onChange, options = ['No', 'Yes'] }) {
  const { tv } = useLang()
  return (
    <div className="flex items-center gap-6 pt-1">
      {options.map((opt) => (
        <label key={opt} className="flex cursor-pointer items-center gap-2 text-[13.5px] text-ink-700">
          <span className="relative flex h-4 w-4 items-center justify-center">
            <input
              type="radio"
              name={name}
              checked={value === opt}
              onChange={() => onChange(opt)}
              className="peer h-4 w-4 cursor-pointer appearance-none rounded-full border border-gray-300 checked:border-teal-600"
            />
            <span className="pointer-events-none absolute h-2 w-2 rounded-full bg-teal-600 opacity-0 peer-checked:opacity-100" />
          </span>
          {tv(opt)}
        </label>
      ))}
    </div>
  )
}

export function Checkbox({ checked, onChange, label, className }) {
  return (
    <label className={cx('inline-flex cursor-pointer items-center gap-2', className)}>
      <span className="relative flex h-[18px] w-[18px] items-center justify-center">
        <input
          type="checkbox"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          className="peer h-[18px] w-[18px] cursor-pointer appearance-none rounded-full border border-gray-300 bg-white checked:border-teal-600 checked:bg-teal-600"
        />
        <Check
          size={11}
          strokeWidth={3.5}
          className="pointer-events-none absolute text-white opacity-0 peer-checked:opacity-100"
        />
      </span>
      {label ? <span className="text-[13.5px]">{label}</span> : null}
    </label>
  )
}

/* ----------------------------------------------------------------- Badges */

export function StatusPill({ status }) {
  const { tv } = useLang()
  const active = status === 'Active'
  return (
    <span
      className={cx(
        'inline-flex items-center rounded-full px-3 py-1 text-[12.5px] font-medium',
        active ? 'bg-[#E9F7F1] text-[#0E9F6E]' : 'bg-[#FEECEF] text-[#E11D48]',
      )}
    >
      {tv(status)}
    </span>
  )
}

/** Doctors table / Doctor Details variant -- includes a leading icon. */
export function StatusPillIcon({ status }) {
  const { tv } = useLang()
  const active = status === 'Active'
  return (
    <span
      className={cx(
        'inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[12.5px] font-medium',
        active ? 'bg-[#E9F7F1] text-[#0E9F6E]' : 'bg-[#FEECEF] text-[#E11D48]',
      )}
    >
      {active ? <CheckCircle2 size={13} /> : <XCircle size={13} />}
      {tv(status)}
    </span>
  )
}

export function RolePill({ role }) {
  const { tv } = useLang()
  return (
    <span className="inline-flex items-center rounded-full border border-line bg-white px-3 py-1 text-[12.5px] font-medium text-ink-700">
      {tv(role)}
    </span>
  )
}

export function Chip({ children }) {
  return (
    <span className="inline-flex items-center whitespace-nowrap rounded-md border border-line bg-[#F6F8F9] px-2.5 py-1 text-[12.5px] text-ink-700">
      {children}
    </span>
  )
}

/* ------------------------------------------------------------------ Cards */

export function Card({ className, children, ...rest }) {
  return (
    <div className={cx('rounded-card border border-line bg-white shadow-card', className)} {...rest}>
      {children}
    </div>
  )
}

/* ----------------------------------------------------------------- Modals */

export function Modal({ open, onClose, title, children, footer, width = 'max-w-[600px]', id }) {
  const { t } = useLang()
  if (!open) return null
  return (
    <div className="fixed inset-0 z-[70] flex items-start justify-center overflow-y-auto bg-[#0B2620]/45 p-6 pt-[14vh]">
      <div
        id={id}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={cx('w-full rounded-xl bg-white shadow-modal', width)}
      >
        <div className="flex items-start justify-between px-7 pb-4 pt-6">
          <h2 className="text-[19px] font-bold text-ink-900">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={t('common.close')}
            className="-me-1 rounded p-1 text-ink-600 hover:bg-gray-100 hover:text-ink-800"
          >
            <X size={18} />
          </button>
        </div>
        <div className="border-t border-line px-7 py-6">{children}</div>
        {footer ? <div className="flex justify-end gap-3 px-7 pb-6">{footer}</div> : null}
      </div>
    </div>
  )
}
