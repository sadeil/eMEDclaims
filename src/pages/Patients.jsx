import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Eye, Plus, Search, X } from 'lucide-react'
import ActionBar from '../components/layout/ActionBar'
import { Button, Card } from '../components/ui/Primitives'
import EmptyState from '../components/ui/EmptyState'
import {
  GenderPill,
  InsuranceBadge,
  PatientAvatar,
  TD,
  TH,
  ageFrom,
  useLocalized,
} from '../components/patients/PatientBits'
import { usePatients } from '../components/patients/patientDirectory'
import { useLang } from '../i18n/LanguageProvider'

/** Digits only, so "059 214" matches "+970 59 214 8830". */
const digits = (s) => (s || '').replace(/\D/g, '')

export default function Patients() {
  const { t } = useLang()
  const loc = useLocalized()
  const navigate = useNavigate()
  const patients = usePatients()
  const [search, setSearch] = useState('')

  // One box covers name (either language), ID number and mobile.
  const rows = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return patients
    const qd = digits(q)
    return patients.filter(
      (p) =>
        (p.name.en || '').toLowerCase().includes(q) ||
        (p.name.ar || '').includes(q) ||
        p.idNumber.toLowerCase().includes(q) ||
        (qd.length >= 3 && digits(p.mobile).includes(qd)),
    )
  }, [patients, search])

  const open = (p) => navigate(`/patients/${p.id}`)

  return (
    <>
      <ActionBar crumbs={[{ label: t('nav.groupWorkspace') }, { label: t('nav.patients') }]} />

      <div className="px-8 pb-10">
        <Card className="px-8 py-7">
          <div className="mb-6 flex items-center justify-between gap-4">
            <h1 className="text-[27px] font-bold tracking-tight text-ink-900">{t('patients.title')}</h1>
            <Button icon={Plus} onClick={() => navigate('/patients/new')}>
              {t('patients.add')}
            </Button>
          </div>

          <div className="relative mb-5 max-w-[440px]">
            <Search
              size={16}
              className="pointer-events-none absolute start-4 top-1/2 -translate-y-1/2 text-ink-500"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t('patients.searchPlaceholder')}
              aria-label={t('patients.searchPlaceholder')}
              className="w-full rounded-lg border border-line bg-white py-3 pe-10 ps-11 text-[13.5px] placeholder:text-ink-500 focus:border-teal-400 focus:outline-none focus:ring-2 focus:ring-teal-100"
            />
            {search ? (
              <button
                type="button"
                onClick={() => setSearch('')}
                aria-label={t('patients.clearSearch')}
                className="absolute end-3 top-1/2 -translate-y-1/2 rounded p-0.5 text-ink-500 hover:bg-gray-100 hover:text-ink-700"
              >
                <X size={15} />
              </button>
            ) : null}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] border-collapse">
              <thead>
                <tr className="bg-teal-700 text-white">
                  <th className={`rounded-ss-lg ${TH}`}>{t('patients.colName')}</th>
                  <th className={TH}>{t('patients.colIdNumber')}</th>
                  <th className={TH}>{t('patients.colMobile')}</th>
                  <th className={TH}>{t('patients.colAge')}</th>
                  <th className={TH}>{t('patients.colGender')}</th>
                  <th className={TH}>{t('patients.colInsurance')}</th>
                  <th className={`rounded-se-lg ${TH} text-center`}>{t('patients.colProfile')}</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((p) => (
                  <tr
                    key={p.id}
                    onClick={() => open(p)}
                    className="cursor-pointer border-b border-line transition-colors last:border-0 hover:bg-teal-50/40"
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <PatientAvatar name={p.name} />
                        <span className="whitespace-nowrap text-[13.5px] font-semibold text-ink-900">
                          {loc(p.name)}
                        </span>
                      </div>
                    </td>
                    <td className={TD}>
                      <span className="emed-ltr">{p.idNumber}</span>
                    </td>
                    <td className={`${TD} whitespace-nowrap`}>
                      <span className="emed-ltr">{p.mobile}</span>
                    </td>
                    <td className={TD}>{ageFrom(p.dateOfBirth) ?? '-'}</td>
                    <td className="px-4 py-3">
                      <GenderPill gender={p.gender} />
                    </td>
                    <td className="px-4 py-3">
                      <InsuranceBadge insurance={p.insurance} />
                    </td>
                    <td className="px-4 py-3 text-center">
                      <button
                        type="button"
                        aria-label={t('patients.viewProfileOf', { name: loc(p.name) })}
                        title={t('patients.colProfile')}
                        onClick={(e) => {
                          e.stopPropagation()
                          open(p)
                        }}
                        className="rounded-lg border border-line bg-white p-2 text-ink-700 hover:border-teal-200 hover:bg-teal-50 hover:text-teal-700"
                      >
                        <Eye size={15} />
                      </button>
                    </td>
                  </tr>
                ))}
                {rows.length === 0 ? (
                  <tr>
                    <td colSpan={7}>
                      <EmptyState title={t('patients.noMatch')} />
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
