import type { Country, Delivery, EstimateInput, PackageExample } from '../models/calculator.ts'
import { request } from '../services/http.ts'
import type { RequestOptions } from '../models/http.ts'

async function list<T>(path: string, options: RequestOptions = {}) {
  const rows = await request<T[]>(path, { ...options, signed: false })
  if (!Array.isArray(rows)) {
    throw Error('Invalid calculator response')
  }
  return rows
}

export const getExamples = () => list<PackageExample>('calculator/examples')
export const searchCountries = (search: string) => list<Country>('countries', { params: { search } })
export const calculate = (params: EstimateInput) => list<Delivery>('calculate', { method: 'POST', params })
