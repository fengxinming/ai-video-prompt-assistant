import { AI_CATEGORIES, CATEGORY_LABEL_MAP } from '@/config'
import { DataTab } from './types'

export const DATA_TABS: { key: DataTab; label: string }[] = [
  { key: 'emotions', label: '表情' },
  { key: 'expressions', label: '神态' },
  { key: 'postures', label: '姿态' },
  { key: 'actions', label: '动作' },
  { key: 'tones', label: '语气' },
  { key: 'templates', label: '模板库' },
  { key: 'history', label: '历史记录' },
]

export const TYPE_CATEGORIES: Record<string, string[]> = {
  emotions: ['happy', 'sad', 'angry', 'cold'],
  expressions: ['gentle', 'wild', 'weathered', 'melancholy', 'charming', 'authoritative', 'confident', 'shy', 'arrogant', 'romantic'],
  postures: ['standing', 'sitting', 'walking', 'turning', 'hand-gesture', 'body-posture'],
  actions: ['iconic', 'entrance', 'gunfight', 'emotional', 'tender', 'exit', 'swordsmanship', 'qinggong', 'ritual'],
  tones: ['gentle', 'cold', 'affectionate', 'intense', 'humorous', 'weary', 'sorrowful', 'authoritative', 'coquettish', 'heroic'],
}

export const AI_CATEGORY_OPTIONS = Object.entries(AI_CATEGORIES).map(([key, label]) => ({
  value: key,
  label,
}))

export { CATEGORY_LABEL_MAP }
export { AI_CATEGORIES }

/** Table scrollY 高度估算：页面总高度 - (Header + 页面padding + Tabs + toolbar + 表头 + 分页) */
export const TABLE_SCROLL_OFFSET = 360
