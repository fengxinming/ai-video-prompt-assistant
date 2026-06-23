import type { DataItem } from '@/app/admin/types'

export interface TemplateEditModalRef {
  open: (item?: DataItem) => void
  close: () => void
}

export interface TemplateEditModalProps {
  activeTab: 'templates' | 'history'
  categoryOptions: { value: string; label: string }[]
  onSuccess: () => void
}
