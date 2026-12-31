import {
  Building2,
  Clock,
  Globe,
  LayoutGrid,
  Mail,
  Map as MapIcon,
  MapPin,
  Pencil,
  Phone,
  Users,
} from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import ActionBar from '../components/layout/ActionBar'
import ClinicLogo from '../components/clinic/ClinicLogo'
import { serviceIcon } from '../components/clinic/serviceIcons'
import { Card, cx } from '../components/ui/Primitives'
import { WEEK_DAYS } from '../data/mockData'
import { useApp } from '../store/AppStore'
import { useLang } from '../i18n/LanguageProvider'

function Badge({ icon: Icon, children, tone = 'plain' }) {
  return (
    <span
      className={cx(
        'inline-flex items-center gap-2 rounded-lg px-3.5 py-1.5 text-[12.5px] font-medium',
        tone === 'success' && 'bg-[#E9F7F1] text-[#0E9F6E]',
        tone === 'danger' && 'bg-[#FEECEF] text-[#E11D48]',
        tone === 'warning' && 'bg-[#FFF6E5] text-[#B45309]',
        tone === 'plain' && 'bg-[#F4F7F7] text-ink-700',
      )}
    >
      {Icon ? <Icon size={14} className="text-ink-500" /> : null}
      {tone !== 'plain' ? <span className="h-1.5 w-1.5 rounded-full bg-current" /> : null}
      {children}
    </span>
  )
}

/** `editTo` puts a pencil on the far side of the heading, opening that section's editor. */
function SectionCard({ icon: Icon, title, count, editTo, className, children }) {
  const { t } = useLang()
  return (
    <Card className={cx('flex flex-col px-6 py-5', className)}>
      <div className="mb-3 flex items-center gap-3">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-teal-50 text-teal-600">
          <Icon size={18} strokeWidth={2} />
        </span>
        <h2 className="text-[15px] font-bold text-ink-900">{title}</h2>
        {count != null ? (
          <span className="rounded-full bg-[#F1F5F5] px-2 py-0.5 text-[11.5px] font-semibold text-ink-600">
            {count}
          </span>
        ) : null}
        {editTo ? (
          <Link
            to={editTo}
            aria-label={t('clinic.editSection', { section: title })}
            title={t('clinic.editSection', { section: title })}
            className="ms-auto rounded-lg border border-line p-2 text-ink-600 transition-colors hover:border-teal-200 hover:bg-teal-50 hover:text-teal-700"
          >
            <Pencil size={14} />
          </Link>
        ) : null}
      </div>
      <div className="flex flex-1 flex-col">{children}</div>
    </Card>
  )
}

/**
 * Where the clinic stands right now, from its weekly hours: open until a
 * time, opening later today, or closed. Times are "HH:MM", so they compare
 * as strings.
 */
