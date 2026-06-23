export interface DataItem {
  name: string
  description?: string
  categories?: string[]
}

export interface PlaceholderSelectorModalRef {
  open: (params: {
    type: string
    title: string
    initialValue?: string
    onConfirm: (value: string) => void
  }) => void
  close: () => void
}
