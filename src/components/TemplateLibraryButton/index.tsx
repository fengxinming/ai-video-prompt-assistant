'use client'

import { useInputStore } from '@/store'
import { Button } from 'antd'
import { BulbOutlined } from '@ant-design/icons'
import styles from './style.module.scss'
import TemplateModal from '../TemplateModal'
import { useRef } from 'react'
import { TemplateModalRef } from '../TemplateModal/types'

export default function TemplateLibraryButton() {
  const templateModalRef = useRef<TemplateModalRef>(null);
  const setPromptInput = useInputStore((state) => state.setPromptInput);

  const handleClick = () => {
    templateModalRef.current?.open({
      title: '模板库',
      type: 'template',
      onConfirm(content) {
        setPromptInput(content);
      },
    })
  }

  return (
    <>
      <Button 
        icon={<BulbOutlined />}
        onClick={handleClick}
        size="small"
        className={styles.templateLibraryButton}
      >
        模板库
      </Button>
      <TemplateModal ref={templateModalRef} />
    </>
  )
}
