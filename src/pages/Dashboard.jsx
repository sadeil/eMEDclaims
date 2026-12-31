import { useEffect, useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  BarChart3,
  CalendarDays,
  Check,
  CircleAlert,
  Clock,
  LogOut,
  TrendingUp,
  Users as UsersIcon,
} from 'lucide-react'
import QuickActions from '../components/layout/QuickActions'
import { Card, cx } from '../components/ui/Primitives'
import EmptyState from '../components/ui/EmptyState'
import { useApp } from '../store/AppStore'
import { useLang } from '../i18n/LanguageProvider'

function Chip({ children, tone = 'teal' }) {
  const tones = {
    teal: 'bg-teal-50 text-teal-700',
    gray: 'bg-gray-100 text-ink-700',
  }
  return (
    <span className={cx('inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[12px] font-medium', tones[tone])}>
      {children}
    </span>
  )
}

function QueueIcon() {
  return (
    <svg width="48" height="40" viewBox="0 0 48 40" fill="none" className="text-[#D6DDE0]">
      <circle cx="10" cy="11" r="5" stroke="currentColor" strokeWidth="2" />
      <circle cx="24" cy="11" r="5" stroke="currentColor" strokeWidth="2" />
      <circle cx="38" cy="11" r="5" stroke="currentColor" strokeWidth="2" />
      <path d="M3 32c0-4.4 3.1-8 7-8s7 3.6 7 8M17 32c0-4.4 3.1-8 7-8s7 3.6 7 8M31 32c0-4.4 3.1-8 7-8s7 3.6 7 8"
        stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  )
}

/** Small dotted status pill used throughout the queue rows. */
function MetaPill({ tone, children }) {
  const tones = {
    teal: 'bg-teal-50 text-teal-700',
    amber: 'bg-amber-50 text-amber-700',
    gray: 'bg-gray-100 text-ink-600',
  }
  const dots = { teal: 'bg-teal-500', amber: 'bg-amber-500', gray: 'bg-ink-500' }
  return (
    <span
      className={cx(
        'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10.5px] font-semibold uppercase tracking-wide',
        tones[tone],
      )}
    >
      <span className={cx('h-1.5 w-1.5 rounded-full', dots[tone])} />
      {children}
    </span>
  )
}

function QueueRow({ entry, position, onCall, onRemove }) {
  const { t, tv, isRtl } = useLang()
  const inSession = entry.status === 'in-session'
  // The call arrow points the way the text runs.
  const CallArrow = isRtl ? ArrowLeft : ArrowRight
  return (
    <div className="flex gap-3 px-5 py-4">
      <span className="w-3 pt-0.5 text-[13px] font-medium text-ink-500">{position}</span>
      <span className="flex h-[30px] w-[30px] shrink-0 items-center justify-center rounded-md bg-teal-50 text-[13px] font-bold text-teal-700">
        {entry.patientName[0]}
      </span>
      <div className="min-w-0 flex-1">
        <p className="flex items-center gap-2 truncate text-[13.5px] font-bold text-ink-900">
          {entry.patientName}
          {entry.demo ? (
            <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[9.5px] font-bold uppercase tracking-wide text-amber-700">
              {t('dash.demo')}
            </span>
          ) : null}
        </p>

        <div className="mt-1 flex flex-wrap items-center gap-x-1.5 gap-y-1 text-[11.5px] text-ink-600">
          <span>{tv(entry.visitType)}</span>
          <span className="text-ink-500">{'·'}</span>
          <MetaPill tone="teal">{tv(entry.patientStatus)}</MetaPill>
          {entry.insurer ? (
            <>
              <span>{entry.insurer}</span>
              <span className="text-ink-500">{'·'}</span>
              <MetaPill tone="teal">{t('dash.insured')}</MetaPill>
            </>
          ) : (
            <MetaPill tone="gray">{t('dash.selfPay')}</MetaPill>
          )}
        </div>

        <div className="mt-2">
          <MetaPill tone={inSession ? 'teal' : 'amber'}>
            {inSession ? t('dash.inSession') : t('dash.waitingStatus')}
          </MetaPill>
        </div>

        {entry.reason ? (
          <p className="mt-2 truncate text-[12px] text-ink-600" title={entry.reason}>
            {entry.reason}
          </p>
        ) : null}

        <div className="mt-2.5 flex items-center gap-2">
          <button
            type="button"
            onClick={() => onCall(entry.id)}
            disabled={inSession}
            className={cx(
              'inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[12.5px] font-semibold text-white',
              inSession ? 'cursor-not-allowed bg-teal-600/50' : 'bg-teal-600 hover:bg-teal-700',
            )}
          >
            <CallArrow size={13} strokeWidth={2.5} />
            {t('dash.call')}
          </button>
          <button
            type="button"
            onClick={() => onRemove(entry.id)}
            aria-label={t('dash.removePatient', { name: entry.patientName })}
            title={t('dash.removeFromQueue')}
            className="rounded-lg bg-[#E5484D] p-1.5 text-white hover:bg-[#CC3B40]"
          >
            <LogOut size={14} />
          </button>
        </div>
      </div>
    </div>
  )
}

