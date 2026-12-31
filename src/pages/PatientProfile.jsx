import { useMemo, useState } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { CalendarPlus, Eye, MessageSquareDashed, Pencil, UserRoundPlus } from 'lucide-react'
import ActionBar from '../components/layout/ActionBar'
import { Button, Card, Modal, cx } from '../components/ui/Primitives'
import EmptyState from '../components/ui/EmptyState'
import {
  DateText,
  GenderPill,
  InsuranceBadge,
  PatientAvatar,
  RecordStatus,
  TD,
  TH,
  ageFrom,
  useLocalized,
} from '../components/patients/PatientBits'
import { usePatients } from '../components/patients/patientDirectory'
import { useApp } from '../store/AppStore'
import { useLang } from '../i18n/LanguageProvider'

const TABS = ['information', 'appointments']

/* ------------------------------------------------------ Patient information */

/** Label over value, the read-only pattern used on Doctor Details. */
function InfoRow({ label, children }) {
  return (
    <div className="min-w-0">
      <p className="text-[13px] font-semibold text-label">{label}</p>
      <div className="mt-1.5 break-words text-[13.5px] text-ink-800">
        {children || <span className="text-ink-500">-</span>}
      </div>
    </div>
  )
}

/**
 * The name, ID, mobile, age, gender and insurance status already sit in the
 * summary above the tabs, so this tab carries only the remaining details
 * (including the insurance type and card) instead of repeating them.
 */
function PatientInformation({ patient }) {
  const { t, tv } = useLang()
  const loc = useLocalized()
  const ins = patient.insurance || { type: 'None' }

  return (
    <div className="grid rounded-card border border-line lg:grid-cols-2">
      <section className="px-6 py-5">
        <h2 className="mb-5 text-[16px] font-bold text-ink-900">{t('patient.personalDetails')}</h2>
        <div className="grid grid-cols-2 gap-x-8 gap-y-5">
          <InfoRow label={t('patient.dateOfBirth')}>
            {patient.dateOfBirth ? <DateText value={patient.dateOfBirth} /> : null}
          </InfoRow>
          <InfoRow label={t('patient.address')}>{loc(patient.address)}</InfoRow>
        </div>
      </section>

      <section className="border-t border-line px-6 py-5 lg:border-s lg:border-t-0">
        <h2 className="mb-5 text-[16px] font-bold text-ink-900">{t('insurance.title')}</h2>
        {ins.type === 'Integrated' || ins.type === 'External' ? (
          <div className="grid grid-cols-2 gap-x-8 gap-y-5 xl:grid-cols-3">
            <InfoRow label={t('patient.insuranceType')}>{tv(ins.type)}</InfoRow>
            {ins.type === 'Integrated' ? (
              <>
                <InfoRow label={t('insurance.provider')}>{ins.provider}</InfoRow>
                <InfoRow label={t('insurance.cardNumber')}>
                  {ins.cardNumber ? <span className="emed-ltr">{ins.cardNumber}</span> : null}
                </InfoRow>
              </>
            ) : null}
          </div>
        ) : (
          <p className="text-[13.5px] text-ink-600">{t('insurance.noneNote')}</p>
        )}
      </section>
    </div>
  )
}

/* ------------------------------------------------------------ Appointments */

function EmptyTab({ text }) {
  return (
    <div className="flex flex-col items-center justify-center py-14">
      <MessageSquareDashed size={54} className="text-[#D6DDE0]" strokeWidth={1.2} />
      <p className="mt-4 text-[13.5px] text-ink-600">{text}</p>
    </div>
  )
}

/**
 * Appointment filters. Upcoming means still scheduled; the other three follow
 * the appointment's final status.
 */
const FILTERS = [
  { id: 'all', match: () => true },
  { id: 'upcoming', match: (a) => a.status === 'Scheduled' },
  { id: 'completed', match: (a) => a.status === 'Completed' },
  { id: 'cancelled', match: (a) => a.status === 'Cancelled' },
  { id: 'noShow', match: (a) => a.status === 'No-Show' },
]

