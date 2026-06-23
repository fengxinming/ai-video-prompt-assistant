import type { DataItem, DataTab } from '@/app/admin/types'

export interface DataEditModalRef {
  open: (item?: DataItem) => void
  close: () => void
}

export interface DataEditModalProps {
  activeTab: DataTab
  categoryOptions: { value: string; label: string }[]
  onSuccess: () => void
}
