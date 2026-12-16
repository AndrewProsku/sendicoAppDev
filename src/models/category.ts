type Translation = Partial<Record<'ru' | 'en', string>>

export interface Category {
  slug: string
  breadcrumbs: string[]
  title: Translation
  popular_name?: Translation | null
  image?: { link?: string } | null
}
