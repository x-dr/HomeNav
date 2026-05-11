import { Button } from 'antd'
import { Settings } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { ThemeMode } from '../../types/app'
import { Logo } from '../common/Logo'
import { ThemeToggle } from '../common/ThemeToggle'
import styles from './Layout.module.css'

interface AppHeaderProps {
  themeMode: ThemeMode
  onThemeModeChange: (value: ThemeMode) => void
}

export function AppHeader({
  themeMode,
  onThemeModeChange,
}: AppHeaderProps) {
  return (
    <header className={styles.header}>
      <div className={styles.headerInner}>
        <Logo />
        <div className={styles.actions}>
          <ThemeToggle value={themeMode} onChange={onThemeModeChange} />
          <Link to="/settings" aria-label="打开设置">
            <Button icon={<Settings size={18} />} shape="circle" title="设置" />
          </Link>
        </div>
      </div>
    </header>
  )
}
