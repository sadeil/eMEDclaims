/**
 * The empty states a freshly created facility shows before anything exists.
 * Transcribed from the reference captures of a brand-new account:
 *   - tables show a tray outline above "No data"
 *   - the Dashboard shows a document-with-comment mark above "No data found"
 */

function TrayMark() {
  return (
    <svg width="64" height="41" viewBox="0 0 64 41" fill="none" aria-hidden="true">
      <ellipse cx="32" cy="33" rx="28" ry="6" fill="#F3F5F6" />
      <path
        d="M54 12.9 44.6 1.7c-.4-.7-1.1-1.2-1.8-1.2H21.2c-.7 0-1.4.5-1.8 1.2L10 12.9V22h44v-9.1Z"
        stroke="#DCE2E4"
        strokeWidth="1.4"
        fill="#FFFFFF"
      />
      <path
        d="M41 16c0-1.6 1-2.9 2.2-2.9H54v17.4c0 2-1.3 3.6-2.9 3.6H12.9c-1.6 0-2.9-1.6-2.9-3.6V13.1h10.8c1.2 0 2.2 1.3 2.2 2.9 0 1.6 1 2.9 2.2 2.9h13.6c1.2 0 2.2-1.3 2.2-2.9Z"
        stroke="#DCE2E4"
        strokeWidth="1.4"
        fill="#FAFBFB"
      />
    </svg>
  )
}

function DocumentMark() {
  return (
    <svg width="96" height="84" viewBox="0 0 96 84" fill="none" aria-hidden="true">
      {/* comment bubble */}
      <path
        d="M66 4h18a5 5 0 0 1 5 5v11a5 5 0 0 1-5 5h-5l-5 6-1-6h-7a5 5 0 0 1-5-5V9a5 5 0 0 1 5-5Z"
        fill="#EDF1F2"
      />
      <circle cx="71.5" cy="14.5" r="1.6" fill="#C2CCD0" />
      <circle cx="77" cy="14.5" r="1.6" fill="#C2CCD0" />
      <circle cx="82.5" cy="14.5" r="1.6" fill="#C2CCD0" />
      {/* page */}
      <path d="M18 20h40l14 14v36a4 4 0 0 1-4 4H18a4 4 0 0 1-4-4V24a4 4 0 0 1 4-4Z" fill="#E4EAEC" />
      <path d="M58 20l14 14H62a4 4 0 0 1-4-4V20Z" fill="#D2DADD" />
      <rect x="24" y="44" width="30" height="4" rx="2" fill="#F3F6F7" />
      <rect x="24" y="54" width="22" height="4" rx="2" fill="#F3F6F7" />
      {/* shelf */}
      <rect x="6" y="74" width="84" height="6" rx="3" fill="#EDF1F2" />
    </svg>
  )
}

export default function EmptyState({ variant = 'tray', title, detail, action, className = '' }) {
  return (
    <div className={`flex flex-col items-center justify-center py-16 ${className}`}>
      {variant === 'document' ? <DocumentMark /> : <TrayMark />}
      <p className="mt-4 text-[13.5px] text-ink-500">{title}</p>
      {detail ? (
        <p className="mt-1.5 max-w-[360px] text-center text-[12.5px] leading-relaxed text-ink-500">
          {detail}
        </p>
      ) : null}
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  )
}
