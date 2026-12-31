import { useEffect, useMemo, useRef, useState } from 'react'
import {
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Info,
  Plus,
  Search,
  UserRoundPlus,
  X,
} from 'lucide-react'
import { VISIT_TYPES } from '../../data/mockData'
import { useApp } from '../../store/AppStore'
import { useLang } from '../../i18n/LanguageProvider'
import { cx } from '../ui/Primitives'

// Step order is fixed; only the label follows the language.
const STEPS = [
  { n: 1, labelKey: 'walkin.stepDoctor' },
  { n: 2, labelKey: 'walkin.stepPatient' },
  { n: 3, labelKey: 'walkin.stepVisit' },
]

const initial = (name) => (name || '?').replace(/^Dr\.?\s*/i, '').trim()[0]?.toUpperCase() || '?'

/** A doctor can take walk-ins only when they actually have working days set. */
export const hasSchedule = (doctor) => Boolean(doctor?.workingHours?.some((h) => h.enabled))

/* ------------------------------------------------------------ Sub-elements */

function Stepper({ current }) {
  const { t } = useLang()
  return (
    <div className="flex items-center">
      {STEPS.map((s, i) => {
        const done = current > s.n
        const active = current === s.n
        return (
          <div key={s.n} className="flex items-center">
            <div className="flex items-center gap-2">
              <span
                className={cx(
                  'flex h-[26px] w-[26px] items-center justify-center rounded-full text-[12px] font-bold',
                  done || active ? 'bg-teal-600 text-white' : 'bg-[#EDF1F2] text-ink-500',
                )}
              >
                {done ? <Check size={14} strokeWidth={3} /> : s.n}
              </span>
              <span
                className={cx(
                  'text-[13.5px]',
                  active ? 'font-semibold text-ink-900' : done ? 'font-medium text-ink-800' : 'text-ink-500',
                )}
              >
                {t(s.labelKey)}
              </span>
            </div>
            {i < STEPS.length - 1 ? <span className="mx-3 h-px w-[46px] bg-[#DDE4E6]" /> : null}
          </div>
        )
      })}
    </div>
  )
}

function Avatar({ name, tone = 'teal', size = 38 }) {
  return (
    <span
      style={{ height: size, width: size }}
      className={cx(
        'flex shrink-0 items-center justify-center rounded-full text-[14px] font-bold',
        tone === 'teal' ? 'bg-teal-50 text-teal-700' : 'bg-[#EDF1F2] text-ink-600',
      )}
    >
      {initial(name)}
    </span>
  )
}

function Dot({ tone }) {
  const tones = { teal: 'bg-teal-500', gray: 'bg-ink-500', amber: 'bg-amber-500' }
  return <span className={cx('inline-block h-1.5 w-1.5 rounded-full', tones[tone])} />
}

/* ------------------------------------------------------ Step 1: the doctor */

function DoctorStep({ doctors, queueFor, onPick }) {
  const { t, tv, isRtl } = useLang()
  // The row chevron points into the flow, which reverses with direction.
  const Chevron = isRtl ? ChevronLeft : ChevronRight
  return (
    <div data-tour="walkin-step-doctor">
      <p className="mb-4 text-[13.5px] text-ink-600">{t('walkin.chooseDoctor')}</p>
      {doctors.length === 0 ? (
        <div className="flex h-[300px] items-center justify-center rounded-xl bg-[#F1F4F5] px-6 text-center">
          <p className="text-[15px] font-semibold text-ink-600">{t('walkin.noDoctorsAvailable')}</p>
        </div>
      ) : null}
      <div className="space-y-3">
        {doctors.map((d) => {
          const schedule = hasSchedule(d)
          const waiting = queueFor(d.id).filter((q) => q.status === 'waiting').length
          const wait = Math.max(1, waiting * 12)
          return (
            <button
              key={d.id}
              type="button"
              disabled={!schedule}
              onClick={() => onPick(d.id)}
              data-testid={`walkin-doctor-${d.id}`}
              className={cx(
                'flex w-full items-center gap-3 rounded-xl border px-4 py-3.5 text-start transition-colors',
                schedule
                  ? 'border-line bg-white hover:border-teal-300 hover:bg-teal-50/40'
                  : 'cursor-not-allowed border-line bg-[#F4F6F7] opacity-70',
              )}
            >
              <Avatar name={d.fullName} tone={schedule ? 'teal' : 'gray'} />
              <span className="min-w-0 flex-1">
                <span
                  className={cx(
                    'block truncate text-[14.5px] font-bold',
                    schedule ? 'text-ink-900' : 'text-ink-600',
                  )}
                >
                  {d.fullName}
                </span>
                <span className="mt-0.5 block truncate text-[12.5px] text-ink-600">
                  {d.specialities.map(tv).join(' · ')}
                  {d.room ? ` · ${d.room}` : ''}
                </span>
                <span className="mt-1 flex items-center gap-1.5 text-[12px]">
                  <Dot tone={schedule ? 'teal' : 'gray'} />
                  <span className={schedule ? 'text-teal-700' : 'text-ink-500'}>
                    {schedule ? t('walkin.available') : t('walkin.noSchedule')}
                  </span>
                  <span className="text-ink-500">
                    {'·'} {t('walkin.waitingCount', { count: waiting })} {'·'}{' '}
                    {t('walkin.waitEstimate', { minutes: wait })}
                  </span>
                </span>
              </span>
              <Chevron size={16} className="shrink-0 text-ink-500" />
            </button>
          )
        })}
      </div>
    </div>
  )
}

