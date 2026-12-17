export const site = process.env.EXPO_PUBLIC_SITE_URL || 'https://sendico.com'

export function webUrl(path?: string) {
  if (!path || typeof path !== 'string') {
    return
  }
  try {
    const url = new URL(path, site)
    if (url.protocol === 'https:') {
      return url.href
    }
  } catch { return }
}
