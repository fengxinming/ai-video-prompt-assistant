// 历史记录类型
export interface HistoryItem {
  id: string
  name: string
  content: string
  createdAt: string
}

export interface HistoryState {
  historyList: HistoryItem[]
  addToHistory: (content: string) => void
}

export interface ThemeState {
  themeMode: ThemeMode
  setTheme: (newTheme?: string) => void
  loadTheme: () => void;
  getEffectiveTheme: () => EffectiveTheme
}