import { NavLink, useLocation } from 'react-router-dom'
import { useState } from 'react'
import {
  Activity,
  Calendar,
  CalendarClock,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Contact,
  FileText,
  LayoutGrid,
  ListChecks,
  Mail,
  PanelLeftClose,
  PanelRightClose,
  Pill,
  Radio,
  Settings,
  Stethoscope,
  TestTube,
  UserRound,
  Users,
} from 'lucide-react'
import { cx } from '../ui/Primitives'
import { useApp } from '../../store/AppStore'
import { useLang } from '../../i18n/LanguageProvider'

const ITEM =
  'group flex items-center gap-3 rounded-lg px-3 py-2.5 text-[13.5px] font-medium transition-colors'

/**
 * The teal bar marking the active item. It sits just outside the nav's own
 * padding on the side the sidebar is attached to, which flips with direction.
 */
const ACTIVE_MARK =
  'absolute -start-3 top-1/2 h-[26px] w-[3px] -translate-y-1/2 rounded-e bg-[#3ED0B8]'

/** `match` overrides NavLink's default matching when a route family needs it. */
function NavItem({ to, icon: Icon, label, tourId, match }) {
  const { pathname } = useLocation()
  const forced = match ? match(pathname) : null
  const resolve = (isActive) => (forced === null ? isActive : forced)

  return (
    <NavLink
      to={to}
      data-tour={tourId}
      className={({ isActive }) =>
        cx(
          ITEM,
          'relative',
          resolve(isActive)
            ? 'bg-sidebar-active text-white'
            : 'text-sidebar-text/90 hover:bg-sidebar-hover hover:text-white',
        )
      }
    >
      {({ isActive: rawActive }) => {
        const isActive = resolve(rawActive)
        return (
          <>
            {isActive ? <span className={ACTIVE_MARK} /> : null}
            <Icon size={17} strokeWidth={1.9} className="shrink-0" />
            <span>{label}</span>
          </>
        )
      }}
    </NavLink>
  )
}

function GroupLabel({ children }) {
  return (
    <p className="px-3 pb-2 pt-5 text-[10.5px] font-semibold uppercase tracking-[0.12em] text-sidebar-label">
      {children}
    </p>
  )
}

