import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { CalendarDays, ChevronDown, ChevronLeft, ChevronRight, List } from 'lucide-react'
import ActionBar from '../components/layout/ActionBar'
import { Card, cx } from '../components/ui/Primitives'
import { useApp } from '../store/AppStore'
import { useLang } from '../i18n/LanguageProvider'
import {
  addDays,
  formatDayHeader,
  formatTime,
  formatWeekRange,
  hourLabel,
  isSameDay,
  startOfWeek,
  toISODate,
} from '../lib/schedule'

const HOUR_PX = 144 // one hour block; 4 x 36px quarter-hour hit areas
const QUARTERS = [0, 15, 30, 45]

function Legend() {
  const { t } = useLang()
  return (
    <div className="flex items-center gap-5">
      <span className="flex items-center gap-2 text-[13.5px] text-ink-800">
        <span className="h-2.5 w-2.5 rounded-full bg-[#0E4A40]" />
        {t('appt.inClinic')}
      </span>
      <span className="flex items-center gap-2 text-[13.5px] text-ink-800">
        <span className="h-2.5 w-2.5 rounded-full bg-[#F0951A]" />
        {t('appt.online')}
      </span>
    </div>
  )
}

export default function Appointments() {
  const { doctors, appointments, getDoctor } = useApp()
  const { t, tv, lang, locale, isRtl } = useLang()
  const navigate = useNavigate()

  // The pager steps through time, so its arrows follow the reading direction.
  const PrevIcon = isRtl ? ChevronRight : ChevronLeft
  const NextIcon = isRtl ? ChevronLeft : ChevronRight

  const today = useMemo(() => new Date(), [])
  const [anchor, setAnchor] = useState(() => startOfWeek(new Date()))
  const [view, setView] = useState('Week')
  const [mode, setMode] = useState('calendar')
  const [doctorId, setDoctorId] = useState('')

  const days = useMemo(
    () => (view === 'Week' ? Array.from({ length: 7 }, (_, i) => addDays(anchor, i)) : [anchor]),
    [anchor, view],
  )

  const visible = useMemo(() => {
    const isoSet = new Set(days.map(toISODate))
    return appointments.filter(
      (a) => isoSet.has(a.date) && (!doctorId || String(a.doctorId) === String(doctorId)),
    )
  }, [appointments, days, doctorId])

  const shift = (dir) => setAnchor((a) => addDays(a, (view === 'Week' ? 7 : 1) * dir))

  const rangeLabel =
    view === 'Week'
      ? formatWeekRange(anchor, lang)
      : `${anchor.getDate()} ${anchor.toLocaleDateString(locale, { month: 'short' })}, ${anchor.getFullYear()}`

  // Clicking an empty slot opens Add Appointment prefilled with that moment.
  const openSlot = (day, hour, minute) => {
    const iso = toISODate(day)
    const params = new URLSearchParams({ start: `${iso}T${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}:00` })
    if (doctorId) params.set('doctorId', doctorId)
    navigate(`/appointments/add?${params.toString()}`)
  }

  return (
    <>
      <ActionBar
        crumbs={[{ label: t('nav.groupWorkspace') }, { label: t('appt.title') }]}
      />

      <div className="px-8 pb-10">
        <Card className="px-8 py-7" data-tour="appointments-card">
          <div className="flex items-start justify-between">
            <h1 className="text-[27px] font-bold tracking-tight text-ink-900">{t('appt.title')}</h1>
            <Legend />
          </div>

          {/* Calendar / list view toggle */}
          <div className="mt-4 flex justify-end">
            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label={t('appt.calendarView')}
                aria-pressed={mode === 'calendar'}
                onClick={() => setMode('calendar')}
                className={cx(
                  'rounded-lg border p-2.5',
                  mode === 'calendar'
                    ? 'border-transparent bg-teal-600 text-white'
                    : 'border-line bg-white text-ink-600 hover:bg-gray-50',
                )}
              >
                <CalendarDays size={16} />
              </button>
              <button
                type="button"
                aria-label={t('appt.listView')}
                aria-pressed={mode === 'list'}
                onClick={() => setMode('list')}
                className={cx(
                  'rounded-lg border p-2.5',
                  mode === 'list'
                    ? 'border-transparent bg-teal-600 text-white'
                    : 'border-line bg-white text-ink-600 hover:bg-gray-50',
                )}
              >
                <List size={16} />
              </button>
            </div>
          </div>

          {/* Controls */}
          <div className="mt-4 flex items-center gap-4" data-tour="appointments-controls">
            <h2 className="text-[17px] font-bold text-ink-900">
              {t('appt.allAppointments', { count: visible.length })}
            </h2>

            <div className="ms-auto flex items-center gap-3">
              <div className="relative">
                <select
                  value={doctorId}
                  onChange={(e) => setDoctorId(e.target.value)}
                  className={cx(
                    'w-[200px] appearance-none rounded-lg border border-line bg-white py-2.5 pe-9 ps-4 text-[13.5px] focus:border-teal-400 focus:outline-none focus:ring-2 focus:ring-teal-100',
                    doctorId ? 'text-ink-800' : 'text-ink-500',
                  )}
                >
                  <option value="">{t('appt.selectDoctor')}</option>
                  {doctors
                    .filter((d) => d.status === 'Active')
                    .map((d) => (
                      <option key={d.id} value={d.id} className="text-ink-800">
                        {d.fullName}
                      </option>
                    ))}
                </select>
                <ChevronDown
                  size={16}
                  className="pointer-events-none absolute end-3.5 top-1/2 -translate-y-1/2 text-ink-500"
                />
              </div>

              <div className="flex items-center overflow-hidden rounded-lg border border-line bg-white">
                <button
                  type="button"
                  aria-label={t('appt.previous')}
                  onClick={() => shift(-1)}
                  className="px-3 py-2.5 text-ink-600 hover:bg-gray-50"
                >
                  <PrevIcon size={16} />
                </button>
                <span className="min-w-[150px] border-x border-line px-4 py-2.5 text-center text-[13.5px] font-medium text-ink-800">
                  {rangeLabel}
                </span>
                <button
                  type="button"
                  aria-label={t('appt.next')}
                  onClick={() => shift(1)}
                  className="px-3 py-2.5 text-ink-600 hover:bg-gray-50"
                >
                  <NextIcon size={16} />
                </button>
              </div>

              <div className="flex items-center overflow-hidden rounded-lg border border-line bg-white">
                {['Day', 'Week'].map((v) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => {
                      setView(v)
                      setAnchor(v === 'Week' ? startOfWeek(anchor) : anchor)
                    }}
                    className={cx(
                      'px-5 py-2.5 text-[13.5px] font-semibold',
                      view === v ? 'bg-teal-600 text-white' : 'text-ink-700 hover:bg-gray-50',
                    )}
                  >
                    {v === 'Day' ? t('appt.day') : t('appt.week')}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {mode === 'list' ? (
            <div className="mt-6 overflow-hidden rounded-lg border border-line">
              <table className="w-full border-collapse text-start">
                <thead>
                  <tr className="bg-teal-700 text-white">
                    <th className="px-6 py-[14px] text-[13.5px] font-semibold">{t('appt.colDate')}</th>
                    <th className="px-6 py-[14px] text-[13.5px] font-semibold">{t('appt.colTime')}</th>
                    <th className="px-6 py-[14px] text-[13.5px] font-semibold">{t('appt.colDoctor')}</th>
                    <th className="px-6 py-[14px] text-[13.5px] font-semibold">{t('appt.colPatient')}</th>
                    <th className="px-6 py-[14px] text-[13.5px] font-semibold">{t('appt.colType')}</th>
                  </tr>
                </thead>
                <tbody>
                  {visible.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-6 py-12 text-center text-[13.5px] text-ink-600">
                        {t('appt.noneInRange')}
                      </td>
                    </tr>
                  ) : (
                    visible.map((a) => (
                      <tr key={a.id} className="border-b border-line last:border-0">
                        <td className="px-6 py-4 text-[13.5px] text-ink-800">
                          <span className="emed-ltr">{a.date}</span>
                        </td>
                        <td className="px-6 py-4 text-[13.5px] text-ink-800">
                          <span className="emed-ltr">{a.time}</span>
                        </td>
                        <td className="px-6 py-4 text-[13.5px] text-ink-800">
                          {getDoctor(a.doctorId)?.fullName || t('common.none')}
                        </td>
                        <td className="px-6 py-4 text-[13.5px] text-ink-800">{a.patientName}</td>
                        <td className="px-6 py-4 text-[13.5px] text-ink-800">
                          {tv(a.consultationType)}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          ) : (
            /* Calendar grid */
            <div className="mt-6 overflow-x-auto" data-tour="appointments-grid">
              <div className="min-w-[900px]">
                {/* Day headers */}
                <div
                  className="grid border-b border-line"
                  style={{ gridTemplateColumns: `72px repeat(${days.length}, minmax(0, 1fr))` }}
                >
                  <div />
                  {days.map((d) => (
                    <div
                      key={d.toISOString()}
                      className={cx(
                        'border-s border-line py-4 text-center text-[13.5px] font-semibold text-ink-800',
                        isSameDay(d, today) ? 'bg-[#C7D9D4]' : 'bg-[#FAFBFB]',
                      )}
                    >
                      {formatDayHeader(d, lang)}
                    </div>
                  ))}
                </div>

                {/* Hour rows */}
                {Array.from({ length: 24 }, (_, h) => (
                  <div
                    key={h}
                    className="grid border-b border-line"
                    style={{
                      gridTemplateColumns: `72px repeat(${days.length}, minmax(0, 1fr))`,
                      height: HOUR_PX,
                    }}
                  >
                    <div className="relative">
                      <span className="emed-ltr absolute -top-2 end-3 text-[12px] text-ink-600">
                        {hourLabel(h)}
                      </span>
                    </div>
                    {days.map((d) => {
                      const iso = toISODate(d)
                      const dayAppts = visible.filter((a) => a.date === iso)
                      return (
                        <div
                          key={`${iso}-${h}`}
                          className={cx(
                            'relative border-s border-line',
                            isSameDay(d, today) ? 'bg-[#C7D9D4]' : 'bg-white',
                          )}
                        >
                          {QUARTERS.map((q) => {
                            const appt = dayAppts.find((a) => a.time === formatTime(h * 60 + q))
                            return appt ? (
                              <div
                                key={q}
                                style={{ height: HOUR_PX / 4 }}
                                className={cx(
                                  'flex items-center gap-1.5 overflow-hidden px-2 text-[11.5px] text-white',
                                  appt.consultationType === 'Online' ? 'bg-[#F0951A]' : 'bg-[#0E4A40]',
                                )}
                                title={`${appt.time} · ${appt.patientName}`}
                              >
                                <span className="truncate font-semibold">{appt.patientName}</span>
                              </div>
                            ) : (
                              <button
                                key={q}
                                type="button"
                                onClick={() => openSlot(d, h, q)}
                                title={t('appt.bookSlot', {
                                  time: formatTime(h * 60 + q),
                                  day: formatDayHeader(d, lang),
                                })}
                                aria-label={t('appt.bookSlot', {
                                  time: formatTime(h * 60 + q),
                                  day: formatDayHeader(d, lang),
                                })}
                                style={{ height: HOUR_PX / 4 }}
                                className="block w-full hover:bg-teal-100/70"
                              />
                            )
                          })}
                        </div>
                      )
                    })}
                  </div>
                ))}
              </div>
            </div>
          )}
        </Card>
      </div>
    </>
  )
}
