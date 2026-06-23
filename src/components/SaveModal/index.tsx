'use client'

import { forwardRef, useImperativeHandle, useState } from 'react'
import { App, Form, Input, Modal, Select } from 'antd'
import { MODAL_SIZES, AI_CATEGORIES } from '@/config'
import { saveHistory } from '@/services/templateService'
import { SaveModalRef } from './types'
import styles from './style.module.scss'

const categoryOptions = Object.entries(AI_CATEGORIES).map(([key, label]) => ({
  label,
  value: key,
}))

const SaveModal = forwardRef<SaveModalRef>((_, ref) => {
  const { message } = App.useApp()
  const [isOpen, setIsOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [form] = Form.useForm()

  useImperativeHandle(ref, () => ({
    open(params) {
      form.resetFields()
      form.setFieldsValue({ content: params.content })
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
      setSaving(true)

      const body: Record<string, unknown> = {
        name: values.name.trim(),
        content: values.content,
      }
      if (values.description?.trim()) {
        body.description = values.description.trim()
      }
      if (values.categories?.length > 0) {
        body.categories = values.categories
      }

      await saveHistory(body as any)
      message.success('保存成功')
      handleCancel()
    } catch (err: any) {
      if (err?.errorFields) return
      message.error(err.message || '保存失败')
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal
      title="保存到历史记录"
      open={isOpen}
      onOk={handleOk}
      onCancel={handleCancel}
      width={MODAL_SIZES.medium.width}
      confirmLoading={saving}
      styles={{
        body: { height: MODAL_SIZES.medium.bodyHeight },
      }}
    >
      <Form
        form={form}
        layout="horizontal"
        labelCol={{ style: { minWidth: 56 } }}
        wrapperCol={{ style: { flex: 1 } }}
        className={styles.modalForm}
      >
        <Form.Item
          label="名称"
          name="name"
          rules={[{ required: true, message: '请输入记录名称' }]}
        >
          <Input placeholder="请输入记录名称" maxLength={100} />
        </Form.Item>

        <Form.Item label="描述" name="description">
          <Input.TextArea
            placeholder="选填，简单描述这条记录的用途"
            rows={2}
            maxLength={200}
          />
        </Form.Item>

        <Form.Item label="分类" name="categories">
          <Select
            mode="multiple"
            placeholder="选择分类（可多选）"
            options={categoryOptions}
            allowClear
          />
        </Form.Item>

        <Form.Item
          label="内容"
          name="content"
          rules={[{ required: true, message: '内容不能为空' }]}
        >
          <Input.TextArea
            readOnly
            rows={10}
            placeholder="—"
            className={styles.contentPreview}
          />
        </Form.Item>
      </Form>
    </Modal>
  )
})

SaveModal.displayName = 'SaveModal'

export default SaveModal
export type { SaveModalRef } from './types'
