import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { CircleHelp, Clock, Info, Lock, MessageSquareDashed, Pencil, Plus, Trash2, UserRound, UserRoundPlus } from 'lucide-react'
import ActionBar from '../components/layout/ActionBar'
import {
  Button,
  Card,
  Checkbox,
  Field,
  PasswordChecklist,
  PasswordInput,
  RadioGroup,
  Select,
  StatusPillIcon,
  TextInput,
  Modal,
  cx,
  passwordIsValid,
} from '../components/ui/Primitives'
import { RECEIVE_PATIENTS_BY, WEEK_DAYS } from '../data/mockData'
import { useApp } from '../store/AppStore'
import { useLang } from '../i18n/LanguageProvider'

/* ------------------------------------------------------------ Basic info */

function InfoRow({ label, value }) {
  return (
    <div>
      <p className="text-[13.5px] font-semibold text-label">{label}</p>
      <p className="mt-1.5 text-[13.5px] text-ink-800">{value || '-'}</p>
    </div>
  )
}

function BasicInformation({ doctor }) {
  const { t, tv } = useLang()
  return (
    <>
      <div className="mb-4 flex justify-end">
        <button
          type="button"
          aria-label={t('doctorDetails.editBasic')}
          className="rounded-lg border border-line p-2 text-ink-700 hover:bg-gray-50"
        >
          <Pencil size={15} />
        </button>
      </div>

      <Card className="px-7 py-6" data-tour="doctor-basic-info">
        <h2 className="mb-6 text-[19px] font-bold text-ink-900">
          {t('doctorDetails.basicInformation')}
        </h2>
        <div className="grid grid-cols-2 gap-x-10 gap-y-6">
          <InfoRow label={t('doctorDetails.fullName')} value={doctor.detailsName || doctor.fullName} />
          {/* The Username row only exists once a login account has been created. */}
          {doctor.account ? (
            <InfoRow label={t('doctorDetails.username')} value={doctor.account.username} />
          ) : (
            <div />
          )}
          <InfoRow label={t('doctorDetails.gender')} value={tv(doctor.gender)} />
          <InfoRow label={t('doctorDetails.idType')} value={tv(doctor.idType)} />
          <InfoRow label={t('doctorDetails.idNumber')} value={doctor.identificationId} />
          <InfoRow
            label={t('doctorDetails.phoneNumber')}
            value={`(${doctor.countryCode}) ${doctor.mobile}`}
          />
          <InfoRow label={t('doctorDetails.email')} value={doctor.email} />
          <InfoRow label={t('doctorDetails.summaryEn')} value={doctor.summaryEn} />
          <InfoRow label={t('doctorDetails.summaryAr')} value={doctor.summaryAr} />
          <div>
            <p className="text-[13.5px] font-semibold text-label">{t('doctorDetails.status')}</p>
            <p className="mt-1.5 flex items-center gap-2 text-[13.5px] text-[#0E9F6E]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#0E9F6E]" />
              {tv(doctor.status)}
            </p>
          </div>
        </div>
      </Card>

      {/* Second card, partially below the fold in the reference capture. */}
      <Card className="mt-6 px-7 py-6">
        <h2 className="mb-6 text-[19px] font-bold text-ink-900">
          {t('doctorDetails.consultationAndFees')}
        </h2>
        <div className="grid grid-cols-2 gap-x-10 gap-y-6">
          <InfoRow
            label={t('doctorDetails.specialities')}
            value={doctor.specialities.map(tv).join('، ')}
          />
          <InfoRow label={t('doctorDetails.supportsOnsite')} value={tv(doctor.supportsOnsite)} />
          <InfoRow label={t('doctorDetails.supportsOnline')} value={tv(doctor.supportsOnline)} />
          <InfoRow label={t('doctorDetails.followUpFee')} value={doctor.followUpFee} />
        </div>
      </Card>
    </>
  )
}

/* ---------------------------------------------------------- Working hours */