function DoctorSessionCard({ doctor, queue, onCall, onRemove }) {
  const { t, tv } = useLang()
  const inSession = queue.find((q) => q.status === 'in-session')
  const waiting = queue.filter((q) => q.status === 'waiting')

  return (
    <Card className="flex flex-col overflow-hidden p-0" data-tour="doctor-queue-card">
      <div className="px-5 pb-4 pt-5">
        <div className="flex items-start gap-3">
          <div className="flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-lg bg-teal-600 text-[15px] font-semibold text-white">
            {doctor.fullName.replace(/^Dr\.?\s*/i, '')[0]}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-start justify-between gap-2">
              <p className="text-[13.5px] font-bold leading-snug text-ink-900">{doctor.fullName}</p>
              <span className="shrink-0">
                <Chip>
                  <span className="h-1.5 w-1.5 rounded-full bg-teal-500" />
                  {t('dash.available')}
                </Chip>
              </span>
            </div>
            <p className="mt-1 truncate text-[12.5px] text-ink-600">
              {doctor.specialities.map(tv).join(' · ')}
              {doctor.room ? ` · ${doctor.room}` : ''}
            </p>
            <div className="mt-2.5">
              <Chip>
                <BarChart3 size={12} />
                {waiting.length > 3 ? t('dash.busy') : t('dash.normalLoad')}
              </Chip>
            </div>
          </div>
        </div>
      </div>

      {/* Active session area */}
      <div className="border-t-2 border-amber-400 bg-gradient-to-b from-amber-50/60 to-white">
        <div className="flex h-[150px] flex-col items-center justify-center px-5 text-center">
          {inSession ? (
            <>
              <span className="flex h-[34px] w-[34px] items-center justify-center rounded-lg bg-teal-600 text-[14px] font-semibold text-white">
                {inSession.patientName[0]}
              </span>
              <p className="mt-2.5 text-[13.5px] font-bold text-ink-900">{inSession.patientName}</p>
              <p className="mt-0.5 text-[12px] text-ink-600">{tv(inSession.visitType)}</p>
            </>
          ) : (
            <p className="text-[13.5px] text-ink-600">{t('dash.noPatientInSession')}</p>
          )}
        </div>
      </div>

      {/* Queue */}
      <div className="border-t border-line px-5 py-3">
        <div className="flex items-center gap-2">
          <UsersIcon size={14} className="text-ink-600" />
          <span className="text-[11.5px] font-semibold uppercase tracking-wide text-ink-600">
            {t('dash.queue')}
          </span>
          <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-teal-600 px-1.5 text-[11px] font-semibold text-white">
            {queue.length}
          </span>
        </div>
      </div>

      {queue.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center border-t border-line py-10">
          <QueueIcon />
          <p className="mt-3 text-[13px] text-ink-500">{t('dash.emptyQueue')}</p>
        </div>
      ) : (
        <div className="flex-1 divide-y divide-line border-t border-line">
          {queue.map((entry, i) => (
            <QueueRow
              key={entry.id}
              entry={entry}
              position={i + 1}
              onCall={onCall}
              onRemove={onRemove}
            />
          ))}
        </div>
      )}
    </Card>
  )
}

