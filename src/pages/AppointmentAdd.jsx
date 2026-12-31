import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { CalendarDays, Info } from 'lucide-react'
import ActionBar from '../components/layout/ActionBar'
import { Button, Field, RadioGroup, Select, cx } from '../components/ui/Primitives'
import { useApp } from '../store/AppStore'
import { useLang } from '../i18n/LanguageProvider'
import { getAvailableSlots, getConsultationTypes, matchSlotForTime } from '../lib/schedule'

export default function AppointmentAdd() {
  const { doctors, patients, appointments, getDoctor, addAppointment, notify } = useApp()
  const { t, tv } = useLang()
  const navigate = useNavigate()
  const [params] = useSearchParams()

  // Entry point 2: a slot clicked on the calendar arrives as ?start=<ISO>&doctorId=
  const start = params.get('start')
  const startDate = start ? start.slice(0, 10) : ''
  const startMinutes = useMemo(() => {
    if (!start || start.length < 16) return null
    const [h, m] = start.slice(11, 16).split(':').map(Number)
    return Number.isFinite(h) && Number.isFinite(m) ? h * 60 + m : null
  }, [start])

  const [doctorId, setDoctorId] = useState(params.get('doctorId') || '')
  const [consultationType, setConsultationType] = useState('')
  const [date, setDate] = useState(startDate)
  const [time, setTime] = useState('')
  const [patientType, setPatientType] = useState('Registered Patient')
  const [patientId, setPatientId] = useState('')
  const [errors, setErrors] = useState({})

  const doctor = doctorId ? getDoctor(doctorId) : null
  const activeDoctors = doctors.filter((d) => d.status === 'Active')

  // Consultation types come from the doctor's own profile flags.
  const typeOptions = useMemo(() => getConsultationTypes(doctor), [doctor])
  useEffect(() => {
    if (consultationType && !typeOptions.includes(consultationType)) setConsultationType('')
  }, [typeOptions, consultationType])

  // Real availability, computed from working hours + booking rules. The
  // reason an empty list comes back is returned as a key plus its values, so
  // the explanation is phrased by the dictionary rather than the scheduler.
  const { slots, reason } = useMemo(
    () => getAvailableSlots(doctor, date, appointments),
    [doctor, date, appointments],
  )
  const reasonText = reason ? t(reason.key, { ...reason.vars, day: tv(reason.vars?.day) }) : null

  // Drop a chosen time if it stops being available after another change.
  useEffect(() => {
    if (time && !slots.some((s) => s.time === time && !s.full)) setTime('')
  }, [slots, time])

  // Preselect the clicked calendar time only once it is verified as open.
  const [seeded, setSeeded] = useState(false)
  useEffect(() => {
    if (seeded || startMinutes == null || !doctor || !date || slots.length === 0) return
    const match = matchSlotForTime(slots, startMinutes)
    if (match) setTime(match.time)
    setSeeded(true)
  }, [seeded, startMinutes, doctor, date, slots])

  const ready = Boolean(doctor && date)

  const validate = () => {
    const e = {}
    if (!doctorId) e.doctorId = t('error.doctorRequired')
    if (!consultationType) e.consultationType = t('error.consultationTypeRequired')
    if (!date) e.date = t('error.dateRequired')
    if (!time) e.time = t('error.timeSlotRequired')
    else if (!slots.some((s) => s.time === time && !s.full)) e.time = t('error.slotUnavailable')
    if (patientType === 'Registered Patient' && !patientId) e.patientId = t('error.patientRequired')
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const onSave = () => {
    if (patientType === 'New Patient') return // guarded in the UI as well
    if (!validate()) return
    const patient = patients.find((p) => String(p.id) === String(patientId))
    addAppointment({
      doctorId: doctor.id,
      consultationType,
      date,
      time,
      patientId: patient.id,
      patientName: patient.fullName,
    })
    notify(t('toast.appointmentAdded', { name: patient.fullName }))
    navigate('/appointments')
  }

  const Err = ({ name }) =>
    errors[name] ? <p className="mt-1.5 text-[12.5px] text-red-600">{errors[name]}</p> : null

  return (
    <>
      <ActionBar
        crumbs={[{ label: t('appt.title'), to: '/appointments' }, { label: t('apptAdd.crumb') }]}
      />

      <div className="px-8 pb-12">
        <div className="rounded-card border border-line bg-white px-8 py-7 shadow-card">
          <h1 className="mb-7 text-[24px] font-bold tracking-tight text-ink-900">
            {t('apptAdd.title')}
          </h1>

          <div className="max-w-[576px] space-y-5">
            <div data-tour="appt-doctor">
              <Field label={t('apptAdd.doctor')} required>
                <Select
                  placeholder={t('apptAdd.selectDoctor')}
                  options={activeDoctors.map((d) => d.fullName)}
                  value={doctor?.fullName || ''}
                  onChange={(e) => {
                    const picked = activeDoctors.find((d) => d.fullName === e.target.value)
                    setDoctorId(picked ? String(picked.id) : '')
                    setTime('')
                  }}
                />
                <Err name="doctorId" />
              </Field>

              <Field label={t('apptAdd.consultationType')} required className="mt-5">
                <Select
                  placeholder={t('apptAdd.selectConsultationType')}
                  options={typeOptions}
                  value={consultationType}
                  onChange={(e) => setConsultationType(e.target.value)}
                  disabled={!doctor}
                />
                {doctor && typeOptions.length === 1 ? (
                  <p className="mt-1.5 text-[12.5px] text-ink-500">
                    {t('apptAdd.onlySupports', {
                      name: doctor.fullName,
                      type: tv(typeOptions[0]),
                    })}
                  </p>
                ) : null}
                <Err name="consultationType" />
              </Field>
            </div>

            <div data-tour="appt-schedule">
              <Field label={t('apptAdd.date')} required>
                <div className="relative">
                  <input
                    type="date"
                    value={date}
                    onChange={(e) => {
                      setDate(e.target.value)
                      setTime('')
                    }}
                    className="emed-field pe-10"
                  />
                  <CalendarDays
                    size={16}
                    className="pointer-events-none absolute end-3.5 top-1/2 -translate-y-1/2 text-ink-500"
                  />
                </div>
                <Err name="date" />
              </Field>

              <Field label={t('apptAdd.timeSlot')} required className="mt-5">
                <div
                  className={cx(
                    'rounded-lg border border-line bg-[#F7F9FA] px-3.5 py-3.5',
                    !ready && 'text-ink-500',
                  )}
                >
                  {!ready ? (
                    <p className="text-[13.5px] text-ink-500">{t('apptAdd.pickDoctorFirst')}</p>
                  ) : reasonText ? (
                    <p className="flex items-start gap-2 text-[13px] text-ink-700">
                      <Info size={14} className="mt-0.5 shrink-0 text-ink-500" />
                      {reasonText}
                    </p>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      {slots.map((s) => (
                        <button
                          key={s.time}
                          type="button"
                          disabled={s.full}
                          onClick={() => setTime(s.time)}
                          title={
                            s.full
                              ? t('apptAdd.slotFull')
                              : t('apptAdd.slotRemaining', { count: s.remaining })
                          }
                          className={cx(
                            'rounded-md border px-2.5 py-1.5 text-[12.5px] font-medium transition-colors',
                            s.full
                              ? 'cursor-not-allowed border-line bg-gray-100 text-ink-500 line-through'
                              : time === s.time
                                ? 'border-transparent bg-teal-600 text-white'
                                : 'border-line bg-white text-ink-700 hover:border-teal-300 hover:bg-teal-50',
                          )}
                        >
                          <span className="emed-ltr">{s.time}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
                {ready && !reasonText ? (
                  <p className="mt-1.5 text-[12.5px] text-ink-500">
                    {t('apptAdd.slotsOpen', {
                      count: slots.filter((s) => !s.full).length,
                      name: doctor.fullName,
                      minutes: doctor.bookingRules.visitPeriod,
                    })}
                  </p>
                ) : null}
                <Err name="time" />
              </Field>
            </div>

            <div data-tour="appt-patient">
              <Field label={t('apptAdd.patientType')}>
                <RadioGroup
                  name="patientType"
                  value={patientType}
                  onChange={setPatientType}
                  options={['Registered Patient', 'New Patient']}
                />
              </Field>

              {patientType === 'Registered Patient' && patients.length === 0 ? (
                /* A brand-new facility has no patient records yet, and the
                   registration screen was never captured, so say so rather
                   than showing an empty dropdown above an enabled Save. */
                <div className="mt-5 flex items-start gap-2.5 rounded-lg border border-line bg-[#F8FAFB] px-4 py-3.5">
                  <Info size={15} className="mt-0.5 shrink-0 text-ink-500" />
                  <p className="text-[12.5px] leading-relaxed text-ink-600">
                    {t('apptAdd.noPatientsYet')}
                  </p>
                </div>
              ) : patientType === 'Registered Patient' ? (
                <Field label={t('apptAdd.patient')} required className="mt-5">
                  <Select
                    placeholder={t('apptAdd.selectPatient')}
                    options={patients.map((p) => p.fullName)}
                    value={patients.find((p) => String(p.id) === String(patientId))?.fullName || ''}
                    onChange={(e) => {
                      const picked = patients.find((p) => p.fullName === e.target.value)
                      setPatientId(picked ? String(picked.id) : '')
                    }}
                  />
                  <Err name="patientId" />
                </Field>
              ) : (
                /* No New Patient screenshot was supplied, so the registration
                   fields are not invented here. */
                <div className="mt-5 flex items-start gap-2.5 rounded-lg border border-line bg-[#F8FAFB] px-4 py-3.5">
                  <Info size={15} className="mt-0.5 shrink-0 text-ink-500" />
                  {/* The sentence is one translated string with the link
                      spliced into the {link} slot, so word order stays natural
                      in both languages. */}
                  <p className="text-[12.5px] leading-relaxed text-ink-600">
                    {t('apptAdd.newPatientNote').split('{link}')[0]}
                    <button
                      type="button"
                      onClick={() => setPatientType('Registered Patient')}
                      className="font-semibold text-teal-700 underline"
                    >
                      {t('apptAdd.registeredPatient')}
                    </button>
                    {t('apptAdd.newPatientNote').split('{link}')[1]}
                  </p>
                </div>
              )}
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <Button variant="outline" onClick={() => navigate('/appointments')}>
                {t('common.cancel')}
              </Button>
              <Button
                onClick={onSave}
                disabled={patientType === 'New Patient' || patients.length === 0}
                title={
                  patientType === 'New Patient' ? t('apptAdd.newPatientDisabled') : undefined
                }
                data-tour="appt-save"
              >
                {t('common.save')}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
