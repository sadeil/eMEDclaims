import { Check, ChevronDown, ChevronUp, X } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { Button, cx } from '../components/ui/Primitives'
import { useLang } from '../i18n/LanguageProvider'
import { useOnboarding } from './OnboardingProvider'

/**
 * The setup half of onboarding: real work, offered rather than forced.
 *
 * It only appears while something is still outstanding, it ticks itself off
 * from live state, and each action navigates to the right place instead of
 * opening a form on the administrator's behalf.
 */
export default function SetupChecklist() {
  const navigate = useNavigate()
  const { t } = useLang()
  const { status, setup, checklistOpen, setChecklistOpen, checklistDismissed, dismissChecklist } =
    useOnboarding()

  // Never compete with the welcome dialog, the tour or the completion card.
  const busy = status === 'welcome' || status === 'running' || status === 'done'
  if (busy || checklistDismissed || setup.allDone) return null

  return (
    <div className="fixed bottom-6 end-6 z-[55] w-[352px] rounded-xl border border-line bg-white shadow-tooltip">
      <div className="flex items-center gap-2 px-4 py-3">
        <button
          type="button"
          onClick={() => setChecklistOpen(!checklistOpen)}
          aria-expanded={checklistOpen}
          className="flex flex-1 items-center gap-2 text-start"
        >
          <span className="text-[13.5px] font-bold text-ink-900">{t('setup.title')}</span>
          <span className="rounded-full bg-teal-50 px-2 py-0.5 text-[11.5px] font-semibold text-teal-700">
            {setup.doneCount}/{setup.total}
          </span>
          <span className="ms-auto text-ink-500">
            {checklistOpen ? <ChevronDown size={16} /> : <ChevronUp size={16} />}
          </span>
        </button>
        <button
          type="button"
          onClick={dismissChecklist}
          aria-label={t('setup.hide')}
          className="rounded p-1 text-ink-500 hover:bg-gray-100 hover:text-ink-800"
        >
          <X size={15} />
        </button>
      </div>

      {checklistOpen ? (
        <div className="border-t border-line">
          {setup.tasks.map((task) => (
            <div
              key={task.id}
              className={cx('flex gap-3 px-4 py-3', !task.done && 'border-b border-line last:border-0')}
            >
              <span
                className={cx(
                  'mt-0.5 flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full border',
                  task.done ? 'border-transparent bg-teal-600' : 'border-gray-300 bg-white',
                )}
              >
                {task.done ? <Check size={11} strokeWidth={3.5} className="text-white" /> : null}
              </span>

              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <p
                    className={cx(
                      'text-[13px] font-semibold',
                      task.done ? 'text-ink-500 line-through' : 'text-ink-900',
                    )}
                  >
                    {task.title}
                  </p>
                  {task.optional && !task.done ? (
                    <span className="rounded-full bg-gray-100 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-ink-600">
                      {t('common.optional')}
                    </span>
                  ) : null}
                </div>

                {!task.done ? (
                  <>
                    <p className="mt-1 text-[12.5px] leading-relaxed text-ink-600">{task.detail}</p>
                    <div className="mt-2 flex items-center gap-3">
                      {task.action && !task.blocked ? (
                        <Button
                          variant="outline"
                          onClick={() => navigate(task.action.to)}
                          className="px-2.5 py-1.5 text-[12.5px]"
                        >
                          {task.action.label}
                        </Button>
                      ) : null}
                      {task.status ? (
                        <span className="text-[12px] text-ink-500">{task.status}</span>
                      ) : null}
                    </div>
                  </>
                ) : task.status ? (
                  <p className="mt-0.5 text-[12px] text-ink-500">{task.status}</p>
                ) : null}
              </div>
            </div>
          ))}
        </div>
      ) : null}
    </div>
  )
}