/* ----------------------------------------------------- Step 2: the patient */

function SelectedDoctorCard({ doctor, onChange }) {
  const { t } = useLang()
  return (
    <div className="flex items-center gap-3 rounded-xl border border-line bg-[#F7F9FA] px-4 py-3.5">
      <Avatar name={doctor.fullName} size={40} />
      <div className="min-w-0 flex-1">
        <p className="text-[10.5px] font-semibold uppercase tracking-[0.1em] text-ink-500">
          {t('walkin.selectedDoctor')}
        </p>
        <p className="mt-0.5 truncate text-[14.5px] font-bold text-ink-900">{doctor.fullName}</p>
      </div>
      <button
        type="button"
        onClick={onChange}
        className="shrink-0 text-[13.5px] font-semibold text-teal-700 hover:underline"
      >
        {t('common.change')}
      </button>
    </div>
  )
}

function PatientStep({ doctor, patients, onChangeDoctor, onPick }) {
  const { t, isRtl } = useLang()
  const Chevron = isRtl ? ChevronLeft : ChevronRight
  const [query, setQuery] = useState('')
  const [registering, setRegistering] = useState(false)
  const inputRef = useRef(null)

  useEffect(() => {
    inputRef.current?.focus()
  }, [])

  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return []
    return patients.filter(
      (p) => p.fullName.toLowerCase().includes(q) || p.identificationId.includes(q),
    )
  }, [patients, query])

  return (
    <div data-tour="walkin-step-patient">
      <SelectedDoctorCard doctor={doctor} onChange={onChangeDoctor} />

      <p className="mb-3 mt-5 text-[13.5px] text-ink-600">{t('walkin.findPatient')}</p>

      <div className="relative">
        <Search size={16} className="absolute start-3.5 top-1/2 -translate-y-1/2 text-ink-500" />
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value)
            setRegistering(false)
          }}
          placeholder={t('walkin.searchPlaceholder')}
          data-testid="walkin-patient-search"
          className="w-full rounded-xl border border-line bg-white py-3 pe-4 ps-10 text-[13.5px] placeholder:text-ink-500 focus:border-teal-400 focus:outline-none focus:ring-2 focus:ring-teal-100"
        />
      </div>

      {registering ? (
        /* The reference set has no capture of the new-patient registration
           screen, so the prototype explains the hand-off instead of inventing
           a form that may not match eMED. */
        <div className="mt-4 rounded-xl border border-line bg-[#F7F9FA] px-5 py-5">
          <div className="flex items-start gap-3">
            <Info size={16} className="mt-0.5 shrink-0 text-teal-600" />
            <div>
              <p className="text-[14px] font-bold text-ink-900">{t('walkin.registrationTitle')}</p>
              <p className="mt-1.5 text-[12.5px] leading-relaxed text-ink-600">
                {t('walkin.registrationBody')}
              </p>
              <button
                type="button"
                onClick={() => setRegistering(false)}
                className="mt-3 text-[13px] font-semibold text-teal-700 hover:underline"
              >
                {t('walkin.backToSearch')}
              </button>
            </div>
          </div>
        </div>
      ) : query.trim() === '' ? (
        <div className="mt-4 flex flex-col items-center justify-center rounded-xl border border-line bg-[#F7F9FA] px-6 py-12 text-center">
          <Search size={26} className="text-[#B6C2C6]" strokeWidth={1.8} />
          <p className="mt-4 text-[14.5px] font-bold text-ink-900">{t('walkin.startTyping')}</p>
          <p className="mt-1.5 text-[12.5px] text-ink-500">{t('walkin.startTypingHint')}</p>
        </div>
      ) : results.length === 0 ? (
        <div className="mt-4 flex flex-col items-center justify-center rounded-xl border border-line bg-[#F7F9FA] px-6 py-12 text-center">
          <p className="text-[14.5px] font-bold text-ink-900">{t('walkin.noMatch', { query })}</p>
          <p className="mt-1.5 text-[12.5px] text-ink-500">{t('walkin.noMatchHint')}</p>
        </div>
      ) : (
        <div className="mt-4 space-y-2">
          {results.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => onPick(p)}
              data-testid={`walkin-patient-${p.id}`}
              className="flex w-full items-center gap-3 rounded-xl border border-line bg-white px-4 py-3 text-start hover:border-teal-300 hover:bg-teal-50/40"
            >
              <Avatar name={p.fullName} tone="gray" size={34} />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[14px] font-bold text-ink-900">{p.fullName}</span>
                <span className="mt-0.5 block truncate text-[12.5px] text-ink-600">
                  {t('walkin.age', { age: p.age })} {'·'} {t('walkin.idLabel', { id: p.identificationId })}
                  {p.insurer ? ` · ${p.insurer}` : ` · ${t('walkin.selfPay')}`}
                </span>
              </span>
              <Chevron size={16} className="shrink-0 text-ink-500" />
            </button>
          ))}
        </div>
      )}

      {registering ? null : (
        <>
          <div className="my-6 flex items-center gap-3">
            <span className="h-px flex-1 bg-[#E2E8EA]" />
            <span className="text-[11.5px] font-semibold uppercase tracking-[0.1em] text-ink-500">
              {t('common.or')}
            </span>
            <span className="h-px flex-1 bg-[#E2E8EA]" />
          </div>

          <button
            type="button"
            onClick={() => setRegistering(true)}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-line bg-white py-3.5 text-[13.5px] font-semibold text-ink-800 hover:bg-gray-50"
          >
            <Plus size={16} />
            {t('walkin.createNewPatient')}
          </button>
        </>
      )}
    </div>
  )
}

