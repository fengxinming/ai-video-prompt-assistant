'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import styles from './style.module.scss'

export default function Header() {
  const pathname = usePathname()

  return (
    <nav className={styles.headerNav}>
      <Link href="/" className={`${styles.navLink} ${pathname === '/' ? styles.active : ''}`}>
        首页
      </Link>
      <Link href="/admin" className={`${styles.navLink} ${pathname === '/admin' ? styles.active : ''}`}>
        配置管理
      </Link>
      <span className={styles.navLink}>关于</span>
    </nav>
  )
}
