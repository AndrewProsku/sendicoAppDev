import type { Locale } from '../i18n/locales.ts'

export interface ApiResponse<T> {
  data: T
}

export interface RequestOptions {
  locale?: Locale
  allowUnwrapped?: boolean
  signed?: boolean
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'
  params?: Record<string, string | number>
}
