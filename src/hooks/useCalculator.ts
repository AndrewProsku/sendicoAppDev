import { useLanguage } from '@/i18n/LanguageProvider'
import { useState } from 'react'
import { calculate } from '@/api/calculator'
import type { Country, Delivery, PackageExample } from '@/models/calculator'

const initial = { zip: '', city: '', weight: '', length: '', width: '', height: '', price: '' }
const numeric = (value: string) => /^\d+([.,]\d+)?$/.test(value.trim()) ? Number(value.replace(',', '.')) : NaN

export function useCalculator() {
  const { t } = useLanguage()
  const [fields, setFields] = useState(initial)
  const [country, setCountry] = useState<Country>()
  const [loading, setLoading] = useState(false)
  const [results, setResults] = useState<Delivery[]>()
  const [error, setError] = useState('')

  function update(values: Partial<typeof initial>, destination = country) {
    setCountry(destination)
    setFields(current => ({ ...current, ...values }))
    setResults(undefined)
    setError('')
  }

  function applyExample({ length, width, height, weight }: PackageExample) {
    update({ length: String(length), width: String(width), height: String(height), weight: String(weight) })
  }

  async function submit() {
    if (loading) {
      return
    }
    const zip = fields.zip.trim()
    if (!country || !zip) {
      return setError(t('validation.required', !country ? t('pages/shipping/estimate.country') : t('pages/welcome/calculate.zip')))
    }
    const weight = numeric(fields.weight)
    const length = numeric(fields.length)
    const width = numeric(fields.width)
    const height = numeric(fields.height)
    if (![weight, length, width, height].every(n => Number.isFinite(n) && n > 0)) {
      return setError(t('validation.numeric', weight > 0 ? t('pages/shipping/estimate.sizes') : t('pages/welcome/calculate.weight')) + ' (> 0)')
    }
    const price = fields.price.trim() ? numeric(fields.price) : undefined
    if (price !== undefined && !Number.isFinite(price)) {
      return setError(t('validation.numeric', t('pages/welcome/calculate.insurance_price')))
    }
    setLoading(true)
    setResults(undefined)
    setError('')
    try {
      setResults(await calculate({
        country_id: country.id, zip, city: fields.city.trim(), weight, length, width, height,
        ...(price === undefined ? {} : { price }),
      }))
    } catch (err) {
      setError(err instanceof Error && err.message === 'HTTP 422'
        ? t('pages/cart.error_try_again')
        : t('pages/errors.try_again_later'))
    } finally {
      setLoading(false)
    }
  }

  return { country, fields, loading, results, error, update, applyExample, submit }
}
