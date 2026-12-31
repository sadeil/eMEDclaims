/**
 * Dims everything except `rect` using four panels, which leaves the target
 * both fully legible and clickable (no SVG mask, no pointer-events juggling).
 * With no rect it falls back to a plain full-screen dim.
 */
export default function Spotlight({ rect, onOverlayClick, insideModal = false }) {
  const panel = 'fixed bg-[#0B2620]/50 z-[60]'
  // A modal draws its own backdrop at z-70, so the dim panels would only
  // double-darken the screen. Keep just the ring, lifted above the modal.
  const ringZ = insideModal ? 'z-[74]' : 'z-[62]'

  if (insideModal) {
    return rect ? (
      <div
        className={`pointer-events-none fixed ${ringZ} rounded-lg ring-2 ring-[#3ED0B8]`}
        style={{ top: rect.top, left: rect.left, width: rect.width, height: rect.height }}
        aria-hidden="true"
      />
    ) : null
  }

  if (!rect) {
    return <div className={`${panel} inset-0`} onClick={onOverlayClick} aria-hidden="true" />
  }

  const { top, left, width, height } = rect
  const bottom = top + height
  const right = left + width

  return (
    <div aria-hidden="true">
      <div className={panel} style={{ top: 0, left: 0, right: 0, height: Math.max(top, 0) }} onClick={onOverlayClick} />
      <div className={panel} style={{ top: bottom, left: 0, right: 0, bottom: 0 }} onClick={onOverlayClick} />
      <div className={panel} style={{ top, left: 0, width: Math.max(left, 0), height }} onClick={onOverlayClick} />
      <div className={panel} style={{ top, left: right, right: 0, height }} onClick={onOverlayClick} />

      {/* Ring around the cut-out. Non-interactive so the target stays clickable. */}
      <div
        className={`pointer-events-none fixed ${ringZ} rounded-lg ring-2 ring-[#3ED0B8] ring-offset-0`}
        style={{ top, left, width, height }}
      />
    </div>
  )
}
