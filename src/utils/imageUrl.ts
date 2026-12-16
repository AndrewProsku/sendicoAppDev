export function imageUrl(path: string) {
  if (typeof __DEV__ !== 'undefined' && __DEV__ && typeof path === 'string' &&
      /^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?\/storage\//.test(path)) {
    const base = new URL(process.env.EXPO_PUBLIC_API_URL!)
    if (base.hostname.endsWith('.ngrok-free.app')) {
      const local = new URL(path)
      return base.origin + local.pathname + local.search
    }
  }
  return path
}
