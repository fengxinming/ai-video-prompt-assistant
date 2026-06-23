import { ThemeMode } from '@/components/ThemeProvider/types'
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { ThemeState } from './types'
import { resolveEffectiveTheme, applyTheme, THEME_STORAGE_KEY } from '@/utils/theme'

const modes: ThemeMode[] = ['light', 'dark', 'system']

export const useThemeStore = create<ThemeState>()(
  persist(
    (set, get) => ({
      themeMode: 'system',
      setTheme(theme) {
        const currentIndex = theme ? modes.indexOf(theme as ThemeMode) : -1
        const newTheme = modes[currentIndex] || 'system'
        const effectiveTheme = resolveEffectiveTheme(newTheme)
        applyTheme(effectiveTheme)
        set({ themeMode: newTheme })
      },
      loadTheme() {
        const { setTheme, themeMode } = get()
        setTheme(themeMode)
      },
      getEffectiveTheme() {
        const { themeMode } = get()
        return resolveEffectiveTheme(themeMode)
      },
    }),
    {
      name: THEME_STORAGE_KEY,
    }
  )
)
