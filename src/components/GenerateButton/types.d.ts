export interface PlaceholderNode {
  type: 'placeholder'
  placeholderType: string
  value?: string
  children: [{ text: '' }]
}

export interface ParagraphNode {
  type: 'paragraph'
  children: Array<{ text: string } | PlaceholderNode>
}
