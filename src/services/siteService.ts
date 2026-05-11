import { defaultSiteCategories } from '../config/sites'
import type {
  Site,
  SiteCategory,
  SiteCategoryFormValues,
  SiteFormValues,
} from '../types/site'
import { ensureUrlProtocol, isValidHttpUrl } from '../utils/url'

interface ImportPayload {
  categories?: SiteCategory[]
  sites: Site[]
}

const ALL_CATEGORY_KEY = 'all'

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function normalizeText(value: unknown) {
  return typeof value === 'string' ? value.trim() : ''
}

function normalizeTags(value: unknown): string[] | undefined {
  if (Array.isArray(value)) {
    const tags = value
      .map((tag) => normalizeText(tag))
      .filter((tag) => tag.length > 0)

    return tags.length > 0 ? tags : undefined
  }

  if (typeof value === 'string') {
    const tags = value
      .split(',')
      .map((tag) => tag.trim())
      .filter((tag) => tag.length > 0)

    return tags.length > 0 ? tags : undefined
  }

  return undefined
}

export function createSiteId(title: string) {
  const normalized = title
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\u4e00-\u9fa5]+/g, '-')
    .replace(/^-+|-+$/g, '')

  return `${normalized || 'site'}-${Date.now().toString(36)}`
}

function normalizeIdSource(value: string) {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\u4e00-\u9fa5]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

function createUniqueId(
  source: string,
  existingIds: Set<string>,
  fallback: string,
) {
  const normalized = normalizeIdSource(source) || fallback
  const baseId =
    normalized === ALL_CATEGORY_KEY ? `${fallback}-${ALL_CATEGORY_KEY}` : normalized
  let nextId = baseId
  let index = 2

  while (existingIds.has(nextId) || nextId === ALL_CATEGORY_KEY) {
    nextId = `${baseId}-${index}`
    index += 1
  }

  existingIds.add(nextId)
  return nextId
}

export function createCategoryId(
  name: string,
  categories: SiteCategory[],
) {
  return createUniqueId(
    name,
    new Set(categories.map((category) => category.id)),
    'category',
  )
}

export function categoryFromFormValues(
  values: SiteCategoryFormValues,
  categories: SiteCategory[],
  existingCategory?: SiteCategory,
): SiteCategory {
  const name = values.name.trim()
  const icon = values.icon?.trim()

  if (!name) {
    throw new Error('请输入分类名称')
  }

  const duplicatedName = categories.some(
    (category) =>
      category.id !== existingCategory?.id && category.name.trim() === name,
  )

  if (duplicatedName) {
    throw new Error('分类名称已存在')
  }

  return {
    id: existingCategory?.id ?? createCategoryId(name, categories),
    name,
    ...(icon ? { icon } : {}),
  }
}

export function normalizeSiteUrl(url: string) {
  const normalized = ensureUrlProtocol(url)

  if (!isValidHttpUrl(normalized)) {
    throw new Error('请输入有效的网址')
  }

  return normalized
}

export function siteFromFormValues(
  values: SiteFormValues,
  categories: SiteCategory[],
  existingSite?: Site,
): Site {
  const title = values.title.trim()
  const url = normalizeSiteUrl(values.url)
  const description = values.description?.trim()
  const icon = values.icon?.trim()
  const tags = normalizeTags(values.tags)
  const fallbackCategoryId = categories[0]?.id ?? defaultSiteCategories[0].id
  const categoryId = values.categoryId || fallbackCategoryId

  if (!title) {
    throw new Error('请输入站点名称')
  }

  if (!categories.some((category) => category.id === categoryId)) {
    throw new Error('请选择有效的分类')
  }

  return {
    id: existingSite?.id ?? createSiteId(title),
    title,
    url,
    categoryId,
    ...(description ? { description } : {}),
    ...(icon ? { icon } : {}),
    ...(tags ? { tags } : {}),
    ...(values.pinned ? { pinned: true } : {}),
  }
}

function normalizeImportedCategories(rawCategories: unknown[]) {
  const existingIds = new Set<string>()
  const idMap = new Map<string, string>()
  const categories = rawCategories.map((value, index) => {
    if (!isRecord(value)) {
      throw new Error(`第 ${index + 1} 个分类不是有效对象`)
    }

    const name = normalizeText(value.name)
    const rawId = normalizeText(value.id)
    const icon = normalizeText(value.icon)

    if (!name) {
      throw new Error(`第 ${index + 1} 个分类缺少 name`)
    }

    const id = createUniqueId(rawId || name, existingIds, 'category')

    if (rawId) {
      idMap.set(rawId, id)
    }

    return {
      id,
      name,
      ...(icon ? { icon } : {}),
    }
  })

  if (categories.length === 0) {
    throw new Error('至少需要一个分类')
  }

  return { categories, idMap }
}

function normalizeImportedSite(
  value: unknown,
  index: number,
  categories: SiteCategory[],
  categoryIdMap = new Map<string, string>(),
): Site {
  if (!isRecord(value)) {
    throw new Error(`第 ${index + 1} 个站点不是有效对象`)
  }

  const title = normalizeText(value.title)
  const url = normalizeSiteUrl(normalizeText(value.url))
  const rawCategoryId = normalizeText(value.categoryId)
  const fallbackCategoryId = categories[0]?.id ?? defaultSiteCategories[0].id
  const categoryId =
    categoryIdMap.get(rawCategoryId) || rawCategoryId || fallbackCategoryId
  const description = normalizeText(value.description)
  const icon = normalizeText(value.icon)
  const tags = normalizeTags(value.tags)

  if (!title) {
    throw new Error(`第 ${index + 1} 个站点缺少 title`)
  }

  return {
    id: normalizeText(value.id) || createSiteId(title),
    title,
    url,
    categoryId: categories.some((category) => category.id === categoryId)
      ? categoryId
      : fallbackCategoryId,
    ...(description ? { description } : {}),
    ...(icon ? { icon } : {}),
    ...(tags ? { tags } : {}),
    ...(value.pinned ? { pinned: true } : {}),
  }
}

export function parseSitesImport(
  text: string,
  fallbackCategories: SiteCategory[],
): ImportPayload {
  const parsed = JSON.parse(text) as unknown
  const rawCategories =
    isRecord(parsed) && Array.isArray(parsed.categories)
      ? parsed.categories
      : null
  const rawSites = Array.isArray(parsed)
    ? parsed
    : isRecord(parsed) && Array.isArray(parsed.sites)
      ? parsed.sites
      : null

  if (!rawSites) {
    throw new Error('导入内容需要是站点数组，或包含 sites 数组的对象')
  }

  const importedCategories = rawCategories
    ? normalizeImportedCategories(rawCategories)
    : null
  const categories = importedCategories?.categories ?? fallbackCategories

  return {
    ...(importedCategories ? { categories: importedCategories.categories } : {}),
    sites: rawSites.map((site, index) =>
      normalizeImportedSite(
        site,
        index,
        categories,
        importedCategories?.idMap,
      ),
    ),
  }
}

export function exportSites(sites: Site[], categories: SiteCategory[]) {
  return JSON.stringify({ categories, sites }, null, 2)
}
