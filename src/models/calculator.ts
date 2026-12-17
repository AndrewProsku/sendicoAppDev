export type Country = { id: number; name: string; code: string }
export type Dimensions = { weight: number; length: number; width: number; height: number }
export type PackageExample = Dimensions & { id: number; name: Record<string, string> }
export type EstimateInput = Dimensions & {
  country_id: number
  zip: string
  city: string
  price?: number
}
export type Delivery = {
  id: number
  title: string
  service: string
  show_service?: boolean
  price: number
  delivery: string
  available: boolean
  max_weight?: number
  max_length?: number
  max_size?: number
  total_size?: number
  box_quantity?: number
  insurance_available?: boolean
  insurance_cost?: number
  insurance_free?: boolean
}
