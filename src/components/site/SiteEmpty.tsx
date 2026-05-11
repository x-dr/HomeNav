import { Button } from 'antd'
import { Plus } from 'lucide-react'
import { Link } from 'react-router-dom'
import styles from './Site.module.css'

export function SiteEmpty() {
  return (
    <div className={styles.empty}>
      <div className={styles.emptyInner}>
        <span className={styles.emptyIcon} aria-hidden="true">
          <Plus size={24} />
        </span>
        <h2 className={styles.emptyTitle}>这个分类还没有站点</h2>
        <p className={styles.emptyText}>去设置页添加一个常用入口。</p>
        <Link to="/settings">
          <Button type="primary" icon={<Plus size={16} />}>
            添加站点
          </Button>
        </Link>
      </div>
    </div>
  )
}