/* ------------------------------------------------------- Step 3: the visit */

function DetailRow({ label, value, action }) {
  const { t } = useLang()
  return (
    <div className="flex items-center justify-between px-4 py-2.5">
      <span className="text-[13px] text-ink-600">{label}</span>
      <span className="flex items-center gap-3">
        <span className="text-[13px] font-semibold text-ink-900">{value}</span>
        {action ? (
          <button type="button" onClick={action} className="text-[13px] font-semibold text-teal-700 hover:underline">
            {t('common.edit')}
          </button>
        ) : null}
      </span>
    </div>
  )
}

function VisitStep({ patient, visitType, reason, onVisitType, onReason, showErrors, onEditContact }) {
  const { t, tv } = useLang()
  const invalidType = showErrors && !visitType
  return (
    <div data-tour="walkin-step-visit">
      <div className="flex items-center gap-2.5 rounded-xl border border-[#BFE6DC] bg-[#EAF7F2] px-4 py-3.5">
        <Check size={16} className="text-teal-600" strokeWidth={3} />
        <p className="text-[13.5px] font-semibold text-teal-800">{t('walkin.imported')}</p>
      </div>

      <div className="mt-5 overflow-hidden rounded-xl border border-line bg-white">
        <div className="flex items-center gap-3 px-4 py-4">
          <Avatar name={patient.fullName} tone="gray" size={40} />
          <div className="min-w-0 flex-1">
            <p className="flex items-center gap-2 truncate text-[15px] font-bold text-ink-900">
              {patient.fullName}
              {patient.demo ? (
                <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-amber-700">
                  {t('dash.demo')}
                </span>
              ) : null}
            </p>
            <p className="mt-0.5 text-[12.5px] text-ink-600">
              {t('walkin.age', { age: patient.age })} {'·'}{' '}
              {t('walkin.idLabel', { id: patient.identificationId })}
            </p>
          </div>
          <span className="flex shrink-0 items-center gap-1.5 rounded-full bg-teal-50 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-teal-700">
            <Dot tone="teal" />
            {tv(patient.status)}
          </span>
        </div>

        <div className="divide-y divide-line border-t border-line">
          <DetailRow label={t('walkin.insurer')} value={patient.insurer || t('walkin.selfPay')} />
          <DetailRow label={t('walkin.memberId')} value={patient.memberId || '–'} />
          <DetailRow
            label={t('walkin.expectedCoPay')}
            value={`${patient.coPay} ${t('dash.currency')}`}
          />
        </div>
        <div className="divide-y divide-line border-t border-line">
          <DetailRow label={t('walkin.phone')} value={patient.phone || '–'} action={onEditContact} />
          <DetailRow
            label={t('walkin.address')}
            value={patient.address || '–'}
            action={onEditContact}
          />
        </div>
      </div>

      <div className="mt-6">
        <label htmlFor="walkin-visit-type" className="emed-label emed-req">
          {t('walkin.visitType')}
        </label>
        <div className="relative">
          <select
            id="walkin-visit-type"
            value={visitType}
            onChange={(e) => onVisitType(e.target.value)}
            data-testid="walkin-visit-type"
            className={cx(
              'emed-field appearance-none pe-9',
              !visitType && 'text-ink-500',
              invalidType && 'border-red-400 ring-2 ring-red-100',
            )}
          >
            <option value="">{t('walkin.selectVisitType')}</option>
            {VISIT_TYPES.map((type) => (
              <option key={type} value={type} className="text-ink-800">
                {tv(type)}
              </option>
            ))}
          </select>
          <ChevronDown
            size={16}
            className="pointer-events-none absolute end-3 top-1/2 -translate-y-1/2 text-ink-500"
          />
        </div>
        {invalidType ? (
          <p className="mt-1.5 text-[12.5px] text-red-600">{t('walkin.visitTypeRequired')}</p>
        ) : null}
      </div>

      <div className="mt-5">
        <label htmlFor="walkin-reason" className="emed-label">
          {t('walkin.reason')}
        </label>
        <textarea
          id="walkin-reason"
          rows={4}
          value={reason}
          onChange={(e) => onReason(e.target.value)}
          data-testid="walkin-reason"
          className="emed-field resize-y"
        />
      </div>
    </div>
  )
}

