export interface DataItem {
  name: string
  description: string
  categories: string[]
  filePath?: string
}

export type DataTab = 'emotions' | 'expressions' | 'postures' | 'actions' | 'tones' | 'templates' | 'history'

export interface ApiError {
  message: string
  errorFields?: unknown
}
