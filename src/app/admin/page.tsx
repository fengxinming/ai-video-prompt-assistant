'use client'

import { useState, useEffect, useCallback, useRef, useMemo } from 'react'
import { App, Tabs, Table, Button, Popconfirm, Space } from 'antd'
import { PlusOutlined, EditOutlined, DeleteOutlined, ReloadOutlined } from '@ant-design/icons'
import { CATEGORY_LABEL_MAP, AI_CATEGORIES } from '@/config'
import { fetchDataList, deleteDataItem, deleteSpecialItem } from '@/services/adminService'
import { DATA_TABS, TYPE_CATEGORIES, AI_CATEGORY_OPTIONS, TABLE_SCROLL_OFFSET } from './constants'
import DataEditModal from '@/components/DataEditModal'
import type { DataEditModalRef } from '@/components/DataEditModal'
import TemplateEditModal from '@/components/TemplateEditModal'
import type { TemplateEditModalRef } from '@/components/TemplateEditModal'
import type { ColumnsType } from 'antd/es/table'
import type { DataItem, DataTab } from './types'
import styles from './style.module.scss'

const tabItems = DATA_TABS.map((t) => ({ key: t.key, label: t.label }))

const isSpecialTab = (tab: DataTab) => tab === 'templates' || tab === 'history'

const getFileName = (tab: DataTab, record: DataItem) => {
  if (tab === 'templates') {
    return record.filePath ? record.filePath.split('/').pop()! : record.name
  }
  if (tab === 'history') {
    return record.filePath || record.name
  }
  return record.name
}

export default function AdminPage() {
  const { message } = App.useApp()
  const [activeTab, setActiveTab] = useState<DataTab>('emotions')
  const [items, setItems] = useState<DataItem[]>([])
  const [loading, setLoading] = useState(false)

  const dataEditModalRef = useRef<DataEditModalRef>(null)
  const templateEditModalRef = useRef<TemplateEditModalRef>(null)

  const fetchData = useCallback(async (tab: DataTab) => {
    setLoading(true)
    try {
      const data = await fetchDataList(tab)
      setItems(data)
    } catch (err: unknown) {
      message.error((err as Error).message || '加载数据失败')
    } finally {
      setLoading(false)
    }
  }, [message])

  const handleTabChange = (key: string) => {
    const tab = key as DataTab
    setActiveTab(tab)
    setItems([])
    fetchData(tab)
  }

  useEffect(() => {
    fetchData('emotions')
  }, [])  // eslint-disable-line react-hooks/exhaustive-deps

  const handleAdd = () => {
    const ref = isSpecialTab(activeTab) ? templateEditModalRef : dataEditModalRef
    ref.current?.open()
  }

  const handleEdit = (record: DataItem) => {
    const ref = isSpecialTab(activeTab) ? templateEditModalRef : dataEditModalRef
    ref.current?.open(record)
  }

  const handleDelete = async (record: DataItem) => {
    try {
      if (isSpecialTab(activeTab)) {
        const fileName = getFileName(activeTab, record)
        await deleteSpecialItem(activeTab, fileName)
      } else {
        await deleteDataItem(activeTab, record.name)
      }
      message.success('删除成功')
      fetchData(activeTab)
    } catch (err: unknown) {
      message.error((err as Error).message || '删除失败')
    }
  }

  const categoryOptions = useMemo(() => {
    if (isSpecialTab(activeTab)) return AI_CATEGORY_OPTIONS
    const cats = TYPE_CATEGORIES[activeTab] || []
    return cats.map((k) => ({ value: k, label: CATEGORY_LABEL_MAP[k] || k }))
  }, [activeTab])

  const onEditSuccess = () => fetchData(activeTab)

  const columns: ColumnsType<DataItem> = [
    {
      title: '名称',
      dataIndex: 'name',
      key: 'name',
      width: 160,
    },
    {
      title: '描述',
      dataIndex: 'description',
      key: 'description',
      ellipsis: true,
      render: (v: string) => v || '-',
    },
    {
      title: '分类',
      dataIndex: 'categories',
      key: 'categories',
      width: 240,
      render: (cats: string[] | undefined) =>
        cats && cats.length > 0
          ? cats.map((c) => (
              <span key={c} className={styles.categoryTag}>
                {isSpecialTab(activeTab)
                  ? AI_CATEGORIES[c as keyof typeof AI_CATEGORIES]
                  : CATEGORY_LABEL_MAP[c] || c}
              </span>
            ))
          : '-',
    },
    {
      title: '操作',
      key: 'actions',
      width: 160,
      render: (_: unknown, record: DataItem) => (
        <Space size="small">
          <Button size="small" icon={<EditOutlined />} onClick={() => handleEdit(record)}>
            编辑
          </Button>
          <Popconfirm title="确定删除？" onConfirm={() => handleDelete(record)}>
            <Button size="small" danger icon={<DeleteOutlined />} />
          </Popconfirm>
        </Space>
      ),
    },
  ]

  return (
    <div className={styles.adminPage}>
      <Tabs activeKey={activeTab} onChange={handleTabChange} items={tabItems} />

      <div className={styles.toolbar}>
        <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
          新增
        </Button>
        <Button icon={<ReloadOutlined />} onClick={() => fetchData(activeTab)} loading={loading}>
          刷新
        </Button>
      </div>

      <Table
        dataSource={items}
        columns={columns}
        rowKey={(record) => record.name + (record.filePath || '')}
        loading={loading}
        pagination={{ pageSize: 20, showSizeChanger: true, showTotal: (total) => `共 ${total} 条` }}
        size="middle"
        scroll={{ y: `calc(100vh - ${TABLE_SCROLL_OFFSET}px)` }}
        locale={{ emptyText: '暂无数据' }}
      />

      <DataEditModal
        ref={dataEditModalRef}
        activeTab={activeTab}
        categoryOptions={categoryOptions}
        onSuccess={onEditSuccess}
      />

      <TemplateEditModal
        ref={templateEditModalRef}
        activeTab={activeTab as 'templates' | 'history'}
        categoryOptions={categoryOptions}
        onSuccess={onEditSuccess}
      />
    </div>
  )
}
