import { StorageKeys } from "./types"

export const MODAL_SIZES = {
  large: { width: 960, height: 720, bodyHeight: 720 - 116 },
  medium: { width: 720, height: 540, bodyHeight: 540 - 116 },
  small: { width: 480, height: 360, bodyHeight: 360 - 116 },
}

export const DEFAULT_THEME = 'system'

export const API_BASE_URL = '/api'

export const STORAGE_KEYS: StorageKeys = {
  THEME: 'prompt-tool-theme',
  HISTORY: 'prompt-tool-history',
}

// 模板列表过滤模式：'client' 客户端过滤（数据量小时使用），'server' 服务端过滤（数据量大时使用）
export const TEMPLATE_FILTER_MODE: 'client' | 'server' = 'client'

// 占位符符号配置
export const PLACEHOLDER_PREFIX = '{{'
export const PLACEHOLDER_SUFFIX = '}}'

// 占位符多选值的分隔符（默认中文逗号）
export const PLACEHOLDER_VALUE_SEPARATOR = '，'

// 支持的占位符类型
export const PLACEHOLDER_TYPES = ['表情', '神态', '姿态', '动作', '语气']

// 占位符数据分类的中文显示映射（英文 key → 中文 label）
export const CATEGORY_LABEL_MAP: Record<string, string> = {
  // 表情
  happy: '高兴',
  sad: '悲伤',
  angry: '愤怒',
  cold: '冷酷',
  // 神态
  gentle: '温柔',
  wild: '不羁',
  weathered: '沧桑',
  melancholy: '忧郁',
  charming: '妩媚',
  authoritative: '威严',
  confident: '自信',
  shy: '娇羞',
  arrogant: '跋扈',
  romantic: '风流',
  // 姿态
  standing: '站姿',
  sitting: '坐姿',
  walking: '步态',
  turning: '转身',
  'hand-gesture': '手势',
  'body-posture': '体态',
  // 动作
  iconic: '经典动作',
  entrance: '登场',
  gunfight: '枪战动作',
  emotional: '情绪动作',
  tender: '柔情动作',
  exit: '退场',
  swordsmanship: '剑术动作',
  qinggong: '轻功',
  ritual: '礼仪动作',
  // 语气
  intense: '激烈',
  humorous: '诙谐',
  weary: '疲惫',
  sorrowful: '悲凉',
  affectionate: '深情',
  coquettish: '娇媚',
  heroic: '豪气',
}

// AI 分类配置
export const AI_CATEGORIES: Record<string, string> = {
  jimeng: '即梦AI',
  doubao: '豆包AI',
  jianying: '剪映AI',
  happyHorse: 'Happy Horse',
};