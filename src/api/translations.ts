import type { Locale } from '../i18n/locales.ts'
import { request } from '../services/http.ts'

export async function getTranslations(locale: Locale) {
  const data = await request<Record<string, string>>('translations/' + locale, {
    locale, signed: false, params: { mode: 'front' }, allowUnwrapped: true,
  })
  if (!data || typeof data['pages/app.home'] !== 'string') {
    throw Error('Invalid language pack')
  }
  return data
}
