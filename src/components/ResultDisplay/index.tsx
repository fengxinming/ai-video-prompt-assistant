'use client'

import { usePreviewStore } from '@/store'
import styles from './style.module.scss'

export default function ResultDisplay() {
  const finalResult = usePreviewStore((state) => state.finalResult)

  return (
    <div className={styles.resultDisplay}>
      {finalResult ? (
        <>
          <pre className={styles.resultContent}>{finalResult}</pre>
          <span className={styles.charCount}>{finalResult.replace(/\s/g, '').length} 字</span>
        </>
      ) : (
        <div className={styles.resultPlaceholder}>生成的结果将在这里显示...</div>
      )}
    </div>
  )
}
