import { useMemo } from 'react'
import type { Site } from '../types/site'

const ALL_CATEGORY_KEY = 'all'

function sortSites(sites: Site[]) {
  return sites
    .map((site, index) => ({ site, index }))
    .toSorted((first, second) => {
      if (first.site.pinned && !second.site.pinned) {
        return -1
      }

      if (!first.site.pinned && second.site.pinned) {
        return 1
      }

      return first.index - second.index
    })
    .map(({ site }) => site)
}

export function useSiteSearch(sites: Site[], activeCategoryId: string) {
  return useMemo(() => {
    if (activeCategoryId === ALL_CATEGORY_KEY) {
      return sortSites(sites)
    }

    return sortSites(
      sites.filter((site) => site.categoryId === activeCategoryId),
    )
  }, [activeCategoryId, sites])
}