/** Details of the visit recorded against a completed appointment. */
function VisitDetailsModal({ appointment, onClose }) {
  const { t, tv } = useLang()
  const loc = useLocalized()
  const a = appointment
  return (
    <Modal
      open={Boolean(a)}
      onClose={onClose}
      title={t('patient.visitDetails')}
      width="max-w-[520px]"
      footer={
        <Button variant="outline" onClick={onClose}>
          {t('common.close')}
        </Button>
      }
    >
      {a ? (
        <div className="grid grid-cols-2 gap-x-8 gap-y-5">
          <InfoRow label={t('patient.colDate')}>
            <DateText value={a.date} />
          </InfoRow>
          <InfoRow label={t('patient.colTime')}>
            <span className="emed-ltr">{a.time}</span>
          </InfoRow>
          <InfoRow label={t('patient.colDoctor')}>{loc(a.doctor)}</InfoRow>
          <InfoRow label={t('patient.colStatus')}>
            <RecordStatus status={a.status} />
          </InfoRow>
          <InfoRow label={t('patient.colVisitType')}>{tv(a.visit.type)}</InfoRow>
          <InfoRow label={t('patient.colReason')}>{loc(a.visit.reason)}</InfoRow>
        </div>
      ) : null}
    </Modal>
  )
}