function PulseStat({ label, value, suffix }) {
  return (
    <div className="px-5 py-5">
      <p className="text-[26px] font-bold leading-none text-ink-900">
        {value}
        {suffix ? <span className="text-[16px]">{suffix}</span> : null}
      </p>
      <p className="mt-2 text-[10.5px] font-semibold uppercase tracking-[0.1em] text-ink-600">{label}</p>
    </div>
  )
}

export default function Dashboard() {
  const { admin, stats, onDutyDoctors, alerts, queueFor, callQueueEntry, removeQueueEntry, getDoctor } =
    useApp()
  const { t, tv, locale } = useLang()
  const [now, setNow] = useState(new Date())

  useEffect(() => {
    const t = window.setInterval(() => setNow(new Date()), 1000)
    return () => window.clearInterval(t)
  }, [])

  // Arabic keeps a Gregorian calendar and Latin digits, as eMED does; only the
  // month, weekday and meridiem names change.
  const dateLabel = now.toLocaleDateString(locale, { weekday: 'short', month: 'short', day: 'numeric' })
  const timeLabel = now.toLocaleTimeString(locale, {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  })
  const hour = now.getHours()
  const greeting =
    hour < 12
      ? t('dash.greetingMorning')
      : hour < 18
        ? t('dash.greetingAfternoon')
        : t('dash.greetingEvening')
  const shift =
    hour < 12 ? t('dash.shiftMorning') : hour < 18 ? t('dash.shiftAfternoon') : t('dash.shiftEvening')

  const toneBorder = { red: 'border-s-red-500', purple: 'border-s-violet-500', amber: 'border-s-amber-500' }

  return (
    <>
      {/* Breadcrumb row with the status chips that are unique to the dashboard */}
      <div className="flex items-center gap-4 px-8 pb-5">
        <nav className="flex items-center gap-2 text-[13.5px]">
          <span className="font-medium text-ink-700">{t('nav.groupWorkspace')}</span>
          <span className="text-ink-500">/</span>
          <span className="font-medium text-ink-700">{t('nav.dashboard')}</span>
        </nav>
        <div className="ms-auto flex items-center gap-3">
          <Chip>
            <span className="h-1.5 w-1.5 rounded-full bg-teal-500" />
            {t('dash.online')}
          </Chip>
          <Chip>
            <span className="text-amber-500">&#9788;</span>
            {shift}
          </Chip>
          <Chip>{t('dash.doctorsCount', { count: stats.activeDoctors })}</Chip>
          <Chip>{t('dash.seenTodayCount', { count: stats.seenToday })}</Chip>
          <QuickActions />
        </div>
      </div>

      {/* A facility with no doctors has nothing to show, so the reference app
          replaces the whole dashboard body with a single empty state. */}
      {stats.activeDoctors === 0 ? (
        <div className="px-8 pb-10" data-tour="dashboard-empty">
          {/* Matches the reference exactly: the mark and the words, nothing
              more. Guidance for what to do next lives in the onboarding
              layer, not baked into the page. */}
          <EmptyState variant="document" title={t('common.noDataFound')} />
        </div>
      ) : (
      <div className="px-8 pb-10">
        <div className="mb-6">
          <h1 className="text-[28px] font-bold tracking-tight text-ink-900">
            {greeting}, {admin.displayName || admin.fullName} <span className="align-middle">&#128075;</span>
          </h1>
          <div className="mt-2 flex items-center gap-3">
            <p className="text-[13.5px] text-ink-600">{t('dash.subtitle')}</p>
            <span className="inline-flex items-center gap-1.5 rounded-md bg-teal-50 px-2.5 py-1 font-mono text-[12.5px] text-teal-700">
              <Clock size={12} />
              {dateLabel} &#183; {timeLabel}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-[1fr_288px] gap-6">
          {/* Doctor session cards */}
          <div
            className={cx('gap-6', onDutyDoctors.length > 0 ? 'grid grid-cols-3 items-start' : '')}
            data-tour="dashboard-doctors"
          >
            {/* Doctors exist but none of them work today, so there is no
                session to show -- said plainly instead of an empty grid. */}
            {onDutyDoctors.length === 0 ? (
              <Card className="py-4">
                <EmptyState title={t('dash.noDoctorsOnShift')} />
              </Card>
            ) : null}
            {onDutyDoctors.map((d) => (
              <DoctorSessionCard
                key={d.id}
                doctor={d}
                queue={queueFor(d.id)}
                onCall={callQueueEntry}
                onRemove={removeQueueEntry}
              />
            ))}
          </div>

          {/* Right rail */}
          <div className="space-y-6" data-tour="dashboard-rail">
            <Card data-tour="dashboard-pulse">
              <div className="flex items-center gap-2 border-b border-line px-5 py-4">
                <TrendingUp size={15} className="text-teal-600" />
                <h2 className="text-[14.5px] font-bold text-ink-900">{t('dash.todaysPulse')}</h2>
              </div>
              <div className="grid grid-cols-2 divide-x divide-y divide-line">
                <PulseStat label={t('dash.seenToday')} value={stats.seenToday} />
                <PulseStat label={t('dash.waiting')} value={stats.waiting} />
                <PulseStat label={t('dash.upcoming')} value={stats.upcoming} />
                <PulseStat
                  label={t('dash.avgWait')}
                  value={stats.avgWait}
                  suffix={t('dash.minuteSuffix')}
                />
              </div>
            </Card>

            <Card data-tour="dashboard-expected">
              <div className="flex items-center gap-2 border-b border-line px-5 py-4">
                <CalendarDays size={15} className="text-teal-600" />
                <h2 className="text-[14.5px] font-bold text-ink-900">{t('dash.expectedToday')}</h2>
                {stats.expectedToday.length > 0 ? (
                  <span className="text-[13px] text-ink-600">{stats.expectedToday.length}</span>
                ) : null}
              </div>
              {stats.expectedToday.length === 0 ? (
                <div className="flex h-[150px] items-center justify-center px-5">
                  <p className="text-[13px] text-ink-600">{t('dash.noAppointmentsToday')}</p>
                </div>
              ) : (
                <div className="divide-y divide-line">
                  {stats.expectedToday.map((a) => (
                    <div key={a.id} className="flex items-start gap-3 px-4 py-3">
                      <span className="emed-ltr mt-0.5 shrink-0 rounded bg-[#F1F4F5] px-1.5 py-1 font-mono text-[11.5px] text-ink-700">
                        {a.time.replace(/\s?(AM|PM)$/i, '')}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[13px] font-bold text-ink-900">{a.patientName}</p>
                        <p className="truncate text-[11.5px] text-ink-600">
                          {getDoctor(a.doctorId)?.fullName || t('dash.unassigned')}
                        </p>
                        <p className="mt-1 text-[11.5px]">
                          <span className="text-teal-700">{tv(a.consultationType)}</span>
                          <span className="text-ink-500">
                            {' · '}
                            {Number(getDoctor(a.doctorId)?.followUpFee || 0).toFixed(2)}{' '}
                            {t('dash.currency')}
                          </span>
                        </p>
                      </div>
                      <span className="mt-0.5 shrink-0 rounded-md border border-line p-1 text-ink-500">
                        <Check size={13} />
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </Card>

            <Card data-tour="dashboard-alerts">
              <div className="flex items-center gap-2 border-b border-line px-5 py-4">
                <CircleAlert size={15} className="text-teal-600" />
                <h2 className="text-[14.5px] font-bold text-ink-900">{t('dash.needsAttention')}</h2>
                <span className="text-[13px] text-ink-600">{alerts.length}</span>
              </div>
              <div className="space-y-3 p-4">
                {alerts.map((a) => (
                  <div
                    key={a.id}
                    className={cx('rounded-e border-s-[3px] bg-[#F8FAFB] px-4 py-3', toneBorder[a.tone])}
                  >
                    <p className="text-[13px] font-semibold text-ink-900">{a.title}</p>
                    <p className="mt-0.5 text-[12px] text-ink-600">{a.detail}</p>
                    <p className="mt-1.5 font-mono text-[11px] text-ink-500">{a.time}</p>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </div>
      </div>
      )}
    </>
  )
}
