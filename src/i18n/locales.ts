export const locales = {
  en: { name: 'English', flag: '🇺🇸' },
  es: { name: 'Español', flag: '🇪🇸' },
  pt: { name: 'Português', flag: '🇵🇹' },
  ru: { name: 'Русский', flag: '🇷🇺' },
  zh: { name: '简体中文', flag: '🇨🇳' },
  ja: { name: '日本語', flag: '🇯🇵' },
  fr: { name: 'Français', flag: '🇫🇷' },
  it: { name: 'Italiano', flag: '🇮🇹' },
  ms: { name: 'Bahasa Melayu', flag: '🇲🇾' },
  de: { name: 'Deutsch', flag: '🇩🇪' },
  hi: { name: 'हिन्दी', flag: '🇮🇳' },
  ko: { name: '한국어', flag: '🇰🇷' },
  th: { name: 'ไทย', flag: '🇹🇭' },
  fil: { name: 'Filipino', flag: '🇵🇭' },
  tr: { name: 'Türkçe', flag: '🇹🇷' },
  vi: { name: 'Tiếng Việt', flag: '🇻🇳' },
  id: { name: 'Bahasa Indonesia', flag: '🇮🇩' },
  pl: { name: 'Polski', flag: '🇵🇱' },
  nl: { name: 'Nederlands', flag: '🇳🇱' },
  ar: { name: 'العربية', flag: '🇦🇪' },
} as const

export type Locale = keyof typeof locales
export const codes = Object.keys(locales) as Locale[]

export function localePath(path: string, locale: Locale) {
  if (!path.startsWith('/') || path.startsWith('//')) {
    return path
  }
  const first = path.split(/[/?#]/)[1]
  const rest = Object.hasOwn(locales, first) ? path.slice(first.length + 1) || '/' : path
  return locale === 'en' ? rest : '/' + locale + rest
}
