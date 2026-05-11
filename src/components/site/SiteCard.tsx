import { Card } from 'antd'
import type { Site } from '../../types/site'
import { SiteIcon } from '../../utils/icon'
import styles from './Site.module.css'

interface SiteCardProps {
  site: Site
}

export function SiteCard({ site }: SiteCardProps) {
  return (
    <a className={styles.link} href={site.url} aria-label={`打开 ${site.title}`}>
      <Card
        hoverable
        className={styles.card}
        classNames={{ body: styles.cardPanel }}
        styles={{ body: { height: '100%', padding: 0 } }}
        variant="borderless"
      >
        <div className={styles.cardBody}>
          <div className={styles.cardHeader}>
            <SiteIcon
              icon={site.icon}
              title={site.title}
              url={site.url}
              className={styles.siteIcon}
            />
            <div className={styles.cardCopy}>
              <h3 className={styles.siteTitle}>{site.title}</h3>
              <p className={styles.description}>
                <span className={styles.descriptionText}>
                  {site.description || site.url}
                </span>
              </p>
            </div>
          </div>
          {site.tags && site.tags.length > 0 ? (
            <div className={styles.tags}>
              {site.tags.map((tag) => (
                <span className={styles.tag} key={tag}>
                  {tag}
                </span>
              ))}
            </div>
          ) : null}
        </div>
      </Card>
    </a>
  )
}
