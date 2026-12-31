import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import en from './en'
import ar from './ar'

const DICTS = { en, ar }
const STORAGE_KEY = 'emed.lang'
const LanguageContext = createContext(null)

const loadLang = () => {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY)
    return saved === 'ar' || saved === 'en' ? saved : 'en'
  } catch {
    return 'en'
  }
}

/** `{name}` placeholders are filled from `vars`; anything unmatched is left alone. */
const interpolate = (template, vars) => {
  if (!vars) return template
  return template.replace(/\{(\w+)\}/g, (match, key) =>
    Object.prototype.hasOwnProperty.call(vars, key) ? String(vars[key]) : match,
  )
}

/**
 * Language + direction for the whole prototype.
 *
 * It sits above every other provider so switching language re-renders the app
 * in place: the onboarding state (which stop you are on, which doctor is
 * pinned, whether the checklist is open) lives below and is never remounted,
 * so the tour continues exactly where it was.
 */
export function LanguageProvider({ children }) {
  const [lang, setLangState] = useState(loadLang)
  const dir = lang === 'ar' ? 'rtl' : 'ltr'

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, lang)
    } catch {
      /* private browsing -- the switch still works, it just won't persist */
    }
    const root = document.documentElement
    root.lang = lang
    root.dir = dir
    // Arabic gets its own face; the class is what index.css keys off.
    root.classList.toggle('emed-ar', lang === 'ar')
  }, [lang, dir])

  const setLang = useCallback((next) => {
    if (next === 'ar' || next === 'en') setLangState(next)
  }, [])

  const value = useMemo(() => {
    const dict = DICTS[lang]
    const fallback = DICTS.en

    /** UI copy by key. Falls back to English, then to the key itself. */
    const t = (key, vars) => {
      const raw = dict[key] ?? fallback[key]
      if (raw === undefined) return key
      return interpolate(raw, vars)
    }

    /**
     * Data values by their stored English form: specialities, roles, week
     * days, "Active", "Male" and so on. Stored values never change, only how
     * they are shown, so filters and lookups keep working across languages.
     */
    const tv = (value) => {
      if (value === null || value === undefined || value === '') return value
      return dict[`value.${value}`] ?? value
    }

    /** Intl locale used for dates and clocks. Arabic keeps Latin digits, as eMED does. */
    const locale = lang === 'ar' ? 'ar-EG-u-nu-latn' : 'en-US'

    return { lang, dir, isRtl: lang === 'ar', setLang, t, tv, locale }
  }, [lang, dir, setLang])

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
}

export function useLang() {
  const ctx = useContext(LanguageContext)
  if (!ctx) throw new Error('useLang must be used inside LanguageProvider')
  return ctx
}
