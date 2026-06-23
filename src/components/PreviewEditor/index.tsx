'use client'

import { useMemo, useCallback, useRef, useEffect } from 'react'
import { createEditor, Transforms, Editor, Element, Node, Path, Descendant } from 'slate'
import { Slate, Editable, withReact, RenderElementProps } from 'slate-react'
import { usePreviewStore } from '@/store'
import { PLACEHOLDER_PREFIX, PLACEHOLDER_SUFFIX } from '@/config'
import PlaceholderSelectorModal from '../PlaceholderSelectorModal'
import styles from './style.module.scss'
import { PlaceholderElement } from './types'

const isPlaceholderElement = (node: Node): node is PlaceholderElement => {
  return Element.isElement(node) && (node as any).type === 'placeholder'
}

const PLACEHOLDER_TO_DATA_TYPE: Record<string, { dataType: string; title: string }> = {
  '表情': { dataType: 'emotions', title: '选择表情' },
  '神态': { dataType: 'expressions', title: '选择神态' },
  '姿态': { dataType: 'postures', title: '选择姿态' },
  '动作': { dataType: 'actions', title: '选择动作' },
  '语气': { dataType: 'tones', title: '选择语气' },
}

/** 按 __placeholderId 精确查找占位符节点 */
const findPlaceholderById = (
  editor: Editor,
  placeholderId: string,
): { path: Path; node: PlaceholderElement } | null => {
  for (const [node, path] of Node.nodes(editor)) {
    if (
      isPlaceholderElement(node) &&
      (node as any).__placeholderId === placeholderId
    ) {
      return { path, node: node as PlaceholderElement }
    }
  }
  return null
}

