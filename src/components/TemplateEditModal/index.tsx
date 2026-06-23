'use client'

import { forwardRef, useImperativeHandle, useState } from 'react'
import { App, Form, Input, Modal, Select } from 'antd'
import { MODAL_SIZES } from '@/config'
import { fetchItemContent, saveSpecialItem } from '@/services/adminService'
import type { TemplateEditModalRef, TemplateEditModalProps } from './types'
import styles from './style.module.scss'

const getFileName = (tab: string, record: { name: string; filePath?: string }) => {
  if (tab === 'templates') {
    return record.filePath ? record.filePath.split('/').pop()! : record.name
  }
  return record.filePath || record.name
}

const TemplateEditModal = forwardRef<TemplateEditModalRef, TemplateEditModalProps>(({ activeTab, categoryOptions, onSuccess }, ref) => {
  const { message } = App.useApp()
  const [isOpen, setIsOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [contentLoading, setContentLoading] = useState(false)
  const [editContent, setEditContent] = useState('')
  const [editingFileName, setEditingFileName] = useState<string | undefined>(undefined)
  const [form] = Form.useForm()

  useImperativeHandle(ref, () => ({
    open(item) {
      form.resetFields()
      setEditContent('')
      if (item) {
        const fileName = getFileName(activeTab, item)
        setEditingFileName(fileName)
        form.setFieldsValue({
          name: item.name,
          description: item.description || '',
          categories: item.categories || [],
        })
        // 加载内容
        setContentLoading(true)
        fetchItemContent(activeTab, fileName)
          .then((content) => setEditContent(content))
          .catch((err: unknown) => {
            setEditContent('')
            message.error((err as Error).message || '加载内容失败')
          })
          .finally(() => setContentLoading(false))
      } else {
        setEditingFileName(undefined)
      }
      setIsOpen(true)
    },
    close: () => setIsOpen(false),
  }))

  const handleCancel = () => {
    setIsOpen(false)
    form.resetFields()
    setEditContent('')
  }

  const handleOk = async () => {
    try {
      const values = await form.validateFields()
      const body = {
        name: values.name.trim(),
        description: (values.description || '').trim(),
        categories: values.categories || [],
        content: editContent,
      }
      setSaving(true)
      await saveSpecialItem(activeTab, body, editingFileName)
      message.success(editingFileName ? '更新成功' : '添加成功')
      handleCancel()
      onSuccess()
    } catch (err: unknown) {
      if ((err as { errorFields?: unknown }).errorFields) return
      message.error((err as Error).message || '提交失败')
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal
      title={editingFileName ? '编辑' : '新增'}
      open={isOpen}
      onOk={handleOk}
      onCancel={handleCancel}
      width={MODAL_SIZES.medium.width}
      confirmLoading={saving}
      styles={{ body: { height: MODAL_SIZES.medium.bodyHeight } }}
    >
      <Form form={form} layout="vertical" className={styles.modalForm}>
        <Form.Item name="name" label="名称" rules={[{ required: true, message: '请输入名称' }]}>
          <Input placeholder="请输入名称" maxLength={50} />
        </Form.Item>
        <Form.Item name="description" label="描述">
          <Input.TextArea rows={3} placeholder="请输入描述" maxLength={500} />
        </Form.Item>
        <Form.Item name="categories" label="分类">
          <Select mode="multiple" placeholder="选择分类（可多选）" options={categoryOptions} allowClear />
        </Form.Item>
      </Form>
      <div className={styles.contentSection}>
        <div className={styles.contentLabel}>内容</div>
        <Input.TextArea
          className={styles.contentTextarea}
          rows={12}
          value={editContent}
          onChange={(e) => setEditContent(e.target.value)}
          placeholder="请输入内容"
          disabled={contentLoading}
        />
      </div>
    </Modal>
  )
})

TemplateEditModal.displayName = 'TemplateEditModal'

export default TemplateEditModal
export type { TemplateEditModalRef } from './types'