function WorkingHoursView({ doctor, onEdit, onAddPause }) {
  const { t, tv } = useLang()
  const hours = doctor.workingHours.length
    ? doctor.workingHours
    : WEEK_DAYS.map((day) => ({ day, enabled: false, start: '-', end: '-' }))

  return (
    <>
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-[21px] font-bold text-ink-900">{t('doctorDetails.workingHours')}</h2>
        <button
          type="button"
          aria-label={t('doctorDetails.editHours')}
          data-tour="working-hours-edit"
          onClick={onEdit}
          className="rounded-lg border border-line p-2 text-ink-700 hover:bg-gray-50"
        >
          <Pencil size={15} />
        </button>
      </div>

      <div className="overflow-hidden" data-tour="working-hours-table">
        <table className="w-full border-collapse text-start">
          <thead>
            <tr className="bg-teal-700 text-white">
              <th className="w-[140px] rounded-ss-lg whitespace-nowrap px-6 py-[14px] text-[13.5px] font-semibold">
                {t('doctorDetails.colSelect')}
              </th>
              <th className="whitespace-nowrap px-6 py-[14px] text-[13.5px] font-semibold">
                {t('doctorDetails.colDay')}
              </th>
              <th className="whitespace-nowrap px-6 py-[14px] text-[13.5px] font-semibold">
                {t('doctorDetails.colStart')}
              </th>
              <th className="rounded-se-lg whitespace-nowrap px-6 py-[14px] text-[13.5px] font-semibold">
                {t('doctorDetails.colEnd')}
              </th>
            </tr>
          </thead>
          <tbody>
            {hours.map((h) => (
              <tr key={h.day} className="border-b border-teal-100 last:border-0">
                <td className="px-6 py-4">
                  <span
                    className={cx(
                      'flex h-[18px] w-[18px] items-center justify-center rounded-full',
                      h.enabled ? 'bg-teal-600 text-white' : 'border border-gray-300 bg-white',
                    )}
                  >
                    {h.enabled ? (
                      <svg width="10" height="10" viewBox="0 0 12 12" fill="none">
                        <path
                          d="M2.5 6.2l2.4 2.4 4.6-5"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    ) : null}
                  </span>
                </td>
                <td className="px-6 py-4 text-[13.5px] text-ink-800">{tv(h.day)}</td>
                {/* Clock times stay left-to-right; only their labels translate. */}
                <td className="px-6 py-4 text-[13.5px] text-ink-800">
                  <span className="emed-ltr">{h.start}</span>
                </td>
                <td className="px-6 py-4 text-[13.5px] text-ink-800">
                  <span className="emed-ltr">{h.end}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pause schedules */}
      <div className="mt-10 flex items-center justify-between">
        <h2 className="text-[21px] font-bold text-ink-900">{t('doctorDetails.pauseList')}</h2>
        <Button icon={Plus} data-tour="add-pause-btn" onClick={onAddPause}>
          {t('doctorDetails.addPause')}
        </Button>
      </div>

      {doctor.pauseSchedules.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-14">
          <MessageSquareDashed size={54} className="text-[#D6DDE0]" strokeWidth={1.2} />
          <p className="mt-4 text-[13.5px] text-ink-600">{t('doctorDetails.noPause')}</p>
        </div>
      ) : (
        <table className="mt-5 w-full border-collapse text-start">
          <thead>
            <tr className="bg-teal-700 text-white">
              <th className="rounded-ss-lg px-6 py-3.5 text-[13.5px] font-semibold">
                {t('doctorDetails.colFrom')}
              </th>
              <th className="px-6 py-3.5 text-[13.5px] font-semibold">{t('doctorDetails.colTo')}</th>
              <th className="rounded-se-lg px-6 py-3.5 text-[13.5px] font-semibold">
                {t('doctorDetails.colReason')}
              </th>
            </tr>
          </thead>
          <tbody>
            {doctor.pauseSchedules.map((p) => (
              <tr key={p.id} className="border-b border-line last:border-0">
                <td className="px-6 py-4 text-[13.5px] text-ink-800">{p.from}</td>
                <td className="px-6 py-4 text-[13.5px] text-ink-800">{p.to}</td>
                <td className="px-6 py-4 text-[13.5px] text-ink-800">
                  {p.reason || t('common.none')}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </>
  )
}

function WorkingHoursEditor({ doctor, onClose, onSave, tourOverlap }) {
  const { t, tv } = useLang()
  const [rows, setRows] = useState(
    doctor.workingHours.length
      ? doctor.workingHours
      : WEEK_DAYS.map((day) => ({ day, enabled: false, start: '08:00 AM', end: '05:00 PM' })),
  )
  const [rules, setRules] = useState(doctor.bookingRules)
  const [advanceBookingHelpOpen, setAdvanceBookingHelpOpen] = useState(false)
  // Tour-only previews let the guide demonstrate both capacity choices without
  // writing either choice into the doctor's real booking rules.
  const displayedRules = tourOverlap
    ? { ...rules, allowOverlap: tourOverlap, maxPatientsPerSlot: tourOverlap === 'No' ? 1 : rules.maxPatientsPerSlot }
    : rules

  const allOn = rows.every((r) => r.enabled)
  const patch = (i, p) => setRows((rs) => rs.map((r, idx) => (idx === i ? { ...r, ...p } : r)))

  return (
    <>
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-[21px] font-bold text-ink-900">{t('doctorDetails.workingHours')}</h2>
        <button
          type="button"
          aria-label={t('doctorDetails.closeEditor')}
          onClick={onClose}
          className="rounded-lg border border-line p-2 text-ink-700 hover:bg-gray-50"
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
        </button>
      </div>

      <table className="w-full border-collapse text-start" data-tour="working-hours-editor">
        <thead>
          <tr className="bg-teal-700 text-white">
            <th className="w-[130px] rounded-ss-lg px-6 py-[14px]">
              <Checkbox
                checked={allOn}
                onChange={(v) => setRows((rs) => rs.map((r) => ({ ...r, enabled: v })))}
              />
            </th>
            <th className="whitespace-nowrap px-6 py-[14px] text-[13.5px] font-semibold">
              {t('doctorDetails.colDay')}
            </th>
            <th className="whitespace-nowrap px-6 py-[14px] text-[13.5px] font-semibold">
              {t('doctorDetails.colStart')}
            </th>
            <th className="whitespace-nowrap px-6 py-[14px] text-[13.5px] font-semibold">
              {t('doctorDetails.colEnd')}
            </th>
            <th className="rounded-se-lg whitespace-nowrap px-6 py-[14px] text-[13.5px] font-semibold">
              {t('doctorDetails.colActions')}
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={r.day} className="border-b border-teal-100 last:border-0">
              <td className="px-6 py-4">
                <Checkbox checked={r.enabled} onChange={(v) => patch(i, { enabled: v })} />
              </td>
              <td className="px-6 py-4 text-[13.5px] text-ink-800">{tv(r.day)}</td>
              <td className="px-6 py-4">
                <div className="relative w-[350px] max-w-full">
                  <input
                    value={r.start}
                    onChange={(e) => patch(i, { start: e.target.value })}
                    className="emed-field pe-9"
                    dir="ltr"
                  />
                  <Clock
                    size={15}
                    className="pointer-events-none absolute end-3 top-1/2 -translate-y-1/2 text-ink-500"
                  />
                </div>
              </td>
              <td className="px-6 py-4">
                <div className="relative w-[350px] max-w-full">
                  <input
                    value={r.end}
                    onChange={(e) => patch(i, { end: e.target.value })}
                    className="emed-field pe-9"
                    dir="ltr"
                  />
                  <Clock
                    size={15}
                    className="pointer-events-none absolute end-3 top-1/2 -translate-y-1/2 text-ink-500"
                  />
                </div>
              </td>
              <td className="px-6 py-4">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    aria-label={t('doctorDetails.clearDay', { day: tv(r.day) })}
                    onClick={() => patch(i, { enabled: false })}
                    className="rounded-lg border border-line p-2 text-ink-700 hover:bg-gray-50"
                  >
                    <Trash2 size={14} />
                  </button>
                  <button
                    type="button"
                    aria-label={t('doctorDetails.addInterval', { day: tv(r.day) })}
                    className="rounded-lg bg-teal-600 p-2 text-white hover:bg-teal-700"
                  >
                    <Plus size={14} />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Booking rules */}
      <div className="mt-7 grid grid-cols-2 gap-x-10 gap-y-6" data-tour="booking-rules">
        <Field label={t('doctorDetails.visitPeriod')}>
          <TextInput
            value={rules.visitPeriod}
            onChange={(e) => setRules({ ...rules, visitPeriod: e.target.value })}
          />
        </Field>
        <Field label={t('doctorDetails.receivePatientsBy')}>
          <Select
            placeholder={t('common.select')}
            options={RECEIVE_PATIENTS_BY}
            value={rules.receivePatientsBy}
            onChange={(e) => setRules({ ...rules, receivePatientsBy: e.target.value })}
          />
        </Field>
        <div data-tour="advance-booking-limit">
          <div className="mb-2 flex items-center gap-2">
            <label className="emed-label mb-0">{t('doctorDetails.advanceBookingLimit')}</label>
            <button
              type="button"
              onClick={() => setAdvanceBookingHelpOpen(true)}
              aria-label={t('doctorDetails.advanceBookingHelp.open')}
              className="inline-flex h-5 w-5 items-center justify-center rounded-full text-teal-600 hover:bg-teal-50"
            >
              <CircleHelp size={17} />
            </button>
          </div>
          <TextInput
            value={rules.advanceBookingLimit}
            onChange={(e) => setRules({ ...rules, advanceBookingLimit: e.target.value })}
          />
        </div>
        <Field label={t('doctorDetails.requireApproval')}>
          <RadioGroup
            name="requireApproval"
            value={rules.requireApproval}
            onChange={(v) => setRules({ ...rules, requireApproval: v })}
          />
        </Field>
        <div data-tour="overlap-control">
          <Field label={t('doctorDetails.allowOverlap')}>
            <RadioGroup
              name="allowOverlap"
              value={displayedRules.allowOverlap}
              onChange={(v) => setRules({ ...rules, allowOverlap: v })}
            />
          </Field>
        </div>
        <div data-tour="booking-capacity">
          <Field label={t('doctorDetails.maxPatientsPerSlot')}>
            <TextInput
              value={displayedRules.maxPatientsPerSlot}
              onChange={(e) => setRules({ ...rules, maxPatientsPerSlot: e.target.value })}
              disabled={displayedRules.allowOverlap === 'No'}
            />
          </Field>
        </div>
      </div>

      <div className="mt-7 flex justify-end gap-3">
        <Button variant="outline" onClick={onClose}>
          {t('common.cancel')}
        </Button>
        <Button data-tour="working-hours-save" onClick={() => onSave(rows, rules)}>
          {t('common.save')}
        </Button>
      </div>

      <Modal
        open={advanceBookingHelpOpen}
        onClose={() => setAdvanceBookingHelpOpen(false)}
        title={t('doctorDetails.advanceBookingHelp.title')}
        width="max-w-[450px]"
        footer={
          <>
            <Button variant="outline" onClick={() => setAdvanceBookingHelpOpen(false)}>
              {t('doctorDetails.advanceBookingHelp.close')}
            </Button>
            <Button onClick={() => setAdvanceBookingHelpOpen(false)}>{t('doctorDetails.advanceBookingHelp.gotIt')}</Button>
          </>
        }
      >
        <div className="space-y-5 text-[14px] leading-relaxed text-ink-700">
          <p>{t('doctorDetails.advanceBookingHelp.body')}</p>
          <div className="space-y-2 rounded-xl bg-teal-50 px-4 py-3.5">
            <p className="flex items-center justify-between gap-3">
              <span>{t('doctorDetails.advanceBookingHelp.exampleOne')}</span>
              <span className="emed-ltr rounded-md bg-teal-100 px-2.5 py-1 font-semibold text-teal-800">1</span>
            </p>
            <p className="flex items-center justify-between gap-3">
              <span>{t('doctorDetails.advanceBookingHelp.exampleSeven')}</span>
              <span className="emed-ltr rounded-md bg-teal-100 px-2.5 py-1 font-semibold text-teal-800">7</span>
            </p>
          </div>
          <div className="flex gap-2 border-t border-line pt-4 text-ink-600">
            <Info size={16} className="mt-1 shrink-0 text-teal-600" />
            <p>{t('doctorDetails.advanceBookingHelp.note')}</p>
          </div>
        </div>
      </Modal>
    </>
  )
}

/* ------------------------------------------------------------------ Modals */

function AddUserForDoctorModal({ doctor, open, onClose, onSubmit }) {
  const { t } = useLang()
  const suggested = useMemo(
    () => doctor.fullName.trim().toLowerCase().replace(/\s+/g, '_'),
    [doctor.fullName],
  )
  const [username, setUsername] = useState(suggested)
  const [email, setEmail] = useState(doctor.email)
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [errors, setErrors] = useState({})

  useEffect(() => {
    if (open) {
      setUsername(suggested)
      setEmail(doctor.email)
      setPassword('')
      setConfirm('')
      setErrors({})
    }
  }, [open, suggested, doctor.email])

  const submit = () => {
    const e = {}
    if (!username.trim()) e.username = t('error.usernameRequired')
    if (!email.trim()) e.email = t('error.emailRequired')
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) e.email = t('error.emailInvalid')
    if (!passwordIsValid(password)) e.password = t('error.passwordWeak')
    if (confirm !== password) e.confirm = t('error.passwordMismatch')
    setErrors(e)
    if (Object.keys(e).length) return
    onSubmit({ username, email })
  }

  const Err = ({ name }) =>
    errors[name] ? <p className="mt-1.5 text-[12.5px] text-red-600">{errors[name]}</p> : null

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={t('doctorDetails.addUserForDoctor')}
      id="add-user-for-doctor-modal"
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            {t('common.cancel')}
          </Button>
          <Button onClick={submit} data-tour="doctor-account-submit">
            {t('common.submit')}
          </Button>
        </>
      }
    >
      <div className="space-y-5" data-tour="doctor-account-fields">
        <Field label={t('doctorDetails.username')} required>
          <TextInput value={username} onChange={(e) => setUsername(e.target.value)} />
          <Err name="username" />
        </Field>
        <Field label={t('doctorDetails.email')} required>
          <TextInput value={email} onChange={(e) => setEmail(e.target.value)} />
          <Err name="email" />
        </Field>
        <Field label={t('doctorDetails.password')} required>
          <PasswordInput value={password} onChange={(e) => setPassword(e.target.value)} />
          <PasswordChecklist value={password} />
          <Err name="password" />
        </Field>
        <Field label={t('doctorDetails.confirmPassword')} required>
          <PasswordInput value={confirm} onChange={(e) => setConfirm(e.target.value)} />
          <Err name="confirm" />
        </Field>
      </div>
    </Modal>
  )
}

function ChangePasswordModal({ open, onClose, onSubmit }) {
  const { t } = useLang()
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [errors, setErrors] = useState({})

  useEffect(() => {
    if (open) {
      setPassword('')
      setConfirm('')
      setErrors({})
    }
  }, [open])

  const submit = () => {
    const e = {}
    if (!passwordIsValid(password)) e.password = t('error.passwordWeak')
    if (confirm !== password) e.confirm = t('error.passwordMismatch')
    setErrors(e)
    if (Object.keys(e).length) return
    onSubmit()
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={t('doctorDetails.changePassword')}
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            {t('common.cancel')}
          </Button>
          <Button onClick={submit}>{t('common.submit')}</Button>
        </>
      }
    >
      <div className="space-y-5">
        <Field label={t('doctorDetails.password')} required>
          <PasswordInput value={password} onChange={(e) => setPassword(e.target.value)} />
          <PasswordChecklist value={password} />
          {errors.password ? (
            <p className="mt-1.5 text-[12.5px] text-red-600">{errors.password}</p>
          ) : null}
        </Field>
        <Field label={t('doctorDetails.confirmPassword')} required>
          <PasswordInput value={confirm} onChange={(e) => setConfirm(e.target.value)} />
          {errors.confirm ? <p className="mt-1.5 text-[12.5px] text-red-600">{errors.confirm}</p> : null}
        </Field>
      </div>
    </Modal>
  )
}

function AddPauseScheduleModal({ open, onClose, onSubmit }) {
  const { t } = useLang()
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [reason, setReason] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    if (open) {
      setFrom('')
      setTo('')
      setReason('')
      setError('')
    }
  }, [open])

  const submit = () => {
    if (!from || !to) {
      setError(t('error.pauseDatesRequired'))
      return
    }
    if (to < from) {
      setError(t('error.pauseDateOrder'))
      return
    }
    onSubmit({ from, to, reason })
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={t('doctorDetails.addPause')}
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            {t('common.cancel')}
          </Button>
          <Button onClick={submit}>{t('common.submit')}</Button>
        </>
      }
    >
      <div className="space-y-5">
        <Field label={t('doctorDetails.colFrom')} required>
          <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className="emed-field" />
        </Field>
        <Field label={t('doctorDetails.colTo')} required>
          <input type="date" value={to} onChange={(e) => setTo(e.target.value)} className="emed-field" />
        </Field>
        <Field label={t('doctorDetails.colReason')}>
          <TextInput
            placeholder={t('doctorDetails.enterReason')}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
          />
        </Field>
        {error ? <p className="text-[12.5px] text-red-600">{error}</p> : null}
      </div>
    </Modal>
  )
}

