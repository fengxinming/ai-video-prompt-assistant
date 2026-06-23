'use client'

import { forwardRef, useImperativeHandle, useState } from 'react'
import { App, Form, Input, Modal, Select } from 'antd'
import { MODAL_SIZES } from '@/config'
import { saveDataItem } from '@/services/adminService'
import type { DataEditModalRef, DataEditModalProps } from './types'
import styles from './style.module.scss'

const DataEditModal = forwardRef<DataEditModalRef, DataEditModalProps>(({ activeTab, categoryOptions, onSuccess }, ref) => {
  const { message } = App.useApp()
  const [isOpen, setIsOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [editingName, setEditingName] = useState<string | undefined>(undefined)
  const [form] = Form.useForm()

  useImperativeHandle(ref, () => ({
    open(item) {
      form.resetFields()
      if (item) {
        setEditingName(item.name)
        form.setFieldsValue({
          name: item.name,
          description: item.description || '',
          categories: item.categories || [],
        })
      } else {
        setEditingName(undefined)
      }
      setIsOpen(true)
    },
    close: () => setIsOpen(false),
  }))

  const handleCancel = () => {
    setIsOpen(false)
    form.resetFields()
  }

  const handleOk = async () => {
    try {
      const values = await form.validateFields()
      const body = {
        name: values.name.trim(),
        description: (values.description || '').trim(),
        categories: values.categories || [],
      }
      setSaving(true)
      await saveDataItem(activeTab, body, editingName)
      message.success(editingName ? '更新成功' : '添加成功')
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
      title={editingName ? '编辑' : '新增'}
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
    </Modal>
  )
})

DataEditModal.displayName = 'DataEditModal'

export default DataEditModal
export type { DataEditModalRef } from './types'
