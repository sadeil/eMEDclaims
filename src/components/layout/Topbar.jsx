import { useEffect, useRef, useState } from 'react'
import { Bell, HelpCircle, Search } from 'lucide-react'
import { resetAppState, useApp } from '../../store/AppStore'
import { useLang } from '../../i18n/LanguageProvider'
import { useOnboarding } from '../../onboarding/OnboardingProvider'
import LanguageToggle from './LanguageToggle'

export default function Topbar() {
  const { admin } = useApp()
  const { t, tv } = useLang()
  const { restart, showChecklist, setup, jumpToCurrentPage, hasStopForThisPage } = useOnboarding()
  const [menuOpen, setMenuOpen] = useState(false)
  const menuRef = useRef(null)

  useEffect(() => {
    if (!menuOpen) return undefined
    const onDown = (e) => {
      if (!menuRef.current?.contains(e.target)) setMenuOpen(false)
    }
    const onKey = (e) => {
      if (e.key === 'Escape') setMenuOpen(false)
    }
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [menuOpen])

  return (
    <header className="sticky top-0 z-30 bg-page/95 backdrop-blur">
      <div className="flex items-center gap-4 px-8 py-4">
        {/* Patient search */}
        <div className="relative w-[520px] max-w-[45vw]">
          <Search size={16} className="absolute start-3.5 top-1/2 -translate-y-1/2 text-ink-500" />
          <input
            type="text"
            placeholder={t('topbar.searchPlaceholder')}
            className="w-full rounded-lg border border-line bg-white py-2.5 pe-14 ps-10 text-[13.5px] placeholder:text-ink-500 focus:border-teal-400 focus:outline-none focus:ring-2 focus:ring-teal-100"
          />
          <span className="emed-ltr absolute end-3 top-1/2 -translate-y-1/2 text-[12px] font-medium text-ink-500">
            &#8984;K
          </span>
        </div>

        <div className="ms-auto flex items-center gap-3">
          {/* Switching only swaps the dictionary and the page direction -- no
              state below is reset, so an onboarding run in progress stays on
              exactly the stop it was showing. */}
          <LanguageToggle />

          {/* Guidance is always reachable, never forced back on the user */}
          <div className="relative" ref={menuRef}>
            <button
              type="button"
              data-tour="restart-tour"
              onClick={() => setMenuOpen((o) => !o)}
              aria-haspopup="menu"
              aria-expanded={menuOpen}
              title={t('topbar.help')}
              className="relative rounded-lg border border-line bg-white p-2.5 text-ink-600 hover:bg-gray-50 hover:text-teal-700"
            >
              <HelpCircle size={17} />
            </button>

            {menuOpen ? (
              <div
                role="menu"
                className="absolute end-0 top-full z-50 mt-2 w-[228px] overflow-hidden rounded-lg border border-line bg-white py-1 shadow-tooltip"
              >
                <button
                  type="button"
                  role="menuitem"
                  disabled={!hasStopForThisPage}
                  onClick={() => {
                    setMenuOpen(false)
                    jumpToCurrentPage()
                  }}
                  className="block w-full px-4 py-2.5 text-start text-[13px] text-ink-800 hover:bg-gray-50 disabled:cursor-not-allowed disabled:text-ink-500 disabled:hover:bg-white"
                >
                  {hasStopForThisPage ? t('topbar.tourThisPage') : t('topbar.noTourHere')}
                </button>
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setMenuOpen(false)
                    restart()
                  }}
                  className="block w-full px-4 py-2.5 text-start text-[13px] text-ink-800 hover:bg-gray-50"
                >
                  {t('topbar.takeTourAgain')}
                </button>
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setMenuOpen(false)
                    resetAppState()
                    window.location.reload()
                  }}
                  className="block w-full border-t border-line px-4 py-2.5 text-start text-[13px] text-ink-800 hover:bg-gray-50"
                >
                  {t('topbar.resetFacility')}
                </button>
                <button
                  type="button"
                  role="menuitem"
                  disabled={setup.allDone}
                  onClick={() => {
                    setMenuOpen(false)
                    showChecklist()
                  }}
                  className="block w-full px-4 py-2.5 text-start text-[13px] text-ink-800 hover:bg-gray-50 disabled:cursor-not-allowed disabled:text-ink-500 disabled:hover:bg-white"
                >
                  {setup.allDone ? t('topbar.setupComplete') : t('topbar.showSetupList')}
                </button>
              </div>
            ) : null}
          </div>

          <button
            type="button"
            aria-label={t('topbar.notifications')}
            className="relative p-1 text-ink-600 hover:text-ink-800"
          >
            <Bell size={18} />
            <span className="absolute end-0.5 top-0.5 h-1.5 w-1.5 rounded-full bg-red-500" />
          </button>

          <div className="flex items-center gap-2.5 ps-1">
            <div className="flex h-[34px] w-[34px] items-center justify-center rounded-lg bg-teal-600 text-[14px] font-semibold text-white">
              {admin.firstName[0]}
            </div>
            <div className="leading-tight">
              <p className="text-[13.5px] font-semibold text-ink-900">{admin.fullName}</p>
              <p className="text-[11.5px] text-ink-600">{tv(admin.role)}</p>
            </div>
          </div>
        </div>
      </div>
    </header>
  )
}
