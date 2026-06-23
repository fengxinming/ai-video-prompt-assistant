'use client'

import { forwardRef, useImperativeHandle, useRef, useState, useEffect } from 'react'
import { Modal, Tooltip, Checkbox, Radio, Tag } from 'antd'
import { HolderOutlined } from '@ant-design/icons'
import { DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors } from '@dnd-kit/core'
import { SortableContext, sortableKeyboardCoordinates, rectSortingStrategy, useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { MODAL_SIZES, PLACEHOLDER_VALUE_SEPARATOR, CATEGORY_LABEL_MAP } from '@/config'
import { DataItem, PlaceholderSelectorModalRef } from './types'
import styles from './style.module.scss'

function SortableTag({ item, onRemove }: { item: DataItem; onRemove: () => void }) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
  } = useSortable({ id: item.name })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  }

  return (
    <Tag
      ref={setNodeRef}
      style={style}
      closable
      onClose={(e) => {
        e.preventDefault()
        onRemove()
      }}
    >
      <span {...attributes} {...listeners} className={styles.tagDragHandle}>
        <HolderOutlined />
      </span>
      {item.name}
    </Tag>
  )
}

const PlaceholderSelectorModal = forwardRef<PlaceholderSelectorModalRef>(
  (_, ref) => {
    const [isOpen, setIsOpen] = useState(false)
    const [allItems, setAllItems] = useState<DataItem[]>([])
    const [selectedItems, setSelectedItems] = useState<DataItem[]>([])
    const [selectedCategory, setSelectedCategory] = useState<string>('all')
    const [allCategories, setAllCategories] = useState<string[]>([])
    const paramsRef = useRef<{
      type: string
      title: string
      initialValue?: string
      onConfirm: (value: string) => void
    } | null>(null)

    const sensors = useSensors(
      useSensor(PointerSensor),
      useSensor(KeyboardSensor, {
        coordinateGetter: sortableKeyboardCoordinates,
      })
    )

    useEffect(() => {
      if (isOpen && paramsRef.current?.type) {
        fetch(`/api/data/${paramsRef.current.type}`)
          .then(res => res.json())
          .then(data => {
            if (Array.isArray(data)) {
              setAllItems(data)
              const cats = new Set<string>()
              data.forEach((item: DataItem) => {
                item.categories?.forEach(cat => cats.add(cat))
              })
              setAllCategories(Array.from(cats))

              // 回显之前已选的内容
              const initialValue = paramsRef.current?.initialValue
              if (initialValue) {
                const initialNames = initialValue
                  .split(PLACEHOLDER_VALUE_SEPARATOR)
                  .map(s => s.trim())
                  .filter(Boolean)
                const preSelected = data.filter((item: DataItem) =>
                  initialNames.includes(item.name),
                )
                if (preSelected.length > 0) {
                  setSelectedItems(preSelected)
                }
              }
            }
          })
          .catch(console.error)
      }
      if (!isOpen) {
        setSelectedItems([])
        setSelectedCategory('all')
        setAllCategories([])
      }
    }, [isOpen])

    useImperativeHandle(ref, () => ({
      open(params) {
        paramsRef.current = params
        setIsOpen(true)
      },
      close: () => setIsOpen(false),
    }))

    const handleToggle = (item: DataItem) => {
      setSelectedItems(prev => {
        const index = prev.findIndex(i => i.name === item.name)
        if (index > -1) {
          return prev.filter(i => i.name !== item.name)
        } else {
          return [...prev, item]
        }
      })
    }

    const isItemSelected = (name: string) => {
      return selectedItems.some(i => i.name === name)
    }

    const handleRemoveSelected = (name: string) => {
      setSelectedItems(prev => prev.filter(i => i.name !== name))
    }

    const handleDragEnd = (event: any) => {
      const { active, over } = event
      if (active.id !== over?.id) {
        setSelectedItems((items) => {
          const oldIndex = items.findIndex(i => i.name === active.id)
          const newIndex = items.findIndex(i => i.name === over.id)
          const newItems = [...items]
          const [removed] = newItems.splice(oldIndex, 1)
          newItems.splice(newIndex, 0, removed)
          return newItems
        })
      }
    }

    const handleCancel = () => {
      setIsOpen(false)
      setSelectedItems([])
      setSelectedCategory('all')
    }

    const handleOk = () => {
      const value = selectedItems.map(i => i.name).join(PLACEHOLDER_VALUE_SEPARATOR)
      handleCancel()
      paramsRef.current?.onConfirm(value)
    }

    return (
      <Modal
        title={paramsRef.current?.title}
        open={isOpen}
        onOk={handleOk}
        onCancel={handleCancel}
        width={MODAL_SIZES.medium.width}
        styles={{
          body: { height: MODAL_SIZES.medium.bodyHeight },
        }}
      >
        <div className={styles.modalContainer}>
          {/* 分类选择 */}
          <div className={styles.categorySection}>
            <Radio.Group
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              optionType="button"
              buttonStyle="solid"
            >
              <Radio.Button value="all">全部</Radio.Button>
              {allCategories.map(cat => (
                <Radio.Button key={cat} value={cat}>{CATEGORY_LABEL_MAP[cat] || cat}</Radio.Button>
              ))}
            </Radio.Group>
          </div>

          {/* 选项列表 */}
          <div className={styles.itemList}>
            {allItems
              .filter(item => {
                if (selectedCategory === 'all') return true
                return item.categories?.includes(selectedCategory)
              })
              .map(item => (
                <div
                  key={item.name}
                  className={`${styles.item} ${isItemSelected(item.name) ? styles.itemSelected : ''}`}
                  onClick={() => handleToggle(item)}
                >
                  <Checkbox checked={isItemSelected(item.name)} />
                  <Tooltip title={item.description}>
                    <span className={styles.itemName}>{item.name}</span>
                  </Tooltip>
                </div>
              ))}
          </div>

          {/* 已选择（可拖拽） */}
          <div className={styles.selectedArea}>
            <div className={styles.selectedLabel}>已选择：</div>
            <div className={styles.selectedList}>
              {selectedItems.length === 0 ? (
                <span className={styles.selectedEmpty}>暂无选择</span>
              ) : (
                <DndContext
                  sensors={sensors}
                  collisionDetection={closestCenter}
                  onDragEnd={handleDragEnd}
                >
                  <SortableContext
                    items={selectedItems.map(i => i.name)}
                    strategy={rectSortingStrategy}
                  >
                    {selectedItems.map(item => (
                      <SortableTag
                        key={item.name}
                        item={item}
                        onRemove={() => handleRemoveSelected(item.name)}
                      />
                    ))}
                  </SortableContext>
                </DndContext>
              )}
            </div>
          </div>
        </div>
      </Modal>
    )
  }
)

PlaceholderSelectorModal.displayName = 'PlaceholderSelectorModal'

export default PlaceholderSelectorModal
export type { DataItem, PlaceholderSelectorModalRef } from './types'
