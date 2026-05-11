import { APP_CONFIG } from '../../config/app'
import { getCurrentYear } from '../../utils/date'
import styles from './Layout.module.css'

export function AppFooter() {
  return (
    <footer className={styles.footer}>
      <div className={styles.footerInner}>
        <span>
          © {getCurrentYear()} {APP_CONFIG.title}
        </span>
        <span>所有设置仅保存在当前浏览器</span>
      </div>
    </footer>
  )
}
