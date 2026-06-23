import SectionHeader from '@/components/SectionHeader'
import TemplateLibraryButton from '@/components/TemplateLibraryButton'
import HistoryButton from '@/components/HistoryButton'
import ParseButton from '@/components/ParseButton'
import GenerateButton from '@/components/GenerateButton'
import CopyButton from '@/components/CopyButton'
import SaveButton from '@/components/SaveButton'
import PromptInput from '@/components/PromptInput'
import PreviewEditor from '@/components/PreviewEditor'
import ResultDisplay from '@/components/ResultDisplay'
import styles from './page.module.scss'

export default function HomePage() {
  return (
    <div className={styles.homePage}>
      <div className={styles.mainContent}>
        <div className="container">
          <div className={styles.editorCard}>
            <div className={styles.editorHeader}>
              <span className={styles.editorTitle}>提示词编辑器</span>
            </div>
            <div className={styles.editorBody}>
              <div className={styles.spaceY4}>
                <div>
                  <SectionHeader 
                    icon="📝" 
                    title="提示词模板" 
                    color="#3b82f6"
                    leftActions={
                      <>
                        <TemplateLibraryButton />
                        <HistoryButton />
                      </>
                    }
                    rightAction={<ParseButton />}
                  />
                  <PromptInput />
                </div>

                <div className={`${styles.pt6} ${styles.borderT} ${styles.borderGray100}`}>
                  <SectionHeader 
                    icon="✏️" 
                    title="预览编辑" 
                    color="#8b5cf6"
                    rightAction={<GenerateButton />}
                  />
                  <PreviewEditor />
                </div>

                <div className={`${styles.pt6} ${styles.borderT} ${styles.borderGray100}`}>
                  <SectionHeader 
                    icon="🎯" 
                    title="最终结果" 
                    color="#10b981"
                    leftActions={<CopyButton />}
                    rightAction={<SaveButton />}
                  />
                  <ResultDisplay />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <footer className={styles.footer}>
        <div className="container">
          <div className={styles.footerContent}>
            <div className={styles.footerCopyright}>
              © 2024 Prompt Tool. All rights reserved.
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