export default function PreviewEditor() {
  const editorValue = usePreviewStore((s) => s.editorValue)
  const setEditorValue = usePreviewStore((s) => s.setEditorValue)
  const editorVersion = usePreviewStore((s) => s.editorVersion)

  const selectorRef = useRef<any>(null)
  const pendingPlaceholderId = useRef<string | null>(null)

  const editor = useMemo(() => {
    const e = withReact(createEditor())

    // 告诉 Slate：占位符是内联 void 元素
    const { isInline, isVoid } = e
    e.isInline = (element: any) => {
      return element.type === 'placeholder' ? true : isInline(element)
    }
    e.isVoid = (element: any) => {
      return element.type === 'placeholder' ? true : isVoid(element)
    }

    return e
  }, [])

  // 上次已同步的 version，避免循环
  const lastSyncedVersionRef = useRef(editorVersion)

  // 只在外部触发解析（version 变化）时同步 store → editor
  useEffect(() => {
    if (editorVersion !== lastSyncedVersionRef.current) {
      // 浅拷贝数组：确保 editor 拿到独立数组，内层对象共享引用
      editor.children = [...editorValue]
      editor.onChange()
      lastSyncedVersionRef.current = editorVersion
    }
  }, [editorValue, editorVersion, editor])

  // 始终创建新数组引用，确保 Zustand 能检测到变化
  const syncToStore = useCallback(() => {
    setEditorValue([...editor.children])
  }, [editor, setEditorValue])

  /** Slate onValueChange：编辑器和文本输入引起的变更同步到 store */
  const handleValueChange = useCallback(
    (value: Descendant[]) => {
      // 始终创建新数组引用写入 store
      setEditorValue([...value])
    },
    [setEditorValue],
  )

  /** 执行将占位符替换为普通文本 */
  const replacePlaceholder = useCallback(
    (placeholder: PlaceholderElement, path: Path) => {
      const displayText =
        placeholder.value ||
        `${PLACEHOLDER_PREFIX}${placeholder.placeholderType}${PLACEHOLDER_SUFFIX}`

      // 先 insert 再 remove：避免 remove 后 normalize 合并相邻文本、
      // 导致后续 insertNodes 的 path 指向错误位置，误删前面的字符
      Transforms.insertNodes(editor, { text: displayText }, { at: path })
      Transforms.removeNodes(editor, { at: [...path.slice(0, -1), path[path.length - 1] + 1] })
      syncToStore()
    },
    [editor, syncToStore],
  )

  /** Backspace/Delete：将占位符替换为普通文本 */
  const handleKeyDown = useCallback(
    (event: React.KeyboardEvent) => {
      const { selection } = editor
      if (!selection) return

      if (event.key === 'Backspace' || event.key === 'Delete') {
        const anchorPath = selection.anchor.path
        const [node] = Editor.node(editor, anchorPath)

        // 情况1：光标在占位符元素上
        if (isPlaceholderElement(node)) {
          event.preventDefault()
          replacePlaceholder(node as PlaceholderElement, anchorPath)
          return
        }

        // 情况2：光标在占位符内的 text child（void inline 的 child）上
        if (anchorPath.length > 1) {
          const parentPath = Path.parent(anchorPath)
          const [parentNode] = Editor.node(editor, parentPath)
          if (isPlaceholderElement(parentNode)) {
            event.preventDefault()
            replacePlaceholder(parentNode as PlaceholderElement, parentPath)
          }
        }
      }
    },
    [editor, replacePlaceholder],
  )

  /** 弹窗确认后将选中值回写到占位符 */
  const handleSelectorConfirm = useCallback(
    (value: string) => {
      const placeholderId = pendingPlaceholderId.current
      if (!placeholderId || !value) {
        pendingPlaceholderId.current = null
        return
      }

      const result = findPlaceholderById(editor, placeholderId)
      if (result) {
        // Transforms.setNodes 是就地修改，editor.children 引用不变
        // 所以显式调用 syncToStore 用 spread 创建新引用写入 store
        Transforms.setNodes(editor, { value } as any, { at: result.path })
        syncToStore()
      }

      pendingPlaceholderId.current = null
    },
    [editor, syncToStore],
  )

  /** 点击占位符：弹出选择弹窗 */
  const handlePlaceholderClick = useCallback(
    (element: PlaceholderElement) => {
      pendingPlaceholderId.current = element.__placeholderId

      const config = PLACEHOLDER_TO_DATA_TYPE[element.placeholderType]
      if (config) {
        selectorRef.current?.open({
          type: config.dataType,
          title: config.title,
          initialValue: element.value,
          onConfirm: handleSelectorConfirm,
        })
      }
    },
    [handleSelectorConfirm],
  )

  // 不使用 useCallback：Slate React 内部自行管理元素渲染优化，
  // 用 useCallback 会导致占位符 value 变化后不重新渲染，样式无法切换
  const renderElement = (props: RenderElementProps) => {
    const { element, children, attributes } = props

    if (isPlaceholderElement(element)) {
      const placeholderNode = element as PlaceholderElement
      const hasValue = !!placeholderNode.value

      return (
        <span
          {...attributes}
          contentEditable={false}
          className={`${styles.placeholder} ${hasValue ? styles.placeholderModified : styles.placeholderUnmodified}`}
          onClick={() => handlePlaceholderClick(placeholderNode)}
        >
          {placeholderNode.value ||
            `${PLACEHOLDER_PREFIX}${placeholderNode.placeholderType}${PLACEHOLDER_SUFFIX}`}
          {children}
        </span>
      )
    }

    return <p {...attributes}>{children}</p>
  }

  const renderLeaf = (props: any) => {
    return <span {...props.attributes}>{props.children}</span>
  }

  return (
    <>
      <div className={styles.previewEditor}>
        <Slate
          editor={editor}
          initialValue={[{ children: [{ text: '' }] }]}
          onValueChange={handleValueChange}
        >
          <Editable
            renderElement={renderElement}
            renderLeaf={renderLeaf}
            onKeyDown={handleKeyDown}
            placeholder="解析后的内容将在这里显示..."
            className={styles.editable}
          />
        </Slate>
      </div>

      <PlaceholderSelectorModal ref={selectorRef} />
    </>
  )
}
