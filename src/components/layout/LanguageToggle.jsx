import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useLang } from '../../i18n/LanguageProvider'
import { useOnboarding } from '../../onboarding/OnboardingProvider'
import { cx } from '../ui/Primitives'

/**
 * EN / ع switch.
 *
 * Switching language must work *during* a tour run -- that is the whole point
 * of keeping the current stop across a switch -- but the tour dims and blocks
 * everything outside its spotlight, and its tooltip can land on top of the top
 * bar. The top bar is a stacking context of its own, so a z-index alone cannot
 * lift a control out of it.
 *
 * While a run is in progress the control is therefore portalled to the body and
 * pinned over the spot it occupies in the bar. It looks identical and does not
 * move; it is simply no longer underneath the overlay. Everything else in the
 * top bar stays dimmed and unclickable, so the tour's focus is unchanged.
 */
export default function LanguageToggle() {
  const { t, lang, setLang } = useLang()
  const { status } = useOnboarding()
  const slotRef = useRef(null)
  const [box, setBox] = useState(null)

  // Lifted for the running tour only. The welcome and completion dialogs are
  // modal by intent, and the tour has not started (or has finished) there.
  const lifted = status === 'running'

  const measure = useCallback(() => {
    const el = slotRef.current
    if (!el) return
    const r = el.getBoundingClientRect()
    setBox({ top: r.top, left: r.left, width: r.width, height: r.height })
  }, [])

  useLayoutEffect(() => {
    if (!lifted) {
      setBox(null)
      return undefined
    }
    measure()
    window.addEventListener('resize', measure)
    window.addEventListener('scroll', measure, true)
    return () => {
      window.removeEventListener('resize', measure)
      window.removeEventListener('scroll', measure, true)
    }
  }, [lifted, measure])

  // Switching language re-flows the bar, so the pinned copy re-measures with it.
  useEffect(() => {
    if (lifted) measure()
  }, [lang, lifted, measure])

  const button = (code, label) => (
    <button
      type="button"
      onClick={() => setLang(code)}
      aria-pressed={lang === code}
      title={t(code === 'ar' ? 'topbar.switchToArabic' : 'topbar.switchToEnglish')}
      className={cx(
        'px-3.5 py-2 text-[12.5px]',
        lang === code
          ? 'bg-teal-600 font-semibold text-white'
          : 'font-medium text-ink-600 hover:bg-gray-50',
      )}
    >
      {label}
    </button>
  )

  const control = (
    <div className="flex items-center overflow-hidden rounded-lg border border-line bg-white">
      {button('en', 'EN')}
      {button('ar', 'ع')}
    </div>
  )

  return (
    <>
      {/* Stays in the bar so the row keeps its layout either way. */}
      <div ref={slotRef} className={lifted ? 'invisible' : undefined}>
        {control}
      </div>

      {lifted && box
        ? createPortal(
            <div
              className="fixed z-[78]"
              style={{ top: box.top, left: box.left, width: box.width, height: box.height }}
            >
              {control}
            </div>,
            document.body,
          )
        : null}
    </>
  )
}
