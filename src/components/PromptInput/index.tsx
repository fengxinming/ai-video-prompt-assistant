'use client'

import { useInputStore } from '@/store'
import { Input } from 'antd'
import styles from './style.module.scss'

export default function PromptInput() {
  const { promptInput, setPromptInput } = useInputStore()

  return (
    <Input.TextArea 
      placeholder="请输入提示词模板..."
      value={promptInput}
      onChange={(e) => setPromptInput(e.target.value)}
      rows={6}
      className={styles.promptInput}
    />
  )
}
