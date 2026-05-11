import type { Site } from '../../types/site'
import { SiteCard } from './SiteCard'
import styles from './Site.module.css'

interface SiteGridProps {
  sites: Site[]
}

export function SiteGrid({ sites }: SiteGridProps) {
  return (
    <div className={styles.grid}>
      {sites.map((site) => (
        <SiteCard key={site.id} site={site} />
      ))}
    </div>
  )
}
