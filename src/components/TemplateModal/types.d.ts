export type ModalType = 'template' | 'history';

export interface OpenParams {
  type: ModalType;
  title: string;
  onConfirm: (content: string) => void;
  onCancel?: () => void;
}

export interface TemplateModalRef {
  open: (params: OpenParams) => void;
  close: () => void;
}