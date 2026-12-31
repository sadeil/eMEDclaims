import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ChevronDown, UserRound, X } from 'lucide-react'
import ActionBar from '../components/layout/ActionBar'
import { Button, Field, RadioGroup, Select, TextArea, TextInput, cx } from '../components/ui/Primitives'
import { COUNTRY_CODES, ID_TYPES, SPECIALITIES } from '../data/mockData'
import { useApp } from '../store/AppStore'
import { useLang } from '../i18n/LanguageProvider'

/** Multi-select used by the Specialities field. Values stay English. */
function SpecialitiesPicker({ value, onChange }) {
  const { t, tv } = useLang()
  const [open, setOpen] = useState(false)
  const toggle = (s) => onChange(value.includes(s) ? value.filter((x) => x !== s) : [...value, s])

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="emed-field flex min-h-[44px] w-full flex-wrap items-center gap-2 pe-9 text-start"
      >
        {value.length === 0 ? (
          <span className="text-ink-500">{t('doctorAdd.selectSpecialities')}</span>
        ) : (
          value.map((s) => (
            <span
              key={s}
              className="inline-flex items-center gap-1 rounded border border-line bg-white px-2 py-0.5 text-[12.5px] text-ink-700"
            >
              {tv(s)}
              <X
                size={12}
                onClick={(e) => {
                  e.stopPropagation()
                  toggle(s)
                }}
                className="cursor-pointer text-ink-500 hover:text-ink-800"
              />
            </span>
          ))
        )}
        <ChevronDown size={16} className="absolute end-3 top-[14px] text-ink-500" />
      </button>
      {open ? (
        <div className="absolute z-20 mt-1 max-h-60 w-full overflow-y-auto rounded-lg border border-line bg-white py-1 shadow-tooltip">
          {SPECIALITIES.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => toggle(s)}
              className={cx(
                'block w-full px-4 py-2 text-start text-[13.5px] hover:bg-gray-50',
                value.includes(s) ? 'font-semibold text-teal-700' : 'text-ink-800',
              )}
            >
              {tv(s)}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  )
}

const EMPTY = {
  idType: '',
  identificationId: '',
  fullName: '',
  alternativeName: '',
  gender: '',
  specialities: [],
  countryCode: '',
  mobile: '',
  email: '',
  summaryEn: '',
  summaryAr: '',
  supportsOnsite: '',
  supportsOnline: '',
  followUpFee: '',
}

export default function DoctorAdd() {
  const { addDoctor, notify } = useApp()
  const { t } = useLang()
  const navigate = useNavigate()
  const [form, setForm] = useState(EMPTY)
  const [errors, setErrors] = useState({})

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }))
  const setVal = (key) => (v) => setForm((f) => ({ ...f, [key]: v }))

  const validate = () => {
    const e = {}
    if (!form.idType) e.idType = t('error.idTypeRequired')
    if (!form.identificationId.trim()) e.identificationId = t('error.idNumberRequired')
    if (!form.fullName.trim()) e.fullName = t('error.fullNameRequired')
    if (!form.alternativeName.trim()) e.alternativeName = t('error.alternativeNameRequired')
    if (!form.gender) e.gender = t('error.genderRequired')
    if (form.specialities.length === 0) e.specialities = t('error.specialitiesRequired')
    if (!form.countryCode) e.countryCode = t('error.countryCodeRequired')
    if (!form.mobile.trim()) e.mobile = t('error.mobileRequired')
    if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = t('error.emailInvalid')
    if (!form.supportsOnsite) e.supportsOnsite = t('error.optionRequired')
    if (!form.supportsOnline) e.supportsOnline = t('error.optionRequired')
    if (!String(form.followUpFee).trim()) e.followUpFee = t('error.followUpFeeRequired')
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const onSave = () => {
    if (!validate()) return
    const id = addDoctor({
      ...form,
      workingHours: [],
      bookingRules: {
        visitPeriod: 15,
        receivePatientsBy: 'Reception Registration',
        advanceBookingLimit: 1,
        requireApproval: 'Yes',
        allowOverlap: 'No',
        maxPatientsPerSlot: 1,
      },
    })
    notify(t('toast.doctorAdded', { name: form.fullName }))
    navigate(`/doctors/${id}`)
  }

  const Err = ({ name }) =>
    errors[name] ? <p className="mt-1.5 text-[12.5px] text-red-600">{errors[name]}</p> : null

  return (
    <>
      <ActionBar
        crumbs={[{ label: t('nav.doctors'), to: '/doctors' }, { label: t('doctorAdd.title') }]}
      />

      <div className="px-8 pb-12">
        <div className="rounded-card border border-line bg-white px-8 py-7 shadow-card">
          <h1 className="mb-6 text-[24px] font-bold tracking-tight text-ink-900">
            {t('doctorAdd.title')}
          </h1>

          <div className="max-w-[576px]" data-tour="add-doctor-form">
            {/* Centred over the form column, as in the reference capture */}
            <div className="mb-8 flex justify-center">
              <div className="flex h-[92px] w-[92px] items-center justify-center rounded-full bg-[#C9CDD2]">
                <UserRound size={46} className="text-white" strokeWidth={1.6} />
              </div>
            </div>

            <h2 className="mb-5 text-[17px] font-bold text-ink-900">
              {t('doctorAdd.basicInformation')}
            </h2>

            <div className="space-y-5">
              <Field label={t('doctorAdd.idType')} required>
                <Select
                  placeholder={t('doctorAdd.selectIdType')}
                  options={ID_TYPES}
                  value={form.idType}
                  onChange={set('idType')}
                />
                <Err name="idType" />
              </Field>

              <Field label={t('doctorAdd.idNumber')} required>
                <TextInput
                  placeholder={t('doctorAdd.enterIdNumber')}
                  value={form.identificationId}
                  onChange={set('identificationId')}
                />
                <Err name="identificationId" />
              </Field>

              <Field label={t('doctorAdd.fullName')} required>
                <TextInput
                  placeholder={t('doctorAdd.enterFullName')}
                  value={form.fullName}
                  onChange={set('fullName')}
                />
                <Err name="fullName" />
              </Field>

              <Field label={t('doctorAdd.alternativeName')} required>
                <TextInput
                  placeholder={t('doctorAdd.enterAlternativeName')}
                  value={form.alternativeName}
                  onChange={set('alternativeName')}
                />
                <Err name="alternativeName" />
              </Field>

              <Field label={t('doctorAdd.gender')} required>
                <Select
                  placeholder={t('doctorAdd.selectGender')}
                  options={['Male', 'Female']}
                  value={form.gender}
                  onChange={set('gender')}
                />
                <Err name="gender" />
              </Field>

              <div data-tour="add-doctor-specialities">
                <Field label={t('doctorAdd.specialities')} required>
                  <SpecialitiesPicker value={form.specialities} onChange={setVal('specialities')} />
                  <Err name="specialities" />
                </Field>
              </div>

              <Field label={t('doctorAdd.mobile')} required>
                <div className="flex gap-3">
                  <Select
                    placeholder="---"
                    options={COUNTRY_CODES}
                    value={form.countryCode}
                    onChange={set('countryCode')}
                    className="w-[106px] shrink-0"
                  />
                  <TextInput
                    placeholder={t('doctorAdd.enterMobile')}
                    value={form.mobile}
                    onChange={set('mobile')}
                  />
                </div>
                <Err name="mobile" />
                <Err name="countryCode" />
              </Field>

              <Field label={t('doctorAdd.email')}>
                <TextInput
                  placeholder={t('doctorAdd.enterEmail')}
                  value={form.email}
                  onChange={set('email')}
                />
                <Err name="email" />
              </Field>

              <Field label={t('doctorAdd.summaryEn')}>
                <TextArea
                  placeholder={t('doctorAdd.enterSummaryEn')}
                  value={form.summaryEn}
                  onChange={set('summaryEn')}
                />
              </Field>

              <Field label={t('doctorAdd.summaryAr')}>
                <TextArea
                  placeholder={t('doctorAdd.enterSummaryAr')}
                  value={form.summaryAr}
                  onChange={set('summaryAr')}
                />
              </Field>
            </div>

            <h2 className="mb-4 mt-8 text-[17px] font-bold text-ink-900">
              {t('doctorAdd.consultationTypes')}
            </h2>
            <div className="space-y-5">
              <Field label={t('doctorAdd.supportsOnsite')} required>
                <RadioGroup
                  name="supportsOnsite"
                  value={form.supportsOnsite}
                  onChange={setVal('supportsOnsite')}
                />
                <Err name="supportsOnsite" />
              </Field>
              <Field label={t('doctorAdd.supportsOnline')} required>
                <RadioGroup
                  name="supportsOnline"
                  value={form.supportsOnline}
                  onChange={setVal('supportsOnline')}
                />
                <Err name="supportsOnline" />
              </Field>
            </div>

            <h2 className="mb-4 mt-8 text-[17px] font-bold text-ink-900">{t('doctorAdd.fees')}</h2>
            <Field label={t('doctorAdd.followUpFee')} required>
              <TextInput
                placeholder={t('doctorAdd.enterFollowUpFee')}
                value={form.followUpFee}
                onChange={set('followUpFee')}
              />
              <Err name="followUpFee" />
            </Field>

            <div className="mt-7 flex justify-end gap-3">
              <Button variant="outline" onClick={() => navigate('/doctors')}>
                {t('common.cancel')}
              </Button>
              <Button onClick={onSave} data-tour="add-doctor-save">
                {t('common.save')}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
