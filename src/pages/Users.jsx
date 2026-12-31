import { ChevronDown, ChevronLeft, ChevronRight, Plus, SquarePen } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import ActionBar from '../components/layout/ActionBar'
import { Button, Card, RolePill, StatusPill } from '../components/ui/Primitives'
import { useApp } from '../store/AppStore'
import { useLang } from '../i18n/LanguageProvider'

export default function Users() {
  const { users } = useApp()
  const { t, isRtl } = useLang()
  const navigate = useNavigate()

  // Pager arrows point the way the pages run, so "previous" is always the
  // side the text comes from.
  const PrevIcon = isRtl ? ChevronRight : ChevronLeft
  const NextIcon = isRtl ? ChevronLeft : ChevronRight

  const TH = 'whitespace-nowrap px-6 py-[14px] text-[13.5px] font-semibold'

  return (
    <>
      <ActionBar crumbs={[{ label: t('nav.groupWorkspace') }, { label: t('nav.users') }]} />

      <div className="px-8 pb-10">
        <Card className="px-8 py-7" data-tour="users-card">
          <div className="mb-7 flex items-center justify-between">
            <h1 className="text-[27px] font-bold tracking-tight text-ink-900">{t('users.title')}</h1>
            <Button icon={Plus} data-tour="add-user-btn" onClick={() => navigate('/users/add')}>
              {t('users.add')}
            </Button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-start">
              <thead>
                <tr className="bg-teal-700 text-white">
                  <th className={`rounded-ss-lg ${TH}`}>#</th>
                  <th className={TH}>{t('users.colId')}</th>
                  <th className={TH}>{t('users.colFullName')}</th>
                  <th className={TH}>{t('users.colUsername')}</th>
                  <th className={TH}>{t('users.colEmail')}</th>
                  <th className={TH}>{t('users.colRole')}</th>
                  <th className={TH}>{t('users.colStatus')}</th>
                  <th className={`rounded-se-lg ${TH}`}>{t('users.colActions')}</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u, i) => (
                  <tr key={u.id} className="border-b border-line last:border-0">
                    <td className="px-6 py-[18px] text-[13.5px] text-ink-800">{i + 1}</td>
                    <td className="px-6 py-[18px] text-[13.5px] text-ink-800">{u.id}</td>
                    <td className="px-6 py-[18px] text-[13.5px] text-ink-800">{u.fullName}</td>
                    {/* Usernames and addresses are Latin, so they are isolated
                        from the surrounding Arabic run. */}
                    <td className="px-6 py-[18px] text-[13.5px] text-ink-800">
                      <span className="emed-ltr">{u.username}</span>
                    </td>
                    <td className="px-6 py-[18px] text-[13.5px] text-ink-800">
                      <span className="emed-ltr">{u.email}</span>
                    </td>
                    <td className="px-6 py-[18px]">
                      <RolePill role={u.role} />
                    </td>
                    <td className="px-6 py-[18px]">
                      <StatusPill status={u.status} />
                    </td>
                    <td className="px-6 py-[18px]">
                      <button
                        type="button"
                        aria-label={t('users.edit', { name: u.fullName })}
                        className="rounded-lg border border-line p-2 text-ink-700 hover:bg-gray-50"
                      >
                        <SquarePen size={15} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="mt-6 flex items-center justify-end gap-4">
            <span className="text-[13.5px] text-ink-700">{t('users.total', { count: users.length })}</span>
            <button
              type="button"
              aria-label={t('common.previousPage')}
              className="p-1.5 text-ink-500 hover:text-ink-700"
            >
              <PrevIcon size={16} />
            </button>
            <span className="flex h-8 w-8 items-center justify-center rounded-md bg-teal-600 text-[13px] font-semibold text-white">
              1
            </span>
            <button
              type="button"
              aria-label={t('common.nextPage')}
              className="p-1.5 text-ink-500 hover:text-ink-700"
            >
              <NextIcon size={16} />
            </button>
            <div className="relative">
              <select className="appearance-none rounded-lg border border-line bg-white py-2 pe-9 ps-3.5 text-[13.5px] text-ink-800 focus:outline-none">
                <option>{t('common.perPage', { count: 10 })}</option>
                <option>{t('common.perPage', { count: 20 })}</option>
                <option>{t('common.perPage', { count: 50 })}</option>
              </select>
              <ChevronDown
                size={15}
                className="pointer-events-none absolute end-3 top-1/2 -translate-y-1/2 text-ink-500"
              />
            </div>
          </div>
        </Card>
      </div>
    </>
  )
}
