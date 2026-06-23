'use client'

import { forwardRef, useImperativeHandle, useRef, useState, useMemo, useEffect } from 'react'
import { Modal, Tooltip, Input, Select } from 'antd'
import { getTemplates, getTemplateContent, getHistory, getHistoryContent } from '@/services/templateService'
import { AI_CATEGORIES, MODAL_SIZES, TEMPLATE_FILTER_MODE } from '@/config'
import { OpenParams, TemplateModalRef } from './types'
import { AICategoryKey, Template } from '@/services/types'
import styles from './style.module.scss'

const categoryOptions = [
  { value: 'all', label: '所有' }
].concat(Object.keys(AI_CATEGORIES).map((key) => ({
  value: key,
  label: AI_CATEGORIES[key as keyof typeof AI_CATEGORIES],
})));

const TemplateModal = forwardRef<TemplateModalRef>(
  (_, ref) => {
  const [isOpen, setIsOpen] = useState(false);
  const [allTemplates, setAllTemplates] = useState<Template[] | null>(null)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [content, setContent] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<AICategoryKey>('all')
  const paramsRef = useRef<OpenParams | null>(null);

  const fetchTemplates = (category?: AICategoryKey) => {
    const fetchFn = paramsRef.current!.type === 'template' ? getTemplates : getHistory
    const categoryParam = TEMPLATE_FILTER_MODE === 'client' ? undefined : category
    fetchFn(categoryParam).then(
      setAllTemplates, 
      (error) => console.error('Failed to load templates:', error)
    )
  }

  const handleSelect = (template: Template) => {
    setSelectedId(template.name)
    const fetchContent = paramsRef.current!.type === 'template' ? getTemplateContent : getHistoryContent
    fetchContent(template.filePath).then(
      setContent,
      (error) => console.error('Failed to load template content:', error)
    )
  }

  const handleCancel = () => {
    setIsOpen(false);
    setSelectedId(null);
    setContent('');
    setAllTemplates(null);
    setSelectedCategory('all');
  }

  const handleOk = () => {
    if (content) {
      handleCancel();
      paramsRef.current?.onConfirm(content);
    }
  }

  useImperativeHandle(ref, () => ({
    open(params) {
      paramsRef.current = params;
      fetchTemplates();
      setIsOpen(true);
    },
    close: handleCancel,
  }));

  // 服务端过滤模式：分类变化时重新请求数据
  useEffect(() => {
    if (isOpen && TEMPLATE_FILTER_MODE === 'server') {
      fetchTemplates(selectedCategory);
    }
  }, [selectedCategory, isOpen]);

  // 客户端过滤：根据选中分类过滤模板
  const displayedTemplates = useMemo(() => {
    if (!allTemplates) return null;
    if (TEMPLATE_FILTER_MODE === 'server') return allTemplates;
    if (selectedCategory === 'all') return allTemplates;
    
    return allTemplates.filter((template) => {
      if (!template.categories || template.categories.length === 0) return true;
      return template.categories.includes(selectedCategory);
    });
  }, [allTemplates, selectedCategory]);

  return (
    <Modal
      title={paramsRef.current?.title}
      open={isOpen}
      onOk={handleOk}
      onCancel={handleCancel}
      width={MODAL_SIZES.large.width}
      loading={allTemplates === null}
      styles={{
        body: { height: MODAL_SIZES.large.bodyHeight },
      }}
    >
      <div className={styles.modalContainer}>
        <div className={styles.modalLeftPanel}>
          <div className={styles.modalPanelHeader}>
            <span>模板列表</span>
            <Select
              value={selectedCategory}
              onChange={setSelectedCategory}
              options={categoryOptions}
              className={styles.categorySelect}
              popupMatchSelectWidth={false}
            />
          </div>
          <div className={styles.modalItemList}>
            {displayedTemplates?.map((template) => (
              <div
                key={template.name}
                className={`${styles.modalListItem} ${selectedId === template.name ? styles.selected : ''}`}
                onClick={() => handleSelect(template)}
              >
                <div className={styles.modalItemRadio}>
                  {selectedId === template.name && <span className={styles.radioInner}></span>}
                </div>
                <Tooltip title={template.name}>
                  <span className={styles.modalItemName}>
                    {template.name}
                  </span>
                </Tooltip>
              </div>
            ))}
            {displayedTemplates?.length === 0 && (
              <div className={styles.emptyState}>暂无模板</div>
            )}
          </div>
        </div>
        <div className={styles.modalRightPanel}>
          <div className={styles.modalPanelHeader}>模板内容</div>
          <div className={styles.modalContentArea}>
            <Input.TextArea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className={styles.modalTextarea}
              placeholder="选中模板后内容将显示在这里..."
            />
          </div>
        </div>
      </div>
    </Modal>
  )
});

TemplateModal.displayName = 'TemplateModal';

export default TemplateModal;