/* --------------------------------------------------------------- The drawer */

export default function WalkInDrawer() {
  const {
    doctors,
    patients,
    walkIn,
    queueFor,
    getDoctor,
    closeWalkIn,
    patchWalkIn,
    addToQueue,
    notify,
  } = useApp()

  const { t, isRtl } = useLang()
  const [visitType, setVisitType] = useState('')
  const [reason, setReason] = useState('')
  const [showErrors, setShowErrors] = useState(false)
  // "Back" points against the flow, so it mirrors with direction.
  const BackIcon = isRtl ? ChevronRight : ChevronLeft

  const { open, step, doctorId, patient } = walkIn
  const doctor = doctorId ? getDoctor(doctorId) : null

  // Every fresh open starts from a clean form.
  useEffect(() => {
    if (!open) {
      setVisitType('')
      setReason('')
      setShowErrors(false)
    }
  }, [open])

  // The drawer is a modal surface, so the page behind it must not scroll.
  useEffect(() => {
    if (!open) return undefined
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = previous
    }
  }, [open])

  // Escape closes the drawer, matching every other overlay in the prototype.
  useEffect(() => {
    if (!open) return undefined
    const onKey = (e) => {
      if (e.key === 'Escape') {
        e.stopPropagation()
        closeWalkIn()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, closeWalkIn])

  const selectable = useMemo(
    () =>
      doctors
        .filter((d) => d.status === 'Active')
        .sort((a, b) => (a.dutyOrder ?? 99) - (b.dutyOrder ?? 99)),
    [doctors],
  )

  if (!open) return null

  const submit = () => {
    if (!visitType || !doctor || !patient) {
      setShowErrors(true)
      return
    }
    addToQueue({
      doctorId: doctor.id,
      patientId: patient.id,
      patientName: patient.fullName,
      insurer: patient.insurer,
      insured: Boolean(patient.insurer),
      patientStatus: patient.status,
      visitType,
      reason: reason.trim(),
      demo: Boolean(patient.demo),
    })
    notify(t('toast.queued', { patient: patient.fullName, doctor: doctor.fullName }))
    closeWalkIn()
  }

  return (
    <>
      <div
        className="fixed inset-0 z-[64] bg-[#0B2620]/45"
        onClick={closeWalkIn}
        aria-hidden="true"
      />

      <aside
        role="dialog"
        aria-modal="true"
        aria-label={t('walkin.ariaLabel')}
        data-tour="walkin-drawer"
        className="fixed inset-y-0 end-0 z-[66] flex w-[562px] max-w-[92vw] flex-col border-s border-line bg-white shadow-modal"
      >
        {/* Header */}
        <div className="shrink-0 px-7 pb-5 pt-6">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.1em] text-ink-500">
              <UserRoundPlus size={13} />
              {t('walkin.eyebrow')}
            </div>
            <button
              type="button"
              onClick={closeWalkIn}
              aria-label={t('common.close')}
              data-testid="walkin-close"
              className="-me-2 -mt-1 rounded p-1 text-ink-500 hover:bg-gray-100 hover:text-ink-800"
            >
              <X size={18} />
            </button>
          </div>

          <h2 className="mt-1.5 text-[22px] font-bold tracking-tight text-ink-900">
            {t('walkin.title')}
          </h2>
          <p className="mt-1 text-[13px] text-ink-600">{t('walkin.subtitle')}</p>

          <div className="mt-5" data-tour="walkin-stepper">
            <Stepper current={step} />
          </div>
        </div>

        {/* Body */}
        <div className="min-h-0 flex-1 overflow-y-auto px-7 pb-8">
          {step === 1 ? (
            <DoctorStep
              doctors={selectable}
              queueFor={queueFor}
              onPick={(id) => patchWalkIn({ doctorId: id, step: 2 })}
            />
          ) : null}

          {step === 2 && doctor ? (
            <PatientStep
              doctor={doctor}
              patients={patients}
              onChangeDoctor={() => patchWalkIn({ step: 1 })}
              onPick={(p) => patchWalkIn({ patient: p, step: 3 })}
            />
          ) : null}

          {step === 3 && patient ? (
            <VisitStep
              patient={patient}
              visitType={visitType}
              reason={reason}
              onVisitType={(v) => setVisitType(v)}
              onReason={setReason}
              showErrors={showErrors}
              onEditContact={() =>
                notify(t('toast.contactNotInReference'))
              }
            />
          ) : null}
        </div>

        {/* Footer -- the reference only shows it on the Visit step */}
        {step === 3 ? (
          <div
            className="flex shrink-0 items-center justify-end gap-3 border-t border-line px-7 py-4"
            data-tour="walkin-submit"
          >
            <button
              type="button"
              onClick={() => patchWalkIn({ step: 2 })}
              className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2.5 text-[13.5px] font-semibold text-ink-700 hover:bg-gray-50"
            >
              <BackIcon size={16} />
              {t('common.back')}
            </button>
            <button
              type="button"
              onClick={closeWalkIn}
              className="rounded-lg border border-line bg-white px-5 py-2.5 text-[13.5px] font-semibold text-ink-800 hover:bg-gray-50"
            >
              {t('common.cancel')}
            </button>
            <button
              type="button"
              onClick={submit}
              data-testid="walkin-add-to-queue"
              className={cx(
                'inline-flex items-center gap-2 rounded-lg px-5 py-2.5 text-[13.5px] font-semibold text-white transition-colors',
                visitType ? 'bg-teal-600 hover:bg-teal-700' : 'bg-teal-600/50',
              )}
            >
              <Check size={16} strokeWidth={2.5} />
              {t('walkin.addToQueue')}
            </button>
          </div>
        ) : null}
      </aside>
    </>
  )
}
