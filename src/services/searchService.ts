import type { SearchEngine } from '../types/search'

export function buildSearchUrl(engine: SearchEngine, query: string) {
  const normalizedQuery = query.trim()

  if (!normalizedQuery) {
    return null
  }

  return engine.searchUrl.replace('{query}', encodeURIComponent(normalizedQuery))
}

export function searchWithEngine(engine: SearchEngine, query: string) {
  const url = buildSearchUrl(engine, query)

  if (!url) {
    return false
  }

  window.location.assign(url)
  return true
}