function AppointmentsTab({ appointments }) {
  const { t } = useLang()
  const loc = useLocalized()
  // Staff usually open this tab to see what is coming next.
  const [filter, setFilter] = useState('upcoming')
  const [details, setDetails] = useState(null)

  // Newest first, so upcoming appointments sit above the history. The
  // Upcoming filter alone runs soonest first, since the next one matters most.
  const sorted = useMemo(
    () => [...appointments].sort((x, y) => y.date.localeCompare(x.date)),
    [appointments],
  )
  const matched = sorted.filter(FILTERS.find((f) => f.id === filter).match)
  const rows = filter === 'upcoming' ? [...matched].reverse() : matched

  if (!appointments.length) return <EmptyTab text={t('patient.noAppointments')} />

  return (
    <>
      {/* Same segmented control as Day / Week on the Appointments page */}
      <div className="mb-5 inline-flex max-w-full items-center overflow-x-auto rounded-lg border border-line bg-white">
        {FILTERS.map((f) => (
          <button
            key={f.id}
            type="button"
            onClick={() => setFilter(f.id)}
            className={cx(
              'whitespace-nowrap px-5 py-2.5 text-[13.5px] font-semibold',
              filter === f.id ? 'bg-teal-600 text-white' : 'text-ink-700 hover:bg-gray-50',
            )}
          >
            {t(`patient.filter.${f.id}`)}
          </button>
        ))}
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[680px] border-collapse">
          <thead>
            <tr className="bg-teal-700 text-white">
              <th className={cx(TH, 'rounded-ss-lg')}>{t('patient.colDate')}</th>
              <th className={TH}>{t('patient.colTime')}</th>
              <th className={TH}>{t('patient.colDoctor')}</th>
              <th className={TH}>{t('patient.colStatus')}</th>
              <th className={cx(TH, 'rounded-se-lg')}>{t('patient.colAction')}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((a) => (
              <tr key={a.id} className="border-b border-line last:border-0">
                <td className={`${TD} whitespace-nowrap`}>
                  <DateText value={a.date} />
                </td>
                <td className={`${TD} whitespace-nowrap`}>
                  <span className="emed-ltr">{a.time}</span>
                </td>
                <td className={`${TD} whitespace-nowrap`}>{loc(a.doctor)}</td>
                <td className="px-4 py-3">
                  <RecordStatus status={a.status} />
                </td>
                <td className="px-4 py-3">
                  {a.status === 'Completed' && a.visit ? (
                    <button
                      type="button"
                      onClick={() => setDetails(a)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-white px-3 py-1.5 text-[13px] font-semibold text-ink-700 hover:border-teal-200 hover:bg-teal-50 hover:text-teal-700"
                    >
                      <Eye size={14} />
                      {t('patient.viewDetails')}
                    </button>
                  ) : (
                    <span className="text-ink-500">-</span>
                  )}
                </td>
              </tr>
            ))}
            {rows.length === 0 ? (
              <tr>
                <td colSpan={5}>
                  <EmptyState title={t('patient.noAppointmentsInFilter')} />
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>

      <VisitDetailsModal appointment={details} onClose={() => setDetails(null)} />
    </>
  )
}

/* ---------------------------------------------------------------- Summary */

/**
 * One fact in the summary strip. Facts grow to fill each row, and the strip's
 * own background shows through a 1px gap as the dividers, so there is never an
 * empty cell and the dividers are right in either direction.
 */
function Fact({ label, children }) {
  return (
    <div className="min-w-0 flex-1 basis-[170px] bg-[#F7F9FA] px-5 py-3.5">
      <p className="text-[12.5px] font-medium text-ink-600">{label}</p>
      <div className="mt-1 truncate text-[14px] font-semibold text-ink-900">{children}</div>
    </div>
  )
}

export default function PatientProfile() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const { openWalkIn } = useApp()
  const { t } = useLang()
  const loc = useLocalized()
  const patients = usePatients()

  const patient = patients.find((p) => String(p.id) === id)
  const tab = TABS.includes(params.get('tab')) ? params.get('tab') : 'information'
  const crumbs = [{ label: t('nav.patients'), to: '/patients' }, { label: t('patient.crumb') }]

  if (!patient) {
    return (
      <>
        <ActionBar crumbs={crumbs} />
        <div className="px-8 pb-10">
          <Card className="px-8 py-10 text-center text-[13.5px] text-ink-600">
            {t('patient.notFound')}{' '}
            <button onClick={() => navigate('/patients')} className="font-semibold text-teal-700">
              {t('patient.backToPatients')}
            </button>
          </Card>
        </div>
      </>
    )
  }

  const age = ageFrom(patient.dateOfBirth)
  const tabs = [
    { id: 'information', label: t('patient.tabInformation') },
    { id: 'appointments', label: t('patient.tabAppointments') },
  ]

  return (
    <>
      <ActionBar crumbs={crumbs} />

      <div className="px-8 pb-12">
        <Card className="px-8 py-7">
          {/* Summary: identity on one side, the three actions on the other */}
          <div className="flex flex-wrap items-center justify-between gap-5">
            <div className="flex min-w-0 items-center gap-4">
              <PatientAvatar name={patient.name} size={56} />
              <h1 className="truncate text-[24px] font-bold tracking-tight text-ink-900">
                {loc(patient.name)}
              </h1>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Button
                variant="outline"
                icon={Pencil}
                onClick={() => navigate(`/patients/${patient.id}/edit`)}
              >
                {t('patient.edit')}
              </Button>
              <Button variant="outline" icon={UserRoundPlus} onClick={() => openWalkIn()}>
                {t('patient.addVisit')}
              </Button>
              <Button icon={CalendarPlus} onClick={() => navigate('/appointments/add')}>
                {t('patient.bookAppointment')}
              </Button>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap gap-px overflow-hidden rounded-lg border border-line bg-line">
            <Fact label={t('patient.idNumber')}>
              <span className="emed-ltr">{patient.idNumber}</span>
            </Fact>
            <Fact label={t('patient.mobile')}>
              <span className="emed-ltr">{patient.mobile}</span>
            </Fact>
            <Fact label={t('patient.age')}>{age !== null ? t('patient.years', { count: age }) : '-'}</Fact>
            <Fact label={t('patient.gender')}>
              <GenderPill gender={patient.gender} />
            </Fact>
            <Fact label={t('patient.insuranceStatus')}>
              <InsuranceBadge insurance={patient.insurance} />
            </Fact>
          </div>

          {/* Tabs, same underline style as Doctor Details */}
          <div className="mt-7 flex flex-wrap items-center gap-x-8 border-b border-line">
            {tabs.map((x) => (
              <button
                key={x.id}
                type="button"
                onClick={() => setParams({ tab: x.id }, { replace: true })}
                className={cx(
                  '-mb-px whitespace-nowrap border-b-2 pb-3 text-[14.5px] transition-colors',
                  tab === x.id
                    ? 'border-ink-900 font-semibold text-ink-900'
                    : 'border-transparent text-ink-600 hover:text-ink-800',
                )}
              >
                {x.label}
              </button>
            ))}
          </div>

          <div className="pt-6">
            {tab === 'information' ? (
              <PatientInformation patient={patient} />
            ) : (
              // Keyed by patient so each profile opens on Upcoming.
              <AppointmentsTab key={patient.id} appointments={patient.appointments} />
            )}
          </div>
        </Card>
      </div>
    </>
  )
}
