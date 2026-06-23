'use client'

import { Dropdown } from 'antd'
import type { MenuProps } from 'antd'
import { useThemeStore } from '@/store'
import { SunOutlined, MoonOutlined, DesktopOutlined } from '@ant-design/icons'
import styles from './style.module.scss'

export default function ThemeToggle() {
  const themeMode = useThemeStore((state) => state.themeMode)
  const setTheme = useThemeStore((state) => state.setTheme)

  const handleMenuClick: MenuProps['onClick'] = ({ key }) => {
    setTheme(key)
  }

  const getSelectedKey = () => {
    switch (themeMode) {
      case 'light':
      case 'dark':
        return themeMode
      default:
        return 'system'
    }
  }

  const items: MenuProps['items'] = [
    {
      key: 'system',
      label: '💻 跟随系统',
    },
    {
      key: 'light',
      label: '☀️ 浅色主题',
    },
    {
      key: 'dark',
      label: '🌙 暗黑主题',
    },
  ]

  return (
    <Dropdown 
      menu={{ 
        items, 
        onClick: handleMenuClick,
        selectedKeys: [getSelectedKey()]
      }} 
      trigger={['hover']} 
      placement="bottomRight"
    >
      <button className={styles.themeToggle} title="切换主题">
        {
          themeMode === 'system' ? <DesktopOutlined /> :
          themeMode === 'light' ? <SunOutlined /> :
          themeMode === 'dark' ? <MoonOutlined /> : <DesktopOutlined />
        }
      </button>
    </Dropdown>
  )
}
