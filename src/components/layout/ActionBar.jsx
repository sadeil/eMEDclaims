import { ArrowLeft, ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import QuickActions from './QuickActions'
import { useLang } from '../../i18n/LanguageProvider'

/**
 * Breadcrumb + global quick actions row.
 * The trailing teal arrow only appears on narrower viewports, matching the
 * reference screenshots (absent at ~1920px, present at the zoomed captures).
 * It points the way the text runs, so it flips with direction.
 */
export default function ActionBar({ crumbs = [] }) {
  const { t, isRtl } = useLang()
  const Arrow = isRtl ? ArrowLeft : ArrowRight

  return (
    <div className="flex items-center gap-4 px-8 pb-5">
      <nav className="flex items-center gap-2 text-[13.5px]">
        {crumbs.map((c, i) => (
          <span key={c.label} className="flex items-center gap-2">
            {i > 0 ? <span className="text-ink-500">/</span> : null}
            {c.to ? (
              <Link to={c.to} className="font-medium text-teal-700 hover:underline">
                {c.label}
              </Link>
            ) : (
              <span className="font-medium text-ink-700">{c.label}</span>
            )}
          </span>
        ))}
      </nav>

      <div className="ms-auto flex items-center gap-3">
        <QuickActions />
        <button
          type="button"
          aria-label={t('action.moreQuickActions')}
          className="hidden rounded-lg bg-teal-600 p-2.5 text-white hover:bg-teal-700 max-2xl:inline-flex"
        >
          <Arrow size={16} />
        </button>
      </div>
    </div>
  )
}
