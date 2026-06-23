'use client'

import { App, ConfigProvider, theme } from 'antd'
import zhCN from 'antd/locale/zh_CN'
import { useEffect, useState } from 'react'
import type { AntdProviderProps } from './types'

export default function AntdProvider({ children }: AntdProviderProps) {
  const [themeMode, setThemeMode] = useState<'light' | 'dark'>('light')

  useEffect(() => {
    // 从 data-theme 属性获取当前主题
    const currentTheme = document.documentElement.getAttribute('data-theme') as 'light' | 'dark' | null
    if (currentTheme) {
      setThemeMode(currentTheme)
    } else {
      // 默认跟随系统
      const isDarkMode = window.matchMedia('(prefers-color-scheme: dark)').matches
      setThemeMode(isDarkMode ? 'dark' : 'light')
    }

    // 监听 data-theme 变化
    const observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        if (mutation.attributeName === 'data-theme') {
          const newTheme = document.documentElement.getAttribute('data-theme') as 'light' | 'dark'
          if (newTheme) {
            setThemeMode(newTheme)
          }
        }
      })
    })

    observer.observe(document.documentElement, { attributes: true })
    return () => observer.disconnect()
  }, [])

  return (
    <ConfigProvider
      locale={zhCN}
      theme={{
        algorithm: themeMode === 'dark' ? theme.darkAlgorithm : theme.defaultAlgorithm,
      }}
    >
      <App>
        {children}
      </App>
    </ConfigProvider>
  )
}