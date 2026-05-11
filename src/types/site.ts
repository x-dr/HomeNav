export interface SiteCategory {
  id: string
  name: string
  icon?: string
}

export interface SiteCategoryFormValues {
  name: string
  icon?: string
}

export interface Site {
  id: string
  title: string
  url: string
  categoryId: string
  description?: string
  icon?: string
  tags?: string[]
  pinned?: boolean
}

export interface SiteFormValues {
  title: string
  url: string
  categoryId: string
  description?: string
  icon?: string
  tags?: string
  pinned?: boolean
}
