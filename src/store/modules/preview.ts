import { create } from 'zustand'
import { Descendant } from 'slate'

interface PreviewState {
  editorValue: Descendant[]
  setEditorValue: (value: Descendant[]) => void
  editorVersion: number
  bumpEditorVersion: () => void
  finalResult: string
  setFinalResult: (result: string) => void
}

export const usePreviewStore = create<PreviewState>((set) => ({
  editorValue: [{ children: [{ text: '' }] }],
  setEditorValue: (value) => set({ editorValue: value }),
  editorVersion: 0,
  bumpEditorVersion: () => set((state) => ({ editorVersion: state.editorVersion + 1 })),
  finalResult: '',
  setFinalResult: (result) => set({ finalResult: result }),
}))
