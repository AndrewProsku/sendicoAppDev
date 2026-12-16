export interface ApiResponse<T> {
  data: T
}

export interface RequestOptions {
  signed?: boolean
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'
  params?: Record<string, string | number>
}
