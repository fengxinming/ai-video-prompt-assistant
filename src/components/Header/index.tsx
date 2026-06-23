import Link from 'next/link'
import HeaderNav from './HeaderNav'
import styles from './style.module.scss'
import ThemeToggle from './ThemeToggle'

export default function Header() {
  return (
    <header className={styles.siteHeader}>
      <div className={[styles.headerContent, 'container'].join(' ')}>
        <div className={styles.headerLeft}>
          <div className={styles.logo}>
            <span className={styles.logoIcon}>⚡</span>
            <Link href="/">
              <span className={styles.logoText}>Prompt Tool</span>
            </Link>
          </div>
        </div>
        
        <div className={styles.headerRight}>
          <HeaderNav />
          <ThemeToggle />
        </div>
      </div>
    </header>
  )
}