/* -------------------------------------------------------------- The page */

export default function DoctorDetails() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const { admin, getDoctor, updateDoctor, createDoctorAccount, addPauseSchedule, toggleDoctorStatus, notify } =
    useApp()
  const { t, tv } = useLang()

  const doctor = getDoctor(id)
  const tab = params.get('tab') === 'working-hours' ? 'working-hours' : 'basic-information'
  const editing = params.get('edit') === '1'
  const tourOverlap = params.get('tourOverlap') === 'Yes' || params.get('tourOverlap') === 'No'
    ? params.get('tourOverlap')
    : null
  const pauseOpen = params.get('pause') === '1'
  // Guard the two account modals against each other so a stale URL can never
  // open "Add User For Doctor" for a doctor who already signs in (which would
  // create a second account), or "Change Password" for one with no account.
  const addUserOpen = params.get('addUser') === '1' && !doctor?.account
  const changePwOpen = params.get('changePassword') === '1' && !!doctor?.account

  const setParam = (patch) => {
    const next = new URLSearchParams(params)
    Object.entries(patch).forEach(([k, v]) => {
      if (v === null) next.delete(k)
      else next.set(k, v)
    })
    setParams(next, { replace: true })
  }

  if (!doctor) {
    return (
      <>
        <ActionBar
          crumbs={[
            { label: t('nav.doctors'), to: '/doctors' },
            { label: t('doctorDetails.crumb') },
          ]}
        />
        <div className="px-8 pb-10">
          <Card className="px-8 py-10 text-center text-[13.5px] text-ink-600">
            {t('doctorDetails.notFound')}{' '}
            <button onClick={() => navigate('/doctors')} className="font-semibold text-teal-700">
              {t('doctorDetails.backToDoctors')}
            </button>
          </Card>
        </div>
      </>
    )
  }

  return (
    <>
      <ActionBar
        crumbs={[{ label: t('nav.doctors'), to: '/doctors' }, { label: t('doctorDetails.crumb') }]}
      />

      <div className="px-8 pb-12">
        <Card className="px-8 py-7">
          <div className="mb-7 flex items-start justify-between">
            <h1 className="text-[27px] font-bold tracking-tight text-ink-900">{admin.facility}</h1>
            <div className="flex items-center gap-3">
              {/* Conditional: an account exists -> Change Password, otherwise -> Add User For Doctor */}
              {doctor.account ? (
                <Button
                  icon={Lock}
                  data-tour="doctor-account-btn"
                  onClick={() => setParam({ changePassword: '1' })}
                >
                  {t('doctorDetails.changePassword')}
                </Button>
              ) : (
                <Button
                  icon={UserRoundPlus}
                  data-tour="doctor-account-btn"
                  onClick={() => setParam({ addUser: '1' })}
                >
                  {t('doctorDetails.addUserForDoctor')}
                </Button>
              )}
              <Button
                onClick={() => {
                  toggleDoctorStatus(doctor.id)
                  notify(
                    t('toast.doctorStatus', {
                      name: doctor.fullName,
                      status: tv(doctor.status === 'Active' ? 'Inactive' : 'Active'),
                    }),
                  )
                }}
              >
                {doctor.status === 'Active'
                  ? t('doctorDetails.deactivate')
                  : t('doctorDetails.activate')}
              </Button>
            </div>
          </div>

          {/* Identity block */}
          <div className="flex items-center gap-7">
            <div className="relative">
              <div className="flex h-[124px] w-[124px] items-center justify-center rounded-full bg-[#C9CDD2]">
                <UserRound size={62} className="text-white" strokeWidth={1.5} />
              </div>
              <button
                type="button"
                aria-label={t('doctorDetails.changePhoto')}
                className="absolute bottom-2 end-2 rounded-full bg-white p-1 text-ink-700 shadow-card"
              >
                <Pencil size={12} />
              </button>
            </div>
            <div>
              <h2 className="text-[25px] font-bold tracking-tight text-ink-900">{doctor.fullName}</h2>
              <div className="mt-3 flex items-center gap-3">
                <span className="rounded-full border border-line bg-white px-3.5 py-1.5 text-[12.5px] font-medium text-ink-700">
                  {tv(doctor.specialities[0])}
                </span>
                <StatusPillIcon status={doctor.status} />
              </div>
            </div>
          </div>

          {/* Tabs */}
          <div className="mt-7 flex items-center gap-8 border-b border-line" data-tour="doctor-tabs">
            {[
              { id: 'basic-information', label: t('doctorDetails.tabBasic') },
              { id: 'working-hours', label: t('doctorDetails.tabHours') },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                data-tour={`tab-${t.id}`}
                onClick={() => setParam({ tab: t.id, edit: null })}
                className={cx(
                  '-mb-px border-b-2 pb-3 text-[14.5px] transition-colors',
                  tab === t.id
                    ? 'border-ink-900 font-semibold text-ink-900'
                    : 'border-transparent text-ink-600 hover:text-ink-800',
                )}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="pt-7">
            {tab === 'basic-information' ? (
              <BasicInformation doctor={doctor} />
            ) : editing ? (
              <WorkingHoursEditor
                doctor={doctor}
                tourOverlap={tourOverlap}
                onClose={() => setParam({ edit: null, tourOverlap: null })}
                onSave={(rows, rules) => {
                  updateDoctor(doctor.id, { workingHours: rows, bookingRules: rules })
                  notify(t('toast.hoursUpdated'))
                  setParam({ edit: null, tourOverlap: null })
                }}
              />
            ) : (
              <WorkingHoursView
                doctor={doctor}
                onEdit={() => setParam({ edit: '1' })}
                onAddPause={() => setParam({ pause: '1' })}
              />
            )}
          </div>
        </Card>
      </div>

      <AddUserForDoctorModal
        doctor={doctor}
        open={addUserOpen}
        onClose={() => setParam({ addUser: null })}
        onSubmit={(account) => {
          createDoctorAccount(doctor.id, account)
          notify(t('toast.accountCreated', { name: doctor.fullName }))
          setParam({ addUser: null })
        }}
      />

      <ChangePasswordModal
        open={changePwOpen}
        onClose={() => setParam({ changePassword: null })}
        onSubmit={() => {
          notify(t('toast.passwordChanged', { name: doctor.fullName }))
          setParam({ changePassword: null })
        }}
      />

      <AddPauseScheduleModal
        open={pauseOpen}
        onClose={() => setParam({ pause: null })}
        onSubmit={(schedule) => {
          addPauseSchedule(doctor.id, schedule)
          notify(t('toast.pauseAdded'))
          setParam({ pause: null })
        }}
      />
    </>
  )
}
