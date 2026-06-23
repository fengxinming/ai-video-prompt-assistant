import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface InputState {
  promptInput: string
  setPromptInput: (input: string) => void
}

export const useInputStore = create<InputState>()(
  persist(
    (set) => ({
      promptInput: '',
      setPromptInput: (input) => set({ promptInput: input }),
    }),
    {
      name: 'input-storage',
    }
  )
)
