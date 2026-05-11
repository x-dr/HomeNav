import type { ReactNode } from 'react'
import styles from './Layout.module.css'

interface PageContainerProps {
  children: ReactNode
  className?: string
}

export function PageContainer({ children, className }: PageContainerProps) {
  return (
    <main className={`${styles.main}${className ? ` ${className}` : ''}`}>
      <div className={styles.container}>{children}</div>
    </main>
  )
}
