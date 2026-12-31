import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { X } from 'lucide-react'
import { Button, cx } from '../components/ui/Primitives'
import { useLang } from '../i18n/LanguageProvider'

const WIDTH = 368
const GAP = 14
const MARGIN = 16

/** The side a stop asks for, mirrored when the page reads right-to-left. */
const mirror = (placement, isRtl) => {
  if (!isRtl) return placement
  if (placement === 'right') return 'left'
  if (placement === 'left') return 'right'
  return placement
}

/**
 * Picks the first placement that fits, then clamps into the viewport.
 *
 * Coordinates stay physical (left/top) because that is what
 * `getBoundingClientRect` reports in both directions. Only the *preference*
 * is mirrored: a stop that wants to sit beside its target should end up on
 * the outward side in either direction, so "right" in the step definition
 * means "right of the target" in English and "left of the target" in Arabic.
 * The fallback order is mirrored with it, so a tooltip that cannot fit on the
 * preferred side tries the reading-order-appropriate side next.
 */
function resolvePosition(rect, size, preferred, isRtl) {
  const vw = window.innerWidth
  const vh = window.innerHeight

  if (!rect) {
    return {
      top: Math.max(MARGIN, vh / 2 - size.height / 2),
      left: Math.max(MARGIN, vw / 2 - WIDTH / 2),
      placement: 'center',
    }
  }

  const outward = isRtl ? 'left' : 'right'
  const inward = isRtl ? 'right' : 'left'

  const order = [mirror(preferred, isRtl), outward, 'bottom', inward, 'top'].filter(
    (p, i, a) => p && a.indexOf(p) === i,
  )

  const candidates = {
    right: { left: rect.left + rect.width + GAP, top: rect.top + rect.height / 2 - size.height / 2 },
    left: { left: rect.left - WIDTH - GAP, top: rect.top + rect.height / 2 - size.height / 2 },
    bottom: { left: rect.left + rect.width / 2 - WIDTH / 2, top: rect.top + rect.height + GAP },
    top: { left: rect.left + rect.width / 2 - WIDTH / 2, top: rect.top - size.height - GAP },
  }

  const fits = (c) =>
    c.left >= MARGIN && c.left + WIDTH <= vw - MARGIN && c.top >= MARGIN && c.top + size.height <= vh - MARGIN

  // How much of the spotlight this placement would cover. A tooltip sitting on
  // top of the thing it is pointing at defeats the whole purpose, so overlap is
  // only accepted when nothing else works.
  const overlap = (c) => {
    const w = Math.max(0, Math.min(c.left + WIDTH, rect.left + rect.width) - Math.max(c.left, rect.left))
    const h = Math.max(0, Math.min(c.top + size.height, rect.top + rect.height) - Math.max(c.top, rect.top))
    return w * h
  }

  let placement =
    order.find((p) => fits(candidates[p]) && overlap(candidates[p]) === 0) ||
    order.find((p) => fits(candidates[p]))
  if (!placement) {
    // Nothing fits cleanly: take whichever hides the least of the target.
    placement = [...order].sort((a, b) => overlap(candidates[a]) - overlap(candidates[b]))[0]
  }

  const c = candidates[placement]
  return {
    placement,
    left: Math.min(Math.max(c.left, MARGIN), Math.max(MARGIN, vw - WIDTH - MARGIN)),
    top: Math.min(Math.max(c.top, MARGIN), Math.max(MARGIN, vh - size.height - MARGIN)),
  }
}

export default function TourTooltip({
  rect,
  placement = 'right',
  title,
  body,
  note,
  stepNumber,
  totalSteps,
  optional,
  buttons,
  onSkip,
}) {
  const { t, isRtl } = useLang()
  const ref = useRef(null)
  const [size, setSize] = useState({ width: WIDTH, height: 210 })
  const [pos, setPos] = useState(() => resolvePosition(rect, size, placement, isRtl))

  useLayoutEffect(() => {
    if (!ref.current) return
    const h = ref.current.offsetHeight
    if (Math.abs(h - size.height) > 1) setSize({ width: WIDTH, height: h })
  })

  useLayoutEffect(() => {
    setPos(resolvePosition(rect, size, placement, isRtl))
  }, [rect, size, placement, isRtl])

  // Move focus into the tooltip whenever the step changes, and wire up
  // keyboard navigation for the whole tour.
  useEffect(() => {
    ref.current?.focus()
  }, [title])

  const onKeyDown = (e) => {
    if (e.key === 'Escape') {
      e.preventDefault()
      onSkip()
      return
    }
    const primary = buttons.find((b) => b.variant !== 'outline' && !b.isSkip)
    const back = buttons.find((b) => b.isBack)
    // Arrow keys follow the reading direction: forward is whichever arrow
    // points the way the text runs.
    const forwardKey = isRtl ? 'ArrowLeft' : 'ArrowRight'
    const backKey = isRtl ? 'ArrowRight' : 'ArrowLeft'
    if ((e.key === forwardKey || e.key === 'Enter') && primary && e.target === ref.current) {
      e.preventDefault()
      primary.onClick()
    }
    if (e.key === backKey && back && e.target === ref.current) {
      e.preventDefault()
      back.onClick()
    }
  }

  const progress = Math.round((stepNumber / totalSteps) * 100)

  return (
    <div
      ref={ref}
      role="dialog"
      aria-modal="false"
      aria-label={title}
      tabIndex={-1}
      onKeyDown={onKeyDown}
      className="fixed z-[75] rounded-xl border border-line bg-white shadow-tooltip focus:outline-none"
      style={{ top: pos.top, left: pos.left, width: WIDTH }}
    >
      <div className="px-5 pb-4 pt-4">
        <div className="mb-2.5 flex items-center gap-2">
          <span className="text-[11.5px] font-semibold uppercase tracking-[0.08em] text-teal-700">
            {t('tour.stepOf', { step: stepNumber, total: totalSteps })}
          </span>
          {optional ? (
            <span className="rounded-full bg-gray-100 px-2 py-0.5 text-[10.5px] font-semibold uppercase tracking-wide text-ink-600">
              {t('common.optional')}
            </span>
          ) : null}
          <button
            type="button"
            onClick={onSkip}
            aria-label={t('tour.closeTour')}
            className="-me-1 ms-auto rounded p-1 text-ink-500 hover:bg-gray-100 hover:text-ink-800"
          >
            <X size={15} />
          </button>
        </div>

        <h3 className="text-[16px] font-bold leading-snug text-ink-900">{title}</h3>
        <p className="mt-2 text-[13.5px] leading-relaxed text-ink-700">{body}</p>
        {note ? (
          <p className="mt-2.5 rounded-lg bg-teal-50 px-3 py-2 text-[12.5px] leading-relaxed text-teal-800">
            {note}
          </p>
        ) : null}

        {/* The progress bar fills from the start edge, so it grows leftward in
            Arabic the same way the text runs. */}
        <div className="mt-3 h-1 w-full overflow-hidden rounded-full bg-gray-100">
          <div className="h-full rounded-full bg-teal-600" style={{ width: `${progress}%` }} />
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 border-t border-line px-5 py-3">
        {buttons.map((b) => (
          <Button
            key={b.label}
            variant={b.variant || 'primary'}
            onClick={b.onClick}
            className={cx('px-3 py-2 text-[13px]', b.isSkip && 'ms-auto border-transparent px-2 text-ink-600')}
          >
            {b.label}
          </Button>
        ))}
      </div>
    </div>
  )
}
