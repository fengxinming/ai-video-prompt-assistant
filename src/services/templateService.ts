import { AICategoryKey, SaveHistoryParams, Template } from './types'

export async function getTemplates(category?: AICategoryKey): Promise<Template[]> {
  const url = category ? `/api/templates?category=${category}` : '/api/templates'
  const response = await fetch(url)
  if (!response.ok) {
    throw new Error('Failed to load templates')
  }
  return response.json()
}

export async function getTemplateContent(filePath: string): Promise<string> {
  const name = filePath.replace('data/templates/', '')
  const response = await fetch(`/api/templates/${encodeURIComponent(name)}`)
  if (!response.ok) {
    throw new Error('Failed to load template content')
  }
  const data = await response.json()
  return data.content
}

export async function getHistory(category?: AICategoryKey): Promise<Template[]> {
  const url = category ? `/api/history?category=${category}` : '/api/history'
  const response = await fetch(url)
  if (!response.ok) {
    throw new Error('Failed to load history')
  }
  return response.json()
}

export async function getHistoryContent(filePath: string): Promise<string> {
  const response = await fetch(`/api/history/${encodeURIComponent(filePath)}`)
  if (!response.ok) {
    throw new Error('Failed to load history content')
  }
  const data = await response.json()
  return data.content
}

export async function saveHistory(params: SaveHistoryParams): Promise<void> {
  const response = await fetch('/api/history', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  })
  if (!response.ok) {
    const err = await response.json().catch(() => ({ error: '保存失败' }))
    throw new Error(err.error || '保存失败')
  }
}
