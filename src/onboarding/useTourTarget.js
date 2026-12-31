import { useEffect, useRef, useState } from 'react'

const PAD = 6

const measure = (el) => {
  const r = el.getBoundingClientRect()
  return {
    top: r.top - PAD,
    left: r.left - PAD,
    width: r.width + PAD * 2,
    height: r.height + PAD * 2,
    bottom: r.bottom + PAD,
    right: r.right + PAD,
  }
}

const same = (a, b) =>
  !!a &&
  !!b &&
  Math.abs(a.top - b.top) < 0.5 &&
  Math.abs(a.left - b.left) < 0.5 &&
  Math.abs(a.width - b.width) < 0.5 &&
  Math.abs(a.height - b.height) < 0.5

/**
 * Waits for a target element to mount, scrolls it into view, and keeps its
 * bounding rect in sync.
 *
 * Tracking is a per-frame re-measure rather than scroll/resize listeners,
 * because the spotlight has to follow the target through changes those events
 * never fire for: switching language flips the whole page to RTL and moves
 * every anchor across the viewport, and the Arabic webfont swapping in reflows
 * it again a moment later. Comparing before setting state keeps this to one
 * `getBoundingClientRect` per frame with no re-render unless the box moved.
 *
 * Returns { rect, ready, missing }:
 *  - ready   -> element found and measured
 *  - missing -> gave up after `timeout` (the tour then centres the tooltip)
 */
export default function useTourTarget(selector, { enabled = true, timeout = 2500 } = {}) {
  const [state, setState] = useState({ rect: null, ready: false, missing: false })
  // Read inside the frame loop without making it a dependency.
  const latest = useRef(state)
  latest.current = state

  useEffect(() => {
    if (!enabled || !selector) {
      setState({ rect: null, ready: false, missing: false })
      return undefined
    }

    let raf = 0
    let cancelled = false
    const startedAt = performance.now()
    let element = null
    let scrolled = false

    // Giving up has to be frame-independent: requestAnimationFrame is throttled
    // hard in background tabs and embedded views, so a rAF-driven deadline can
    // stall for seconds. The timer decides when to give up; the frame loop only
    // does the measuring.
    const giveUp = window.setTimeout(() => {
      if (cancelled || element) return
      setState({ rect: null, ready: false, missing: true })
    }, timeout)

    const tick = () => {
      if (cancelled) return
      raf = requestAnimationFrame(tick)

      // Re-query whenever the element we held has been unmounted (a route
      // change, a modal closing) so the spotlight recovers by itself.
      if (!element || !document.contains(element)) {
        element = document.querySelector(selector)
        scrolled = false
      }

      if (!element) {
        if (!latest.current.missing && performance.now() - startedAt > timeout) {
          setState({ rect: null, ready: false, missing: true })
        }
        return
      }

      if (!scrolled) {
        scrolled = true
        const r = element.getBoundingClientRect()
        if (r.top < 80 || r.bottom > window.innerHeight - 80) {
          element.scrollIntoView({ block: 'center', inline: 'nearest' })
        }
        // Measure on the next frame so the scroll position has settled.
        return
      }

      const rect = measure(element)
      const prev = latest.current
      if (!prev.ready || prev.missing || !same(prev.rect, rect)) {
        setState({ rect, ready: true, missing: false })
      }
    }

    raf = requestAnimationFrame(tick)
    return () => {
      cancelled = true
      cancelAnimationFrame(raf)
      window.clearTimeout(giveUp)
    }
  }, [selector, enabled, timeout])

  return state
}
