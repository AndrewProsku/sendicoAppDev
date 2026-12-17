import type { Banner } from '../models/banner.ts'
import { request } from '../services/http.ts'
import { webUrl } from '../utils/webUrl.ts'

import { imageUrl } from '../utils/imageUrl.ts'

export async function getBanners() {
  const rows = await request<Banner[]>('banners', { signed: false, params: { banners_location: 'main' } })
  if (!Array.isArray(rows)) {
    throw Error('Invalid banner response')
  }
  return rows.filter(Boolean).map(row => ({
    ...row,
    mobile_banner: imageUrl(row.mobile_banner),
    desktop_banner: imageUrl(row.desktop_banner),
  })).filter(row => webUrl(row.mobile_banner) || webUrl(row.desktop_banner))
}
