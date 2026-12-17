import type { Locale } from '../i18n/locales.ts'
import { hmac } from '@noble/hashes/hmac'
import { sha256 } from '@noble/hashes/sha2'
import { bytesToHex } from '@noble/hashes/utils'

import type { ApiResponse, RequestOptions } from '../models/http.ts'
import { site } from '../utils/webUrl.ts'

let language: Locale = 'en'

export function setApiLanguage(locale: Locale) {
  language = locale
}

export async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = 'GET', params = {} } = options
  const base = process.env.EXPO_PUBLIC_API_URL?.trim().replace(/\/+$/, '')
  const key = process.env.EXPO_PUBLIC_SENDICO_SECURE_KEY
  if (!base || (options.signed !== false && !key)) {
    throw Error('Missing API configuration')
  }
  const endpoint = new URL(base)
  if (endpoint.pathname === '/') {
    endpoint.pathname = '/api'
  }
  if (endpoint.protocol !== 'https:' || endpoint.pathname !== '/api' ||
      endpoint.search || endpoint.hash || endpoint.username || endpoint.password) {
    throw Error('Expected HTTPS backend URL ending in /api')
  }
  if (!/^[a-zA-Z0-9_-]+(?:\/[a-zA-Z0-9_-]+)*$/.test(path)) {
    throw Error('Expected relative API path')
  }
  endpoint.pathname += '/' + path
  const keys = Object.keys(params).sort()
  const entries = keys.map(key => [key, String(params[key])])
  if (method === 'GET') {
    for (const [key, value] of entries) {
      endpoint.searchParams.set(key, value)
    }
  }
  let auth: Record<string, string> = {}
  if (options.signed !== false && key) {
    const body = keys.length ? Object.fromEntries(entries.map(([key, value]) =>
      [key, value === '' ? null : value.trim().replaceAll('\n', '')]
    )) : []
    const nonce = globalThis.crypto?.randomUUID?.() ?? (await import('expo-crypto')).randomUUID()
    const timestamp = Math.floor(Date.now() / 1000)
    // Nuxt signs the query as body, preserving this JSON field order.
    const message = JSON.stringify({ url: endpoint.pathname, body, nonce, timestamp })
    auth = {
      'x-sendico-signature': bytesToHex(hmac(sha256, key, message)),
      'x-sendico-nonce': nonce,
      'x-sendico-timestamp': String(timestamp),
      'x-secure-key': key
    }
  }
  const debug = typeof __DEV__ !== 'undefined' && __DEV__ && path === 'banners' && !options.signed
  if (debug) {
    console.log('[banners]', method, endpoint.href)
  }
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 12000)
  try {
    const response = await fetch(endpoint.href, {
      method,
      body: method === 'GET' ? undefined : JSON.stringify(params),
      signal: controller.signal, redirect: 'error',
      headers: {
        ...(method === 'GET' ? {} : { 'Content-Type': 'application/json' }),
        Accept: 'application/json',
        Referer: site,
        'SENDICO-LANGUAGE': options.locale ?? language,
        ...(endpoint.hostname.endsWith('.ngrok-free.app') ? { 'ngrok-skip-browser-warning': 'true' } : {}),
        ...auth
      }
    })
    if (debug) {
      console.log('[banners] HTTP', response.status, response.headers.get('content-type'))
    }
    if (!response.ok) {
      throw Error('HTTP ' + response.status)
    }
    const result = await response.json() as ApiResponse<T>
    if (debug && Array.isArray(result.data)) {
      console.log('[banners] count:', result.data.length, 'first item fields:', Object.keys(result.data[0] ?? {}))
    }
    if (options.allowUnwrapped && result.data == null) {
      return result as T
    }
    return result.data
  } finally {
    clearTimeout(timeout)
  }
}
