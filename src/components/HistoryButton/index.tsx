'use client'

import { useInputStore } from '@/store'
import { Button } from 'antd'
import { HistoryOutlined } from '@ant-design/icons'
import styles from './style.module.scss'
import { useRef } from 'react'
import { TemplateModalRef } from '../TemplateModal/types'
import TemplateModal from '../TemplateModal'

export default function HistoryButton() {
  const templateModalRef = useRef<TemplateModalRef>(null);
  const setPromptInput = useInputStore((state) => state.setPromptInput);

  const handleClick = () => {
    templateModalRef.current?.open({
      title: '历史记录',
      type: 'history',
      onConfirm(content) {
        setPromptInput(content);
      },
    })
  }

  return (
    <>
      <Button 
        icon={<HistoryOutlined />}
        onClick={handleClick}
        size="small"
        className={styles.historyButton}
      >
        历史记录
      </Button>
      <TemplateModal ref={templateModalRef} />
    </>
  )
}
