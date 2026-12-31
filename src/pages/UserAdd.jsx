import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import ActionBar from '../components/layout/ActionBar'
import {
  Button,
  Field,
  PasswordChecklist,
  PasswordInput,
  Select,
  TextInput,
  passwordIsValid,
} from '../components/ui/Primitives'
import { ID_TYPES, SALUTATIONS, USER_ROLES } from '../data/mockData'
import { useApp } from '../store/AppStore'
import { useLang } from '../i18n/LanguageProvider'

const EMPTY = {
  fullName: '',
  username: '',
  email: '',
  salutation: '',
  identificationType: '',
  identificationId: '',
  password: '',
  confirmPassword: '',
  role: '',
}

export default function UserAdd() {
  const { addUser, notify } = useApp()
  const { t } = useLang()
  const navigate = useNavigate()
  const [form, setForm] = useState(EMPTY)
  const [errors, setErrors] = useState({})

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }))

  const validate = () => {
    const e = {}
    if (!form.fullName.trim()) e.fullName = t('error.fullNameRequired')
    if (!form.username.trim()) e.username = t('error.usernameRequired')
    if (!form.email.trim()) e.email = t('error.emailRequired')
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = t('error.emailInvalid')
    if (!form.salutation) e.salutation = t('error.salutationRequired')
    if (!form.identificationType) e.identificationType = t('error.identificationTypeRequired')
    if (!form.identificationId.trim()) e.identificationId = t('error.identificationIdRequired')
    if (!passwordIsValid(form.password)) e.password = t('error.passwordWeak')
    if (form.confirmPassword !== form.password) e.confirmPassword = t('error.passwordMismatch')
    if (!form.role) e.role = t('error.roleRequired')
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const onSave = () => {
    if (!validate()) return
    addUser({
      fullName: form.fullName,
      username: form.username,
      email: form.email,
      role: form.role,
    })
    notify(t('toast.userAdded', { name: form.fullName }))
    navigate('/users')
  }

  const Err = ({ name }) =>
    errors[name] ? <p className="mt-1.5 text-[12.5px] text-red-600">{errors[name]}</p> : null

  return (
    <>
      <ActionBar
        crumbs={[{ label: t('nav.users'), to: '/users' }, { label: t('userAdd.title') }]}
      />

      <div className="px-8 pb-12">
        <div className="rounded-card border border-line bg-white px-8 py-7 shadow-card">
          <h1 className="mb-7 text-[24px] font-bold tracking-tight text-ink-900">
            {t('userAdd.title')}
          </h1>

          <div className="max-w-[576px] space-y-5" data-tour="add-user-form">
            <div className="space-y-5" data-tour="add-user-identity">
              <Field label={t('userAdd.fullName')} required>
                <TextInput
                  placeholder={t('userAdd.enterFullName')}
                  value={form.fullName}
                  onChange={set('fullName')}
                />
                <Err name="fullName" />
              </Field>

              <Field label={t('userAdd.username')} required>
                <TextInput
                  placeholder={t('userAdd.enterUsername')}
                  value={form.username}
                  onChange={set('username')}
                />
                <Err name="username" />
              </Field>

              <Field label={t('userAdd.email')} required>
                <TextInput
                  placeholder={t('userAdd.enterEmail')}
                  value={form.email}
                  onChange={set('email')}
                />
                <Err name="email" />
              </Field>
            </div>

            <Field label={t('userAdd.salutation')} required>
              <Select
                placeholder={t('userAdd.selectSalutation')}
                options={SALUTATIONS}
                value={form.salutation}
                onChange={set('salutation')}
              />
              <Err name="salutation" />
            </Field>

            <Field label={t('userAdd.identificationType')} required>
              <Select
                placeholder={t('userAdd.selectIdentificationType')}
                options={ID_TYPES}
                value={form.identificationType}
                onChange={set('identificationType')}
              />
              <Err name="identificationType" />
            </Field>

            <Field label={t('userAdd.identificationId')} required>
              <TextInput
                placeholder={t('userAdd.enterIdentificationId')}
                value={form.identificationId}
                onChange={set('identificationId')}
              />
              <Err name="identificationId" />
            </Field>

            <div data-tour="add-user-password">
              <Field label={t('userAdd.password')} required>
                <PasswordInput value={form.password} onChange={set('password')} />
                <PasswordChecklist value={form.password} />
                <Err name="password" />
              </Field>
            </div>

            {/* Below the fold in the reference capture -- see README assumptions. */}
            <Field label={t('userAdd.confirmPassword')} required>
              <PasswordInput value={form.confirmPassword} onChange={set('confirmPassword')} />
              <Err name="confirmPassword" />
            </Field>

            <div data-tour="add-user-role">
              <Field label={t('userAdd.role')} required>
                <Select
                  placeholder={t('userAdd.selectRole')}
                  options={USER_ROLES}
                  value={form.role}
                  onChange={set('role')}
                />
                <Err name="role" />
              </Field>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <Button variant="outline" onClick={() => navigate('/users')}>
                {t('common.cancel')}
              </Button>
              <Button onClick={onSave} data-tour="add-user-save">
                {t('common.save')}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