function openState(hours, now = new Date()) {
  const today = hours.find((h) => h.day === WEEK_DAYS[now.getDay()])
  const time = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`
  if (!today || today.closed) return { key: 'clinic.closedToday', tone: 'danger' }
  if (time < today.start) return { key: 'clinic.opensAt', tone: 'warning', time: today.start }
  if (time < today.end) return { key: 'clinic.openUntil', tone: 'success', time: today.end }
  return { key: 'clinic.closedNow', tone: 'danger' }
}

/** Label on the reading side, value on the far side, ruled between rows (not after the last). */
function Row({ label, children, className }) {
  return (
    <div
      className={cx(
        'flex items-start justify-between gap-6 border-t border-line py-2.5 first:border-t-0',
        className,
      )}
    >
      <p className="shrink-0 text-[12.5px] text-ink-600">{label}</p>
      <div className="min-w-0 text-end text-[12.5px] font-semibold text-ink-800">{children}</div>
    </div>
  )
}

function ContactRow({ label, icon: Icon, children, href }) {
  if (!children) return <Row label={label}>-</Row>
  const content = (
    <span className="flex items-center gap-2.5">
      {/* Contact values are Latin, so they are isolated from Arabic text. */}
      <span className="emed-ltr">{children}</span>
      <Icon size={16} className="shrink-0 text-teal-600" />
    </span>
  )
  return (
    <Row label={label}>
      {href ? (
        <a href={href} target="_blank" rel="noreferrer" className="text-teal-700 hover:underline">
          {content}
        </a>
      ) : (
        content
      )}
    </Row>
  )
}

function QuickAction({ icon: Icon, href, primary, children }) {
  const cls = cx(
    'inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-[13px] font-semibold transition-colors',
    primary
      ? 'bg-teal-600 text-white hover:bg-teal-700'
      : 'border border-line bg-white text-ink-800 hover:border-teal-200 hover:bg-teal-50 hover:text-teal-700',
  )
  if (!href) {
    return (
      <span className={cx(cls, 'pointer-events-none opacity-50')} aria-disabled="true">
        <Icon size={15} />
        {children}
      </span>
    )
  }
  return (
    <a href={href} className={cls}>
      <Icon size={15} />
      {children}
    </a>
  )
}

const telHref = (v) => (v ? `tel:${v.replace(/\s/g, '')}` : undefined)
const webHref = (v) => (v && !/^https?:\/\//i.test(v) ? `https://${v}` : v)

/** A stylised street map around the clinic. It is decorative, not a real map. */
function MapPreview({ mapsUrl }) {
  const { t } = useLang()
  return (
    <div className="relative mt-3 h-[150px] overflow-hidden rounded-lg bg-[#EEF1F2]">
      <svg viewBox="0 0 320 150" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" aria-hidden="true">
        <rect width="320" height="150" fill="#EEF1F2" />
        <g fill="#E3E8EA">
          <rect x="18" y="14" width="70" height="38" rx="4" />
          <rect x="230" y="96" width="74" height="40" rx="4" />
          <rect x="120" y="104" width="54" height="34" rx="4" />
        </g>
        <path d="M-10 120 L330 20" stroke="#FFFFFF" strokeWidth="14" />
        <path d="M-10 120 L330 20" stroke="#F6E7A8" strokeWidth="6" />
        <path d="M60 -10 L150 160" stroke="#FFFFFF" strokeWidth="9" />
        <path d="M200 -10 L260 160" stroke="#FFFFFF" strokeWidth="7" />
        <path d="M-10 70 L330 88" stroke="#FFFFFF" strokeWidth="6" />
        <circle cx="84" cy="36" r="8" fill="none" stroke="#FFFFFF" strokeWidth="5" />
      </svg>

      {/* The drawing does not mirror, so its labels use physical positions. */}
      <span className="absolute left-[30%] top-[56%] text-[10.5px] text-ink-500">{t('clinic.mapCity')}</span>
      <span className="absolute left-[60%] top-[27%] -rotate-[16deg] text-[10px] text-ink-500">
        {t('clinic.mapStreet')}
      </span>
      <span className="absolute left-[3%] top-[36%] text-[10px] text-ink-500">{t('clinic.mapSquare')}</span>

      <MapPin
        size={30}
        className="absolute left-1/2 top-[30%] -translate-x-1/2 fill-teal-600 text-white"
        strokeWidth={1.6}
      />

      <a
        href={mapsUrl}
        target="_blank"
        rel="noreferrer"
        className="absolute bottom-3 end-3 inline-flex items-center gap-2 rounded-lg bg-white px-3 py-1.5 text-[12px] font-semibold text-ink-800 shadow-card hover:bg-gray-50"
      >
        <MapIcon size={14} className="text-teal-600" />
        {t('clinic.viewOnMap')}
      </a>
    </div>
  )
}

export default function ClinicInfo() {
  const { t, tv, lang } = useLang()
  const { clinic } = useApp()
  const navigate = useNavigate()
  const pick = (v) => v?.[lang] || v?.en || '-'
  const open = openState(clinic.hours)
  const todayName = WEEK_DAYS[new Date().getDay()]

  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    `${clinic.address.en}, ${clinic.city.en}, ${clinic.country.en}`,
  )}`

  return (
    <>
      <ActionBar
        crumbs={[
          { label: t('clinic.settings') },
          { label: t('clinic.title') },
        ]}
      />

      <div className="space-y-5 px-8 pb-10">
        {/* Header: the page title, then everything that identifies the clinic.
            It is the only place the names, type, specialty and description
            appear, so the cards below never repeat them. */}
        <Card className="px-6 py-5">
          <div className="flex items-start gap-4">
            <div>
              <h1 className="text-[21px] font-bold text-ink-900">{t('clinic.title')}</h1>
              <p className="mt-1 text-[12px] text-ink-500">{t('clinic.subtitle')}</p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/clinic/edit/basic')}
              className="ms-auto inline-flex items-center gap-2 rounded-lg border border-line bg-[#F4F7F7] px-3.5 py-2 text-[13px] font-semibold text-ink-800 hover:bg-gray-100"
            >
              <Pencil size={15} />
              {t('common.edit')}
            </button>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-5 rounded-xl border border-teal-100/70 bg-gradient-to-b from-[#F3FAF8] to-[#FAFCFC] p-5">
            <ClinicLogo
              name={clinic.name}
              logo={clinic.logo}
              className="border border-teal-100 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.05)]"
            />
            <div className="min-w-[240px]">
              {/* The clinic shows both of its registered names in either language. */}
              <p className="emed-ltr text-[17px] font-extrabold uppercase text-ink-900">{clinic.name.en}</p>
              <p className="text-[15px] font-bold text-ink-800">{clinic.name.ar}</p>
              {clinic.tagline?.[lang] || clinic.tagline?.en ? (
                <p className="mt-1.5 text-[12px] text-ink-500">{pick(clinic.tagline)}</p>
              ) : null}
              <div className="mt-3 flex flex-wrap gap-2.5">
                <Badge icon={Building2}>{pick(clinic.type)}</Badge>
                {clinic.specialty?.[lang] || clinic.specialty?.en ? (
                  <Badge icon={Users}>{pick(clinic.specialty)}</Badge>
                ) : null}
                <Badge tone={clinic.status === 'Active' ? 'success' : 'danger'}>
                  {t(`clinic.status${clinic.status}`)}
                </Badge>
              </div>
              {clinic.status === 'Active' ? (
                <p
                  className={cx(
                    'mt-3 flex items-center gap-2 text-[12.5px] font-semibold',
                    open.tone === 'success' && 'text-[#0E9F6E]',
                    open.tone === 'warning' && 'text-[#B45309]',
                    open.tone === 'danger' && 'text-[#E11D48]',
                  )}
                >
                  <Clock size={14} />
                  {t(open.key, { time: open.time })}
                </p>
              ) : null}
            </div>
            {clinic.description?.[lang] || clinic.description?.en ? (
              <div className="min-w-[280px] flex-1 lg:border-s lg:border-teal-100 lg:ps-6">
                <p className="mb-1.5 text-[12px] font-semibold text-teal-700">{t('clinic.about')}</p>
                <p className="max-w-[560px] text-[13px] leading-6 text-ink-700">{pick(clinic.description)}</p>
              </div>
            ) : null}
          </div>
        </Card>

        {/* Two even columns: how to reach the clinic, then what it offers and when. */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          <SectionCard icon={Phone} title={t('clinic.contactInfo')} editTo="/clinic/edit/contact">
            <ContactRow label={t('clinic.mainPhone')} icon={Phone} href={telHref(clinic.phone)}>
              {clinic.phone}
            </ContactRow>
            <ContactRow label={t('clinic.altPhone')} icon={Phone} href={telHref(clinic.altPhone)}>
              {clinic.altPhone}
            </ContactRow>
            <ContactRow label={t('clinic.email')} icon={Mail} href={`mailto:${clinic.email}`}>
              {clinic.email}
            </ContactRow>
            <ContactRow label={t('clinic.website')} icon={Globe} href={webHref(clinic.website)}>
              {clinic.website}
            </ContactRow>
            <div className="mt-auto grid grid-cols-2 gap-3 pt-5">
              <QuickAction icon={Phone} href={telHref(clinic.phone)} primary>
                {t('clinic.call')}
              </QuickAction>
              <QuickAction icon={Mail} href={clinic.email ? `mailto:${clinic.email}` : undefined}>
                {t('clinic.sendEmail')}
              </QuickAction>
            </div>
          </SectionCard>

          <SectionCard icon={MapPin} title={t('clinic.address')} editTo="/clinic/edit/address">
            <Row label={t('clinic.city')}>{pick(clinic.city)}</Row>
            <Row label={t('clinic.country')}>{pick(clinic.country)}</Row>
            <Row label={t('clinic.detailedAddress')}>{pick(clinic.address)}</Row>
            <MapPreview mapsUrl={mapsUrl} />
          </SectionCard>
        </div>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          <SectionCard
            icon={LayoutGrid}
            title={t('clinic.services')}
            count={clinic.services.length}
            editTo="/clinic/edit/services"
          >
            <ul className="space-y-2">
              {clinic.services.map((s) => {
                const Icon = serviceIcon(s.icon)
                return (
                  <li
                    key={s.id}
                    className="flex items-center gap-3 rounded-lg border border-teal-100/60 bg-[#F1F9F7] px-3 py-2 text-[12.5px] font-medium text-ink-800"
                  >
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-white text-teal-600 shadow-[0_1px_2px_rgba(15,23,42,0.06)]">
                      <Icon size={15} />
                    </span>
                    {pick(s)}
                  </li>
                )
              })}
            </ul>
          </SectionCard>

          <SectionCard icon={Clock} title={t('clinic.workingHours')} editTo="/clinic/edit/hours">
            {clinic.hours.map((h) => (
              <Row
                key={h.day}
                className={cx(h.day === todayName && '-mx-3 rounded-lg border-transparent bg-teal-50/70 px-3')}
                label={
                  <span className="flex items-center gap-2 font-bold text-ink-800">
                    {tv(h.day)}
                    {h.day === todayName ? (
                      <span className="rounded bg-teal-600 px-1.5 py-0.5 text-[10.5px] font-semibold text-white">
                        {t('clinic.today')}
                      </span>
                    ) : null}
                  </span>
                }
              >
                {h.closed ? (
                  <span className="inline-flex items-center gap-3">
                    <span className="text-ink-500">-</span>
                    <span className="rounded-md bg-[#FEECEF] px-3 py-0.5 text-[12px] font-medium text-[#E11D48]">
                      {t('clinic.closed')}
                    </span>
                  </span>
                ) : (
                  <span className="emed-ltr font-medium">
                    {h.start} - {h.end}
                  </span>
                )}
              </Row>
            ))}
          </SectionCard>
        </div>
      </div>
    </>
  )
}
