export interface Banner {
  id: number
  mobile_banner: string
  desktop_banner: string
  redirect_path: string
  alt_text?: Record<string, string>
}
