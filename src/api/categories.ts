import type { Category } from '../models/category.ts'
import { request } from '../services/http.ts'

export async function getPopularCategories() {
  const rows = await request<Category[]>('sendico-categories/popular', { signed: false })
  if (!Array.isArray(rows)) {
    throw Error('Invalid categories response')
  }
  return rows.filter(row => row?.slug && row.title && Array.isArray(row.breadcrumbs) &&
    row.breadcrumbs.length && row.breadcrumbs.every(part => typeof part === 'string' && part.length))
}
