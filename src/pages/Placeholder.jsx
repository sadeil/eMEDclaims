import { Construction } from 'lucide-react'
import ActionBar from '../components/layout/ActionBar'
import { Card } from '../components/ui/Primitives'
import { useLang } from '../i18n/LanguageProvider'

/**
 * Routes that exist in the sidebar but were not part of the reference
 * screenshots. Kept deliberately empty rather than invented.
 *
 * `titleKey` and `groupKey` are dictionary keys rather than finished strings,
 * so these screens follow the language like every other page.
 */
export default function Placeholder({ titleKey, groupKey = 'nav.groupWorkspace' }) {
  const { t } = useLang()
  const title = t(titleKey)

  return (
    <>
      <ActionBar crumbs={[{ label: t(groupKey) }, { label: title }]} />
      <div className="px-8 pb-10">
        <Card className="flex flex-col items-center justify-center px-8 py-24">
          <Construction size={40} className="text-[#D6DDE0]" strokeWidth={1.3} />
          <h1 className="mt-4 text-[20px] font-bold text-ink-900">{title}</h1>
          <p className="mt-2 max-w-[440px] text-center text-[13.5px] text-ink-600">
            {t('placeholder.body')}
          </p>
        </Card>
      </div>
    </>
  )
}
