import type { ThemeMode, EffectiveTheme } from '@/components/ThemeProvider/types'

/** Zustand persist 存储 key，与 store/theme.ts 和内联脚本保持一致 */
export const THEME_STORAGE_KEY = 'theme-storage'

/** 读取系统级主题偏好 */
export function getSystemTheme(): EffectiveTheme {
  if (typeof window === 'undefined') return 'light'
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

/** 根据用户选择的模式解析出实际生效的主题 */
export function resolveEffectiveTheme(mode: ThemeMode): EffectiveTheme {
  return mode === 'system' ? getSystemTheme() : mode
}

/** 将主题应用到 document.documentElement 的 data-theme 属性 */
export function applyTheme(theme: EffectiveTheme): void {
  if (typeof document !== 'undefined') {
    document.documentElement.setAttribute('data-theme', theme)
  }
}
