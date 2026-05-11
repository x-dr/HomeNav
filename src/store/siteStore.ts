import { defaultSiteCategories, defaultSites } from '../config/sites'
import { STORAGE_KEYS } from '../constants/storageKeys'
import type { Site, SiteCategory } from '../types/site'
import { useLocalStorage } from '../hooks/useLocalStorage'

function normalizeSitesForCategories(
  sites: Site[],
  categories: SiteCategory[],
) {
  const fallbackCategoryId = categories[0]?.id ?? defaultSiteCategories[0].id
  const categoryIds = new Set(categories.map((category) => category.id))

  return sites.map((site) =>
    categoryIds.has(site.categoryId)
      ? site
      : { ...site, categoryId: fallbackCategoryId },
  )
}

export function useSiteStore() {
  const [storedCategories, setStoredCategories, clearStoredCategories] =
    useLocalStorage<SiteCategory[] | null>(STORAGE_KEYS.categories, null)
  const [storedSites, setStoredSites, clearStoredSites] = useLocalStorage<
    Site[] | null
  >(STORAGE_KEYS.sites, null)
  const categories =
    storedCategories && storedCategories.length > 0
      ? storedCategories
      : defaultSiteCategories
  const sites = normalizeSitesForCategories(storedSites ?? defaultSites, categories)

  const setSites = (nextSites: Site[]) => {
    setStoredSites(nextSites)
  }

  const setCategories = (nextCategories: SiteCategory[]) => {
    setStoredCategories(
      nextCategories.length > 0 ? nextCategories : defaultSiteCategories,
    )
  }

  const resetSites = () => {
    clearStoredSites()
  }

  const resetCategories = () => {
    clearStoredCategories()
    setStoredSites(normalizeSitesForCategories(sites, defaultSiteCategories))
  }

  return {
    categories,
    sites,
    hasCustomCategories: storedCategories !== null,
    hasCustomSites: storedSites !== null,
    setCategories,
    setSites,
    resetCategories,
    resetSites,
  }
}
