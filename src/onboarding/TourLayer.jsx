import { Activity, Compass } from 'lucide-react'
import { Button } from '../components/ui/Primitives'
import { useLang } from '../i18n/LanguageProvider'
import { useOnboarding } from './OnboardingProvider'
import SetupChecklist from './SetupChecklist'
import Spotlight from './Spotlight'
import TourTooltip from './TourTooltip'
import useTourTarget from './useTourTarget'

/* ---------------------------------------------------------------- Welcome */

/**
 * Shown on every load, so the tour is always one click away. It sets the
 * mental model in a sentence and asks whether they want the walkthrough now.
 */
function WelcomeScreen({ onStart, onSkip, adminName, stopCount }) {
  const { t } = useLang()

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center bg-[#0B2620]/55 p-6">
      <div
        role="dialog"
        aria-modal="true"
        aria-label={t('tour.welcomeAria')}
        className="w-full max-w-[520px] rounded-xl border border-line bg-white px-9 py-9 shadow-modal"
      >
        <div className="mb-6 flex h-[46px] w-[46px] items-center justify-center rounded-xl bg-[#12A594]">
          <Activity size={24} className="text-white" strokeWidth={2.4} />
        </div>

        <h1 className="text-[26px] font-bold leading-tight tracking-tight text-ink-900">
          {t('tour.welcomeTitle', { name: adminName })}
        </h1>
        <p className="mt-3 text-[14.5px] leading-relaxed text-ink-700">{t('tour.welcomeBody1')}</p>
        <p className="mt-3 text-[14.5px] leading-relaxed text-ink-700">
          {t('tour.welcomeBody2', { count: stopCount })}
        </p>

        <div className="mt-7 flex items-center gap-3">
          <Button onClick={onStart} className="px-5">
            {t('tour.showMeAround')}
          </Button>
          <Button variant="outline" onClick={onSkip} className="px-5">
            {t('tour.exploreAlone')}
          </Button>
        </div>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------- Completion */

/** Brief, and hands off to the setup list rather than declaring victory. */
function CompletionScreen({ onClose, setup }) {
  const { t } = useLang()
  const remaining = setup.tasks.filter((task) => !task.done)

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center bg-[#0B2620]/55 p-6">
      <div
        role="dialog"
        aria-modal="true"
        aria-label={t('tour.completeAria')}
        className="w-full max-w-[460px] rounded-xl border border-line bg-white px-8 py-8 shadow-modal"
      >
        <h1 className="text-[21px] font-bold tracking-tight text-ink-900">{t('tour.completeTitle')}</h1>

        {remaining.length > 0 ? (
          <>
            <p className="mt-3 text-[14px] leading-relaxed text-ink-700">
              {remaining.length === 1
                ? t('tour.remainingOne')
                : t('tour.remainingMany', { count: remaining.length })}
            </p>
            <ul className="mt-3 space-y-1.5">
              {remaining.map((task) => (
                <li key={task.id} className="flex items-baseline gap-2 text-[13.5px] text-ink-700">
                  <span className="text-ink-500">&middot;</span>
                  {task.title}
                  {task.optional ? (
                    <span className="text-[12px] text-ink-500">({t('common.optional')})</span>
                  ) : null}
                </li>
              ))}
            </ul>
            <p className="mt-4 text-[12.5px] leading-relaxed text-ink-600">{t('tour.remainingWhere')}</p>
          </>
        ) : (
          <p className="mt-3 text-[14px] leading-relaxed text-ink-700">{t('tour.allReady')}</p>
        )}

        <p className="mt-4 text-[12.5px] leading-relaxed text-ink-500">{t('tour.helpHint')}</p>

        <div className="mt-6">
          <Button onClick={onClose} className="px-5">
            {t('tour.gotIt')}
          </Button>
        </div>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------- Off track */

function OffTrackCard({ onReturn, onEnd, step }) {
  const { t } = useLang()

  return (
    <div className="fixed bottom-6 left-1/2 z-[75] w-[360px] -translate-x-1/2 rounded-xl border border-line bg-white px-5 py-4 shadow-tooltip">
      <div className="flex items-center gap-2">
        <Compass size={15} className="text-teal-600" />
        <p className="text-[13px] font-bold text-ink-900">{t('tour.pausedTitle')}</p>
        <span className="ms-auto text-[11.5px] font-semibold uppercase tracking-wide text-teal-700">
          {t('tour.progressOf', { step: step.step, total: step.total })}
        </span>
      </div>
      <p className="mt-2 text-[13px] leading-relaxed text-ink-700">{t('tour.pausedBody')}</p>
      <div className="mt-3.5 flex gap-2">
        <Button onClick={onReturn} className="px-3 py-2 text-[13px]">
          {t('tour.pickBackUp')}
        </Button>
        <Button variant="outline" onClick={onEnd} className="px-3 py-2 text-[13px]">
          {t('tour.endTour')}
        </Button>
      </div>
    </div>
  )
}

/* --------------------------------------------------------------- The layer */

export default function TourLayer() {
  const { t } = useLang()
  const {
    admin,
    status,
    step,
    steps,
    setup,
    offTrack,
    beginFromWelcome,
    declineFromWelcome,
    skip,
    next,
    back,
    closeCompletion,
    backToStep,
  } = useOnboarding()

  const active = status === 'running' && !!step && !offTrack
  const { rect, missing } = useTourTarget(step?.target, { enabled: active })

  if (status === 'welcome') {
    return (
      <WelcomeScreen
        adminName={admin.firstName}
        stopCount={steps.length}
        onStart={beginFromWelcome}
        onSkip={declineFromWelcome}
      />
    )
  }

  if (status === 'done') {
    return <CompletionScreen setup={setup} onClose={closeCompletion} />
  }

  if (status === 'running' && offTrack && step) {
    return <OffTrackCard step={step} onReturn={backToStep} onEnd={skip} />
  }

  if (!active) return <SetupChecklist />

  const isLast = step.step >= step.total

  return (
    <>
      <Spotlight rect={missing ? null : rect} />
      <TourTooltip
        rect={missing ? null : rect}
        placement={step.placement}
        title={step.title}
        body={step.body}
        note={step.note}
        stepNumber={step.step}
        totalSteps={step.total}
        onSkip={skip}
        buttons={[
          ...(step.step > 1
            ? [{ label: t('common.back'), variant: 'outline', isBack: true, onClick: back }]
            : []),
          { label: isLast ? t('tour.finish') : t('common.next'), onClick: next },
          { label: t('tour.skip'), variant: 'ghost', isSkip: true, onClick: skip },
        ]}
      />
    </>
  )
}
