import { useState } from 'react'
import { SearchBar } from '../../components/search/SearchBar'
import { SiteCategoryTabs } from '../../components/site/SiteCategoryTabs'
import { SiteEmpty } from '../../components/site/SiteEmpty'
import { SiteGrid } from '../../components/site/SiteGrid'
import { searchEngines } from '../../config/searchEngines'
import { useSiteSearch } from '../../hooks/useSiteSearch'
import { useSiteStore } from '../../store/siteStore'
import styles from './Home.module.css'

interface HomeProps {
  searchEngineId: string
  onSearchEngineChange: (engineId: string) => void
}

export function Home({ searchEngineId, onSearchEngineChange }: HomeProps) {
  const [activeCategory, setActiveCategory] = useState('daily')
  const { categories, sites } = useSiteStore()
  const activeCategoryExists =
    activeCategory === 'all' ||
    categories.some((category) => category.id === activeCategory)
  const safeActiveCategory = activeCategoryExists
    ? activeCategory
    : categories[0]?.id ?? 'all'
  const visibleSites = useSiteSearch(sites, safeActiveCategory)
  const activeCategoryName =
    safeActiveCategory === 'all'
      ? '全部分类'
      : categories.find((category) => category.id === safeActiveCategory)
          ?.name || '当前分类'

  return (
    <section className={styles.page}>
      <div className={styles.hero}>
        <div className={styles.searchPanel}>
          <SearchBar
            engines={searchEngines}
            engineId={searchEngineId}
            onEngineChange={onSearchEngineChange}
          />
        </div>
        <div className={styles.summary} aria-label="站点统计">
          <span className={styles.pill}>{sites.length} 个站点</span>
          <span className={styles.pill}>{categories.length} 个分类</span>
          <span className={styles.pill}>当前页打开</span>
        </div>
      </div>

      <SiteCategoryTabs
        activeKey={safeActiveCategory}
        categories={categories}
        sites={sites}
        onChange={setActiveCategory}
      />

      <div className={styles.sectionHeader}>
        <div>
          <h2 className={styles.sectionTitle}>{activeCategoryName}</h2>
          <p className={styles.sectionMeta}>
            {visibleSites.length > 0
              ? `显示 ${visibleSites.length} 个入口`
              : '还没有可显示的入口'}
          </p>
        </div>
      </div>

      {visibleSites.length > 0 ? <SiteGrid sites={visibleSites} /> : <SiteEmpty />}
    </section>
  )
}
