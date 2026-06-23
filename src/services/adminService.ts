import { DataItem, DataTab } from '@/app/admin/types'

export async function fetchDataList(tab: DataTab): Promise<DataItem[]> {
  const isSpecial = tab === 'templates' || tab === 'history'
  const url = isSpecial ? `/api/${tab}` : `/api/data/${tab}`
  const res = await fetch(url)
  if (!res.ok) {
    const err = await res.json()
    throw new Error(err.error || '加载失败')
  }
  const json = await res.json()
  return Array.isArray(json) ? json : []
}

export async function fetchItemContent(tab: DataTab, fileName: string): Promise<string> {
  const res = await fetch(`/api/${tab}/${encodeURIComponent(fileName)}`)
  if (!res.ok) throw new Error('加载内容失败')
  const { content } = await res.json()
  return content || ''
}

export async function deleteDataItem(tab: DataTab, name: string): Promise<void> {
  const res = await fetch(`/api/data/${tab}?name=${encodeURIComponent(name)}`, { method: 'DELETE' })
  if (!res.ok) {
    const err = await res.json()
    throw new Error(err.error || '删除失败')
  }
}

export async function deleteSpecialItem(tab: DataTab, fileName: string): Promise<void> {
  const res = await fetch(`/api/${tab}/${encodeURIComponent(fileName)}`, { method: 'DELETE' })
  if (!res.ok) {
    const err = await res.json()
    throw new Error(err.error || '删除失败')
  }
}

export async function saveDataItem(
  tab: DataTab,
  values: { name: string; description: string; categories: string[] },
  editingName?: string,
): Promise<void> {
  if (editingName) {
    const res = await fetch(`/api/data/${tab}?name=${encodeURIComponent(editingName)}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(values),
    })
    if (!res.ok) {
      const err = await res.json()
      throw new Error(err.error || '更新失败')
    }
  } else {
    const res = await fetch(`/api/data/${tab}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(values),
    })
    if (!res.ok) {
      const err = await res.json()
      throw new Error(err.error || '添加失败')
    }
  }
}

export async function saveSpecialItem(
  tab: DataTab,
  values: { name: string; description: string; categories: string[]; content: string },
  editingFileName?: string,
): Promise<void> {
  if (editingFileName) {
    const res = await fetch(`/api/${tab}/${encodeURIComponent(editingFileName)}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(values),
    })
    if (!res.ok) {
      const err = await res.json()
      throw new Error(err.error || '更新失败')
    }
  } else {
    const res = await fetch(`/api/${tab}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(values),
    })
    if (!res.ok) {
      const err = await res.json()
      throw new Error(err.error || '添加失败')
    }
  }
}
