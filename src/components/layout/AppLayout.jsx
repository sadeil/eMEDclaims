import { useEffect } from 'react'
import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import { Info } from 'lucide-react'
import Sidebar from './Sidebar'
import Topbar from './Topbar'
import WalkInDrawer from '../walkin/WalkInDrawer'
import { useApp } from '../../store/AppStore'
import { useLang } from '../../i18n/LanguageProvider'

export default function AppLayout() {
  const { toast, walkIn, openWalkIn } = useApp()
  const { t } = useLang()
  const navigate = useNavigate()
  // Pages with a pinned save bar lift the toast clear of it.
  const hasSaveBar = useLocation().pathname.startsWith('/clinic/edit')

  // The quick-action buttons advertise these shortcuts, so they have to work.
  useEffect(() => {
    const onKey = (e) => {
      if (!(e.metaKey || e.ctrlKey) || e.altKey || e.shiftKey) return
      const key = e.key.toLowerCase()
      if (key === 'q') {
        e.preventDefault()
        if (!walkIn.open) openWalkIn()
      }
      if (key === 'p') {
        e.preventDefault()
        navigate('/appointments/add')
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [walkIn.open, openWalkIn, navigate])

  return (
    <div className="min-h-full bg-page">
      <Sidebar />
      <div className="ms-[250px] min-h-full">
        <Topbar />
        <Outlet />
      </div>

      <WalkInDrawer />

      {/* Makes clear which actions are simulated rather than persisted anywhere */}
      {toast ? (
        <div
          className={`fixed ${hasSaveBar ? 'bottom-24' : 'bottom-6'} left-1/2 z-[90] flex -translate-x-1/2 items-center gap-2.5 rounded-lg border border-line bg-white px-4 py-3 text-[13px] text-ink-800 shadow-tooltip`}
        >
          <Info size={16} className="text-teal-600" />
          <span>{toast.message}</span>
          <span className="rounded bg-gray-100 px-1.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-ink-600">
            {t('common.prototype')}
          </span>
        </div>
      ) : null}
    </div>
  )
}
