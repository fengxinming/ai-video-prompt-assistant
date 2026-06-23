'use client'

import { usePreviewStore } from '@/store'
import { App, Button } from 'antd'
import { EditOutlined } from '@ant-design/icons'
import styles from './style.module.scss'
import { PlaceholderNode } from './types'

const isPlaceholderNode = (node: any): node is PlaceholderNode => {
  return node && node.type === 'placeholder'
}

const serializeNode = (node: any): string => {
  if (isPlaceholderNode(node)) {
    return node.value || `{{${node.placeholderType}}}`
  }
  
  if (node.children) {
    return node.children.map((child: any) => serializeNode(child)).join('')
  }
  
  return node.text || ''
}

const serializeToText = (nodes: any[]): string => {
  return nodes.map(node => serializeNode(node)).join('\n')
}

export default function GenerateButton() {
  const { message } = App.useApp()
  const { editorValue, setFinalResult } = usePreviewStore()

  const handleClick = () => {
    if (!editorValue || editorValue.length === 0) {
      message.warning('预览框没有内容')
      return
    }
    
    const result = serializeToText(editorValue)
    if (!result.trim()) {
      message.warning('预览框没有内容')
      return
    }
    setFinalResult(result)
  }

  return (
    <Button 
      type="primary"
      onClick={handleClick}
      size="small"
      icon={<EditOutlined />}
      className={styles.generateButton}
    >
      生成结果
    </Button>
  )
}