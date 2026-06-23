'use client'

import { useRef } from 'react'
import { usePreviewStore } from '@/store'
import { App, Button } from 'antd'
import { SaveOutlined } from '@ant-design/icons'
import SaveModal from '../SaveModal'
import type { SaveModalRef } from '../SaveModal/types'
import styles from './style.module.scss'

export default function SaveButton() {
  const { message } = App.useApp()
  const finalResult = usePreviewStore((state) => state.finalResult)
  const modalRef = useRef<SaveModalRef>(null)

  const handleClick = () => {
    if (!finalResult.trim()) {
      message.warning('没有可保存的内容，请先生成结果')
      return
    }
    modalRef.current?.open({ content: finalResult })
  }

  return (
    <>
      <Button 
        type="primary"
        onClick={handleClick}
        size="small"
        icon={<SaveOutlined />}
        className={styles.saveButton}
      >
        保存
      </Button>
      <SaveModal ref={modalRef} />
    </>
  )
}
