export type PlaceholderElement = {
  type: 'placeholder'
  placeholderType: string
  value?: string
  __placeholderId: string
  children: [{ text: '' }]
}