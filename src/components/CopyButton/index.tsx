'use client'

import { usePreviewStore } from '@/store'
import { App, Button } from 'antd'
import { CopyOutlined } from '@ant-design/icons'
import styles from './style.module.scss'

export default function CopyButton() {
  const { message } = App.useApp()
  const finalResult = usePreviewStore((state) => state.finalResult)

  const handleClick = async () => {
    if (!finalResult.trim()) {
      message.warning('没有可复制的内容，请先生成结果')
      return
    }
    try {
      await navigator.clipboard.writeText(finalResult)
      message.success('复制成功')
    } catch (err) {
      message.error('复制失败')
    }
  }

  return (
    <Button 
      icon={<CopyOutlined />}
      onClick={handleClick}
      size="small"
      className={styles.copyButton}
    >
      复制
    </Button>
  )
}
