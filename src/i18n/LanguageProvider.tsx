import { createContext, useContext, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { File, Paths } from 'expo-file-system'
import { getTranslations } from '@/api/translations'
import { setApiLanguage } from '@/services/http'
import { locales, type Locale } from './locales'
import english from './en.json'

type Messages = typeof english
export type Translate = (key: keyof Messages, attribute?: string) => string
type Pack = { locale: Locale; messages: Messages }
const cache = new Map<Locale, Pack>()
const Language = createContext<{
  locale: Locale
  t: Translate
  select: (locale: Locale) => Promise<boolean>
} | null>(null)

// Persist only the strings used on mobile, not the full web catalogue.
function pack(locale: Locale, data: Record<string, string>): Pack {
  const messages = { ...english }
  for (const key of Object.keys(english) as (keyof Messages)[]) {
    if (typeof data[key] === 'string' && data[key].trim()) {
      messages[key] = data[key].trim()
    }
  }
  return { locale, messages }
}

function savedLanguage(): Pack {
  try {
    const file = new File(Paths.document, 'sendico-language.json')
    if (file.exists) {
      const saved = JSON.parse(file.textSync())
      if (Object.hasOwn(locales, saved.locale)) {
        return pack(saved.locale, saved.messages)
      }
    }
  } catch { /* A missing or corrupt cache can be rebuilt from the API. */ }
  return { locale: 'en', messages: english }
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [current, setCurrent] = useState(savedLanguage)
  const version = useRef(0)

  async function select(locale: Locale) {
    const id = ++version.current
    try {
      const next = cache.get(locale) ?? pack(locale, await getTranslations(locale))
      if (id !== version.current) {
        return false
      }
      cache.set(locale, next)
      setApiLanguage(locale)
      setCurrent(next)
      try {
        new File(Paths.document, 'sendico-language.json').writeSync(JSON.stringify(next))
      } catch { /* Keep the selection for this session if storage is unavailable. */ }
      return true
    } catch {
      return false
    }
  }

  function cancelPending() {
    version.current++
  }

  const initial = useRef(current.locale)
  useLayoutEffect(() => {
    setApiLanguage(initial.current)
    void select(initial.current)
    return cancelPending
  }, [])

  const t: Translate = (key, attribute) => current.messages[key].replace('{attribute}', () => attribute ?? '')
  return <Language.Provider value={{ locale: current.locale, t, select }}>{children}</Language.Provider>
}

export function useLanguage() {
  const value = useContext(Language)
  if (!value) {
    throw Error('Missing LanguageProvider')
  }
  return value
}
