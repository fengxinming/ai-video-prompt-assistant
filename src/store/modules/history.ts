import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { HistoryState } from './types'

export const useHistoryStore = create<HistoryState>()(
  persist(
    (set) => ({
      historyList: [],
      addToHistory: (content) => set((state) => ({
        historyList: [
          ...state.historyList,
          {
            id: Date.now().toString(),
            name: `记录 ${new Date().toLocaleString()}`,
            content,
            createdAt: new Date().toISOString()
          }
        ]
      })),
    }),
    {
      name: 'history-storage',
    }
  )
)
