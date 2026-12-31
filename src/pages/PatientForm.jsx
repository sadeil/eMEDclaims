import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { CalendarDays } from 'lucide-react'
import ActionBar from '../components/layout/ActionBar'
import { Button, Card, Field, RadioGroup, Select, TextInput } from '../components/ui/Primitives'
import { savePatient, usePatients } from '../components/patients/patientDirectory'
import { useLocalized } from '../components/patients/PatientBits'
import { INSURANCE_PROVIDERS, INSURANCE_TYPES } from '../data/mockData'
import { useApp } from '../store/AppStore'
import { useLang } from '../i18n/LanguageProvider'

const EMPTY = {
  fullName: '',
  idNumber: '',
  mobile: '',
  dateOfBirth: '',
  gender: '',
  address: '',
  insuranceType: 'None',
  provider: '',
  cardNumber: '',
}

/**
 * Add Patient (/patients/new) and Edit Patient (/patients/:id/edit) share this
 * page: the six basic fields, then the insurance choice. Save returns to the
 * patient's profile.
 */
export default function PatientForm() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { notify } = useApp()
  const { t, lang } = useLang()
  const loc = useLocalized()
  const patients = usePatients()

  const existing = id ? patients.find((p) => String(p.id) === id) : null
  const editing = Boolean(id)

  const [form, setForm] = useState(() =>
    existing
      ? {
          fullName: loc(existing.name) || '',
          idNumber: existing.idNumber,
          mobile: existing.mobile,
          dateOfBirth: existing.dateOfBirth || '',
          gender: existing.gender || '',
          address: loc(existing.address) || '',
          insuranceType: existing.insurance?.type || 'None',
          provider: existing.insurance?.provider || '',
          cardNumber: existing.insurance?.cardNumber || '',
        }
      : EMPTY,
  )
  const [errors, setErrors] = useState({})

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }))
  const back = () => navigate(editing ? `/patients/${id}` : '/patients')

  const title = editing ? t('patientForm.editTitle') : t('patientForm.addTitle')
  const crumbs = [
    { label: t('nav.patients'), to: '/patients' },
    ...(existing ? [{ label: loc(existing.name), to: `/patients/${id}` }] : []),
    { label: title },
  ]

  if (editing && !existing) {
    return (
      <>
        <ActionBar crumbs={[{ label: t('nav.patients'), to: '/patients' }, { label: title }]} />
        <div className="px-8 pb-10">
          <Card className="px-8 py-10 text-center text-[13.5px] text-ink-600">
            {t('patient.notFound')}{' '}
            <button onClick={() => navigate('/patients')} className="font-semibold text-teal-700">
              {t('patient.backToPatients')}
            </button>
          </Card>
        </div>
      </>
    )
  }

  const validate = () => {
    const e = {}
    if (!form.fullName.trim()) e.fullName = t('error.fullNameRequired')
    if (!form.idNumber.trim()) e.idNumber = t('error.idNumberRequired')
    if (!form.mobile.trim()) e.mobile = t('error.mobileRequired')
    if (!form.gender) e.gender = t('error.genderRequired')
    if (form.insuranceType === 'Integrated') {
      if (!form.provider) e.provider = t('patientForm.providerRequired')
      if (!form.cardNumber.trim()) e.cardNumber = t('patientForm.cardNumberRequired')
    }
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const onSave = () => {
    if (!validate()) return
    // Name and address are kept per language; this edits the one on screen.
    const savedId = savePatient({
      ...(existing ? { id: existing.id } : {}),
      name: { ...(existing?.name || {}), [lang]: form.fullName.trim() },
      idNumber: form.idNumber.trim(),
      mobile: form.mobile.trim(),
      dateOfBirth: form.dateOfBirth,
      gender: form.gender,
      address: { ...(existing?.address || {}), [lang]: form.address.trim() },
      insurance:
        form.insuranceType === 'Integrated'
          ? { type: 'Integrated', provider: form.provider, cardNumber: form.cardNumber.trim() }
          : { type: form.insuranceType },
    })
    notify(editing ? t('toast.patientUpdated') : t('toast.patientAdded', { name: form.fullName.trim() }))
    navigate(`/patients/${savedId}`, { replace: true })
  }

  const Err = ({ name }) =>
    errors[name] ? <p className="mt-1.5 text-[12.5px] text-red-600">{errors[name]}</p> : null

  return (
    <>
      <ActionBar crumbs={crumbs} />

      <div className="px-8 pb-12">
        <Card className="px-8 py-7">
          <h1 className="text-[24px] font-bold tracking-tight text-ink-900">{title}</h1>
          <p className="mt-1 text-[13.5px] text-ink-600">
            {editing ? t('patientForm.editSubtitle') : t('patientForm.addSubtitle')}
          </p>

          <div className="mt-7 max-w-[760px]">
            <h2 className="mb-5 text-[17px] font-bold text-ink-900">{t('patient.basicInformation')}</h2>

            <div className="grid grid-cols-1 gap-x-6 gap-y-5 md:grid-cols-2">
              <Field label={t('patient.fullName')} required className="md:col-span-2">
                <TextInput
                  placeholder={t('patientForm.enterFullName')}
                  value={form.fullName}
                  onChange={set('fullName')}
                />
                <Err name="fullName" />
              </Field>

              <Field label={t('patient.idNumber')} required>
                <TextInput
                  placeholder={t('patientForm.enterIdNumber')}
                  value={form.idNumber}
                  onChange={set('idNumber')}
                  inputMode="numeric"
                />
                <Err name="idNumber" />
              </Field>

              <Field label={t('patient.mobile')} required>
                <TextInput
                  placeholder="+970 5X XXX XXXX"
                  value={form.mobile}
                  onChange={set('mobile')}
                  dir="ltr"
                  inputMode="tel"
                  className="rtl:text-right"
                />
                <Err name="mobile" />
              </Field>

              <Field label={t('patient.dateOfBirth')}>
                <div className="relative">
                  <input
                    type="date"
                    value={form.dateOfBirth}
                    onChange={set('dateOfBirth')}
                    className="emed-field pe-10"
                  />
                  <CalendarDays
                    size={16}
                    className="pointer-events-none absolute end-3.5 top-1/2 -translate-y-1/2 text-ink-500"
                  />
                </div>
              </Field>

              <Field label={t('patient.gender')} required>
                <Select
                  placeholder={t('patientForm.selectGender')}
                  options={['Male', 'Female']}
                  value={form.gender}
                  onChange={set('gender')}
                />
                <Err name="gender" />
              </Field>

              <Field label={t('patient.address')} className="md:col-span-2">
                <TextInput
                  placeholder={t('patientForm.enterAddress')}
                  value={form.address}
                  onChange={set('address')}
                />
              </Field>
            </div>

            {/* Insurance */}
            <div className="mt-8 border-t border-line pt-7">
              <h2 className="mb-4 text-[17px] font-bold text-ink-900">{t('insurance.title')}</h2>

              <Field label={t('insurance.type')}>
                <RadioGroup
                  name="insuranceType"
                  value={form.insuranceType}
                  onChange={(v) => setForm((f) => ({ ...f, insuranceType: v }))}
                  options={INSURANCE_TYPES}
                />
              </Field>

              {form.insuranceType === 'Integrated' ? (
                <div className="mt-5 grid grid-cols-1 gap-x-6 gap-y-5 rounded-lg border border-line bg-[#FAFBFB] p-5 md:grid-cols-2">
                  <Field label={t('insurance.provider')} required>
                    <Select
                      placeholder={t('insurance.selectProvider')}
                      options={INSURANCE_PROVIDERS}
                      value={form.provider}
                      onChange={set('provider')}
                    />
                    <Err name="provider" />
                  </Field>
                  <Field label={t('insurance.cardNumber')} required>
                    <TextInput
                      placeholder={t('insurance.enterCardNumber')}
                      value={form.cardNumber}
                      onChange={set('cardNumber')}
                      dir="ltr"
                      className="rtl:text-right"
                    />
                    <Err name="cardNumber" />
                  </Field>
                </div>
              ) : null}
            </div>

            <div className="mt-8 flex justify-end gap-3 border-t border-line pt-6">
              <Button variant="outline" onClick={back}>
                {t('common.cancel')}
              </Button>
              <Button onClick={onSave}>
                {editing ? t('patientForm.saveChanges') : t('patients.add')}
              </Button>
            </div>
          </div>
        </Card>
      </div>
    </>
  )
}
