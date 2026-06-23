'use client'

import { useInputStore, usePreviewStore } from '@/store'
import { App, Button } from 'antd'
import { PlayCircleOutlined } from '@ant-design/icons'
import { PLACEHOLDER_PREFIX, PLACEHOLDER_SUFFIX, PLACEHOLDER_TYPES } from '@/config'
import styles from './style.module.scss'

export default function ParseButton() {
  const { message } = App.useApp()
  const promptInput = useInputStore((state) => state.promptInput)
  const { setEditorValue, bumpEditorVersion } = usePreviewStore()

  const parseTemplate = (text: string) => {
    let idCounter = 0
    const lines = text.split('\n')
    
    return lines.map(line => {
      const children: any[] = []
      let currentIndex = 0
      const regex = new RegExp(
        `${PLACEHOLDER_PREFIX.replace(/[{}]/g, '\\$&')}(.+?)${PLACEHOLDER_SUFFIX.replace(/[{}]/g, '\\$&')}`,
        'g'
      )
      
      let match
      while ((match = regex.exec(line)) !== null) {
        if (match.index > currentIndex) {
          children.push({ text: line.slice(currentIndex, match.index) })
        }
        
        const placeholderType = match[1]
        if (PLACEHOLDER_TYPES.includes(placeholderType as any)) {
          children.push({
            type: 'placeholder',
            placeholderType,
            __placeholderId: `ph-${idCounter++}`,
            children: [{ text: '' }]
          })
        } else {
          children.push({ text: match[0] })
        }
        
        currentIndex = match.index + match[0].length
      }
      
      if (currentIndex < line.length) {
        children.push({ text: line.slice(currentIndex) })
      }
      
      if (children.length === 0) {
        children.push({ text: '' })
      }
      
      return {
        type: 'paragraph',
        children
      }
    })
  }

  const handleClick = () => {
    if (!promptInput || !promptInput.trim()) {
      message.warning('请输入提示词模板')
      return
    }
    
    const parsedContent = parseTemplate(promptInput)
    bumpEditorVersion()
    setEditorValue(parsedContent)
  }

  return (
    <Button 
      type="primary" 
      onClick={handleClick}
      size="small"
      icon={<PlayCircleOutlined />}
      className={styles.parseButton}
    >
      开始解析
    </Button>
  )
}
