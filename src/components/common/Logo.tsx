import { Compass } from 'lucide-react'
import { Link } from 'react-router-dom'
import { APP_CONFIG } from '../../config/app'
import styles from './Common.module.css'

export function Logo() {
  return (
    <Link to="/" className={styles.logo} aria-label="返回首页">
      <span className={styles.mark} aria-hidden="true">
        <Compass size={21} strokeWidth={2.4} />
      </span>
      <span className={styles.name}>
        <span className={styles.title}>{APP_CONFIG.title}</span>
        <span className={styles.subtitle}>{APP_CONFIG.subtitle}</span>
      </span>
    </Link>
  )
}
