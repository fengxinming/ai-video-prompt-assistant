'use client'

import styles from './style.module.scss'
import type { SectionHeaderProps } from './types'

export default function SectionHeader({ 
  icon, 
  title, 
  color, 
  leftActions, 
  rightAction 
}: SectionHeaderProps) {
  return (
    <div className={styles.sectionHeader}>
      <div className={styles.sectionHeaderLeft}>
        <div className={styles.sectionHeaderIconWrapper} style={{ backgroundColor: `${color}20` }}>
          <span className={styles.sectionHeaderIcon}>{icon}</span>
        </div>
        <span className={styles.sectionHeaderTitle}>{title}</span>
        {leftActions && <div className={styles.sectionHeaderActions}>{leftActions}</div>}
      </div>
      {rightAction && <div className={styles.sectionHeaderRight}>{rightAction}</div>}
    </div>
  )
}