export default function Sidebar() {
  const { admin } = useApp()
  const { t, isRtl } = useLang()
  const location = useLocation()
  const apptActive = location.pathname.startsWith('/appointments')
  const [apptOpen, setApptOpen] = useState(apptActive)

  // Both the collapse control and the expand caret point away from the page,
  // so they read correctly whichever side the sidebar is on.
  const CollapseIcon = isRtl ? PanelRightClose : PanelLeftClose
  const Caret = isRtl ? ChevronLeft : ChevronRight

  return (
    <aside
      data-tour="sidebar"
      className="fixed inset-y-0 start-0 z-40 flex w-[250px] flex-col bg-gradient-to-b from-sidebar-from to-sidebar-to"
    >
      {/* Logo */}
      <div className="flex items-center gap-3 px-5 pb-2 pt-5">
        <div className="flex h-[38px] w-[38px] items-center justify-center rounded-xl bg-[#12A594]">
          <Activity size={20} className="text-white" strokeWidth={2.4} />
        </div>
        <div className="flex-1 leading-tight">
          {/* The wordmark is Latin in both languages, so it is isolated to keep
              its letters in order inside an Arabic page. */}
          <p className="emed-ltr text-[19px] font-bold tracking-tight text-white">
            e<span className="font-bold">MED</span>
          </p>
          <p className="emed-ltr text-[10px] font-medium tracking-wide text-sidebar-label">
            {t('nav.brandLine')}
          </p>
        </div>
        <button
          type="button"
          aria-label={t('nav.collapse')}
          className="rounded p-1 text-sidebar-label hover:text-white"
        >
          <CollapseIcon size={17} />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 pb-4">
        <GroupLabel>{t('nav.groupWorkspace')}</GroupLabel>
        <div className="space-y-0.5">
          <NavItem to="/dashboard" icon={LayoutGrid} label={t('nav.dashboard')} tourId="nav-dashboard" />

          {/* Appointments is an expandable group in the reference UI. The parent
              keeps a highlight while one of its children is the active route. */}
          <button
            type="button"
            data-tour="nav-appointments"
            onClick={() => setApptOpen((o) => !o)}
            className={cx(
              ITEM,
              'relative w-full hover:bg-sidebar-hover hover:text-white',
              apptActive ? 'bg-sidebar-hover text-white' : 'text-sidebar-text/90',
            )}
          >
            {apptActive ? <span className={ACTIVE_MARK} /> : null}
            <Calendar size={17} strokeWidth={1.9} className="shrink-0" />
            <span className="flex-1 text-start">{t('nav.appointments')}</span>
            {/* Rotating towards the page opens downwards in both directions. */}
            <Caret
              size={15}
              className={cx('transition-transform', apptOpen && (isRtl ? '-rotate-90' : 'rotate-90'))}
            />
          </button>
          {apptOpen ? (
            <div className="space-y-0.5 ps-4">
              <NavItem
                to="/appointments"
                icon={ListChecks}
                label={t('nav.appointmentsList')}
                tourId="nav-appointments-list"
                // Also active on /appointments/add, but never on the queue.
                match={(p) => p === '/appointments' || p.startsWith('/appointments/add')}
              />
              <NavItem to="/appointments/queue" icon={CalendarClock} label={t('nav.todaysQueue')} />
            </div>
          ) : null}

          <NavItem to="/doctors" icon={Stethoscope} label={t('nav.doctors')} tourId="nav-doctors" />
          <NavItem to="/users" icon={Users} label={t('nav.users')} tourId="nav-users" />
          <NavItem to="/patients" icon={Contact} label={t('nav.patients')} />
        </div>

        <GroupLabel>{t('nav.groupClinical')}</GroupLabel>
        <div className="space-y-0.5">
          <NavItem to="/pharmacy" icon={Pill} label={t('nav.pharmacy')} />
          <NavItem to="/laboratory" icon={TestTube} label={t('nav.laboratory')} />
          <NavItem to="/radiology" icon={Radio} label={t('nav.radiology')} />
          <NavItem to="/lab-results" icon={ClipboardList} label={t('nav.labResults')} />
        </div>

        <GroupLabel>{t('nav.groupReports')}</GroupLabel>
        <div className="space-y-0.5">
          <NavItem to="/financial-claims" icon={FileText} label={t('nav.financialClaims')} />
        </div>
      </nav>

      {/* Facility and signed-in user card pinned to the bottom */}
      <div className="px-3 pb-4">
        <div className="rounded-xl border border-white/10 bg-white/[0.07] px-3 py-3">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 shrink-0 rounded-full bg-[#3ED0B8]" />
            <p className="emed-ltr min-w-0 flex-1 truncate text-start text-[13px] font-bold uppercase tracking-wide text-white">
              {admin.facility}
            </p>
            <NavLink
              to="/clinic"
              aria-label={t('nav.settings')}
              title={t('nav.settings')}
              className={({ isActive }) =>
                cx(
                  'shrink-0 rounded p-1 hover:bg-sidebar-hover hover:text-white',
                  isActive ? 'bg-sidebar-active text-white' : 'text-sidebar-label',
                )
              }
            >
              <Settings size={15} />
            </NavLink>
          </div>
          <div className="mt-2.5 space-y-1.5 border-t border-white/10 pt-2.5">
            <div className="flex items-center gap-2 text-sidebar-label">
              <UserRound size={14} className="shrink-0" />
              <p className="min-w-0 truncate text-[12px] font-semibold text-white">{admin.fullName}</p>
            </div>
            <div className="flex items-center gap-2 text-sidebar-label">
              <Mail size={14} className="shrink-0" />
              <p className="emed-ltr min-w-0 truncate text-[11.5px]">{admin.email}</p>
            </div>
          </div>
        </div>
      </div>
    </aside>
  )
}

export { UserRound }
