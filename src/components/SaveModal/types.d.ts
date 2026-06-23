export interface SaveModalRef {
  open: (params: { content: string }) => void
  close: () => void
}
