'use client'

import { useThemeStore } from '@/store';
import { useEffect, useState } from 'react'

export default function ThemeProvider({ children }: { children: React.ReactNode }) {
  const { loadTheme } = useThemeStore();

  useEffect(() => {
    // 检测主题：优先使用保存的主题，否则跟随系统
    loadTheme();
  }, [])

  return (
    <>
      {children}
    </>
  )
}
