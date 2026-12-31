import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ChevronDown, Eye, Plus, UserRound } from 'lucide-react'
import ActionBar from '../components/layout/ActionBar'
import { Button, Card, Chip, StatusPillIcon } from '../components/ui/Primitives'
import EmptyState from '../components/ui/EmptyState'
import { SPECIALITIES } from '../data/mockData'
import { useApp } from '../store/AppStore'
import { useLang } from '../i18n/LanguageProvider'

/** Filter values stay English so the predicates below never change per language. */
function FilterSelect({ value, onChange, placeholder, options }) {
  const { tv } = useLang()
  return (
    <div className="relative">
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`w-full appearance-none rounded-lg border border-line bg-white py-3 pe-9 ps-4 text-[13.5px] focus:border-teal-400 focus:outline-none focus:ring-2 focus:ring-teal-100 ${
          value ? 'text-ink-800' : 'text-ink-500'
        }`}
      >
        <option value="">{placeholder}</option>
        {options.map((o) => (
          <option key={o} value={o} className="text-ink-800">
            {tv(o)}
          </option>
        ))}
      </select>
      <ChevronDown
        size={16}
        className="pointer-events-none absolute end-3.5 top-1/2 -translate-y-1/2 text-ink-500"
      />
    </div>
  )
}

export default function Doctors() {
  const { doctors } = useApp()
  const { t, tv } = useLang()
  const navigate = useNavigate()
  const [search, setSearch] = useState('')
  const [speciality, setSpeciality] = useState('')
  const [gender, setGender] = useState('')
  const [status, setStatus] = useState('')

  const rows = useMemo(
    () =>
      doctors.filter(
        (d) =>
          (!search || d.fullName.toLowerCase().includes(search.toLowerCase())) &&
          (!speciality || d.specialities.includes(speciality)) &&
          (!gender || d.gender === gender) &&
          (!status || d.status === status),
      ),
    [doctors, search, speciality, gender, status],
  )

  // The leading and trailing corners follow the reading direction, so the
  // header band stays rounded on the outside in both languages.
  const TH = 'whitespace-nowrap px-5 py-[14px] text-[13.5px] font-semibold'

  return (
    <>
      <ActionBar crumbs={[{ label: t('nav.groupWorkspace') }, { label: t('nav.doctors') }]} />

      <div className="px-8 pb-10">
        <Card className="px-8 py-7" data-tour="doctors-card">
          <div className="mb-7 flex items-center justify-between">
            <h1 className="text-[27px] font-bold tracking-tight text-ink-900">{t('doctors.title')}</h1>
            <Button icon={Plus} data-tour="add-doctor-btn" onClick={() => navigate('/doctors/add')}>
              {t('doctors.add')}
            </Button>
          </div>

          {/* Filters */}
          <div className="mb-6 grid grid-cols-4 gap-4" data-tour="doctor-filters">
            <input
              type="text"
              placeholder={t('doctors.searchByName')}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="rounded-lg border border-line bg-white px-4 py-3 text-[13.5px] placeholder:text-ink-500 focus:border-teal-400 focus:outline-none focus:ring-2 focus:ring-teal-100"
            />
            <FilterSelect
              value={speciality}
              onChange={setSpeciality}
              placeholder={t('doctors.selectSpecialities')}
              options={SPECIALITIES}
            />
            <FilterSelect
              value={gender}
              onChange={setGender}
              placeholder={t('doctors.selectGender')}
              options={['Male', 'Female']}
            />
            <FilterSelect
              value={status}
              onChange={setStatus}
              placeholder={t('doctors.selectStatus')}
              options={['Active', 'Inactive']}
            />
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[1010px] border-collapse text-start">
              <thead>
                <tr className="bg-teal-700 text-white">
                  <th className={`rounded-ss-lg ${TH}`}>#</th>
                  <th className={TH}>{t('doctors.colFullName')}</th>
                  <th className={TH}>{t('doctors.colIdentificationId')}</th>
                  <th className={TH}>{t('doctors.colGender')}</th>
                  <th className={TH}>{t('doctors.colMobile')}</th>
                  <th className={TH}>{t('doctors.colSpecialities')}</th>
                  <th className={TH}>{t('doctors.colStatus')}</th>
                  <th className={`rounded-se-lg ${TH}`}>{t('doctors.colActions')}</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((d, i) => (
                  <tr key={d.id} className="border-b border-line last:border-0">
                    <td className="px-5 py-3.5 text-[13.5px] text-ink-800">{i + 1}</td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        {d.hasPhoto ? (
                          <span className="h-[34px] w-[34px] shrink-0 rounded-full bg-[#111827]" />
                        ) : (
                          <UserRound size={19} className="shrink-0 text-ink-700" strokeWidth={1.8} />
                        )}
                        <span className="whitespace-nowrap text-[13.5px] text-ink-800">{d.fullName}</span>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-[13.5px] text-ink-800">
                      <span className="emed-ltr">{d.identificationId}</span>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-3 py-1 text-[12.5px] text-ink-700">
                        <span className={d.gender === 'Male' ? 'text-sky-600' : 'text-pink-500'}>
                          {d.gender === 'Male' ? '♂' : '♀'}
                        </span>
                        {tv(d.gender)}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-[13.5px] text-ink-800">
                      <span className="emed-ltr">{d.mobile}</span>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex flex-nowrap items-center gap-2">
                        {d.specialities.slice(0, 2).map((s) => (
                          <Chip key={s}>{tv(s)}</Chip>
                        ))}
                        {d.specialities.length > 2 ? (
                          <span className="whitespace-nowrap text-[12.5px] text-ink-600">
                            {t('common.more', { count: d.specialities.length - 2 })}
                          </span>
                        ) : null}
                      </div>
                    </td>
                    <td className="px-5 py-3.5">
                      <StatusPillIcon status={d.status} />
                    </td>
                    <td className="px-5 py-3.5">
                      <button
                        type="button"
                        aria-label={t('doctors.view', { name: d.fullName })}
                        onClick={() => navigate(`/doctors/${d.id}`)}
                        className="rounded-lg border border-line p-2 text-ink-700 hover:bg-gray-50"
                      >
                        <Eye size={15} />
                      </button>
                    </td>
                  </tr>
                ))}
                {rows.length === 0 ? (
                  <tr>
                    <td colSpan={8}>
                      {/* A brand-new facility shows the plain "No data" mark;
                          an active filter that matches nothing says so instead. */}
                      <EmptyState
                        title={doctors.length === 0 ? t('common.noData') : t('doctors.noMatch')}
                      />
                    </td>
                  </tr>
                ) : null}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </>
  )
}
