import { Tabs } from 'antd'
import type { Site, SiteCategory } from '../../types/site'
import styles from './Site.module.css'

interface SiteCategoryTabsProps {
  categories: SiteCategory[]
  sites: Site[]
  activeKey: string
  onChange: (key: string) => void
}

function getCount(sites: Site[], categoryId: string) {
  if (categoryId === 'all') {
    return sites.length
  }

  return sites.filter((site) => site.categoryId === categoryId).length
}

function renderLabel(label: string, icon: string | undefined, count: number) {
  return (
    <span className={styles.tabLabel}>
      {icon ? <span className={styles.tabIcon}>{icon}</span> : null}
      <span>{label}</span>
      <span className={styles.tabIcon}>{count}</span>
    </span>
  )
}

export function SiteCategoryTabs({
  categories,
  sites,
  activeKey,
  onChange,
}: SiteCategoryTabsProps) {
  const items = [
    ...categories.map((category) => ({
      key: category.id,
      label: renderLabel(
        category.name,
        category.icon,
        getCount(sites, category.id),
      ),
    })),
    {
      key: 'all',
      label: renderLabel('全部', undefined, getCount(sites, 'all')),
    },
  ]

  return (
    <Tabs
      activeKey={activeKey}
      className={styles.tabs}
      items={items}
      onChange={onChange}
    />
  )
}
