import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core'
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { App as AntApp, Button, Form, Input, Modal, Select, Switch } from 'antd'
import {
  ArrowLeft,
  Download,
  Edit,
  GripVertical,
  Plus,
  RotateCcw,
  Trash2,
  Upload,
} from 'lucide-react'
import { useEffect, useMemo, useState, type CSSProperties } from 'react'
import { Link } from 'react-router-dom'
import { searchEngines } from '../../config/searchEngines'
import {
  categoryFromFormValues,
  exportSites,
  parseSitesImport,
  siteFromFormValues,
} from '../../services/siteService'
import { useSiteStore } from '../../store/siteStore'
import { themeModeOptions } from '../../store/themeStore'
import type { ThemeMode } from '../../types/app'
import type {
  Site,
  SiteCategory,
  SiteCategoryFormValues,
  SiteFormValues,
} from '../../types/site'
import { SiteIcon } from '../../utils/icon'
import styles from './Settings.module.css'

const { TextArea } = Input

interface SettingsProps {
  searchEngineId: string
  themeMode: ThemeMode
  onSearchEngineChange: (engineId: string) => void
  onThemeModeChange: (themeMode: ThemeMode) => void
}

interface SortableCategoryItemProps {
  category: SiteCategory
  disabledDelete: boolean
  siteCount: number
  onDelete: (category: SiteCategory) => void
  onEdit: (category: SiteCategory) => void
}

interface SortableSiteItemProps {
  categoryName: string
  site: Site
  onDelete: (site: Site) => void
  onEdit: (site: Site) => void
}

function siteToFormValues(
  categories: SiteCategory[],
  site?: Site,
): SiteFormValues {
  return {
    title: site?.title ?? '',
    url: site?.url ?? '',
    categoryId: site?.categoryId ?? categories[0]?.id ?? '',
    description: site?.description ?? '',
    icon: site?.icon ?? '',
    tags: site?.tags?.join(', ') ?? '',
    pinned: Boolean(site?.pinned),
  }
}

function categoryToFormValues(
  category?: SiteCategory,
): SiteCategoryFormValues {
  return {
    name: category?.name ?? '',
    icon: category?.icon ?? '',
  }
}

function getCategoryName(categories: SiteCategory[], categoryId: string) {
  return (
    categories.find((category) => category.id === categoryId)?.name ?? '未分类'
  )
}

function getCategorySites(sites: Site[], categoryId: string) {
  return sites.filter((site) => site.categoryId === categoryId)
}

function reorderSitesByCategories(
  sites: Site[],
  categories: SiteCategory[],
) {
  const categoryIds = new Set(categories.map((category) => category.id))
  const knownSites = categories.flatMap((category) =>
    sites.filter((site) => site.categoryId === category.id),
  )
  const unknownSites = sites.filter((site) => !categoryIds.has(site.categoryId))

  return [...knownSites, ...unknownSites]
}

function replaceCategorySites(
  sites: Site[],
  categories: SiteCategory[],
  categoryId: string,
  nextCategorySites: Site[],
) {
  const nextSites = sites.filter((site) => site.categoryId !== categoryId)

  return reorderSitesByCategories(
    [...nextSites, ...nextCategorySites],
    categories,
  )
}

function insertSiteAtCategoryEnd(
  sites: Site[],
  categories: SiteCategory[],
  nextSite: Site,
) {
  const sitesWithoutTarget = sites.filter((site) => site.id !== nextSite.id)
  const categorySites = getCategorySites(
    sitesWithoutTarget,
    nextSite.categoryId,
  )

  return replaceCategorySites(
    sitesWithoutTarget,
    categories,
    nextSite.categoryId,
    [...categorySites, nextSite],
  )
}

function upsertSite(
  sites: Site[],
  categories: SiteCategory[],
  nextSite: Site,
  editingSite?: Site,
) {
  if (!editingSite) {
    return insertSiteAtCategoryEnd(sites, categories, nextSite)
  }

  if (editingSite.categoryId !== nextSite.categoryId) {
    return insertSiteAtCategoryEnd(
      sites.filter((site) => site.id !== editingSite.id),
      categories,
      nextSite,
    )
  }

  return sites.map((site) => (site.id === editingSite.id ? nextSite : site))
}

function SortableCategoryItem({
  category,
  disabledDelete,
  siteCount,
  onDelete,
  onEdit,
}: SortableCategoryItemProps) {
  const {
    attributes,
    isDragging,
    listeners,
    setActivatorNodeRef,
    setNodeRef,
    transform,
    transition,
  } = useSortable({ id: category.id })
  const sortableStyle: CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
  }

  return (
    <article
      ref={setNodeRef}
      className={`${styles.categoryItem} ${
        isDragging ? styles.dragging : ''
      }`}
      style={sortableStyle}
    >
      <button
        ref={setActivatorNodeRef}
        aria-label={`拖拽排序 ${category.name}`}
        className={styles.dragHandle}
        type="button"
        {...attributes}
        {...listeners}
      >
        <GripVertical size={16} />
      </button>
      <div className={styles.categoryMeta}>
        <span className={styles.categoryIcon}>{category.icon || '#'}</span>
        <div>
          <h3 className={styles.siteName}>{category.name}</h3>
          <p className={styles.siteUrl}>
            {category.id} · {siteCount} 个站点
          </p>
        </div>
      </div>
      <div className={styles.itemActions}>
        <Button
          icon={<Edit size={16} />}
          title="编辑"
          onClick={() => onEdit(category)}
        />
        <Button
          danger
          disabled={disabledDelete}
          icon={<Trash2 size={16} />}
          title={disabledDelete ? '至少保留一个分类' : '删除'}
          onClick={() => onDelete(category)}
        />
      </div>
    </article>
  )
}

function SortableSiteItem({
  categoryName,
  site,
  onDelete,
  onEdit,
}: SortableSiteItemProps) {
  const {
    attributes,
    isDragging,
    listeners,
    setActivatorNodeRef,
    setNodeRef,
    transform,
    transition,
  } = useSortable({ id: site.id })
  const sortableStyle: CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
  }

  return (
    <article
      ref={setNodeRef}
      className={`${styles.siteItem} ${isDragging ? styles.dragging : ''}`}
      style={sortableStyle}
    >
      <button
        ref={setActivatorNodeRef}
        aria-label={`拖拽排序 ${site.title}`}
        className={styles.dragHandle}
        type="button"
        {...attributes}
        {...listeners}
      >
        <GripVertical size={16} />
      </button>
      <SiteIcon
        icon={site.icon}
        title={site.title}
        url={site.url}
        className={styles.siteIcon}
      />
      <div className={styles.siteTitle}>
        <div>
          <h3 className={styles.siteName}>{site.title}</h3>
          <p className={styles.siteUrl}>{site.url}</p>
        </div>
        <span className={styles.badge}>
          {site.pinned ? '置顶' : categoryName}
        </span>
      </div>
      <div className={styles.itemActions}>
        <Button
          icon={<Edit size={16} />}
          title="编辑"
          onClick={() => onEdit(site)}
        />
        <Button
          danger
          icon={<Trash2 size={16} />}
          title="删除"
          onClick={() => onDelete(site)}
        />
      </div>
    </article>
  )
}

export function Settings({
  searchEngineId,
  themeMode,
  onSearchEngineChange,
  onThemeModeChange,
}: SettingsProps) {
  const { message, modal } = AntApp.useApp()
  const [siteForm] = Form.useForm<SiteFormValues>()
  const [categoryForm] = Form.useForm<SiteCategoryFormValues>()
  const {
    categories,
    hasCustomCategories,
    hasCustomSites,
    resetCategories,
    resetSites,
    setCategories,
    setSites,
    sites,
  } = useSiteStore()
  const [siteEditorOpen, setSiteEditorOpen] = useState(false)
  const [editingSite, setEditingSite] = useState<Site | undefined>()
  const [categoryEditorOpen, setCategoryEditorOpen] = useState(false)
  const [editingCategory, setEditingCategory] = useState<
    SiteCategory | undefined
  >()
  const [deletingCategory, setDeletingCategory] = useState<
    SiteCategory | undefined
  >()
  const [migrationCategoryId, setMigrationCategoryId] = useState<string>()
  const [importText, setImportText] = useState('')

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )

  const categoryOptions = useMemo(
    () =>
      categories.map((category) => ({
        label: category.name,
        value: category.id,
      })),
    [categories],
  )
  const migrationCategoryOptions = useMemo(
    () =>
      categoryOptions.filter((option) => option.value !== deletingCategory?.id),
    [categoryOptions, deletingCategory?.id],
  )

  const searchEngineOptions = useMemo(
    () =>
      searchEngines.map((engine) => ({
        label: `${engine.icon ? `${engine.icon} ` : ''}${engine.name}`,
        value: engine.id,
      })),
    [],
  )

  useEffect(() => {
    if (!siteEditorOpen) {
      return
    }

    siteForm.setFieldsValue(siteToFormValues(categories, editingSite))
  }, [categories, editingSite, siteEditorOpen, siteForm])

  useEffect(() => {
    if (!categoryEditorOpen) {
      return
    }

    categoryForm.setFieldsValue(categoryToFormValues(editingCategory))
  }, [categoryEditorOpen, categoryForm, editingCategory])

  const openSiteEditor = (site?: Site) => {
    setEditingSite(site)
    setSiteEditorOpen(true)
  }

  const closeSiteEditor = () => {
    setSiteEditorOpen(false)
    setEditingSite(undefined)
    siteForm.resetFields()
  }

  const openCategoryEditor = (category?: SiteCategory) => {
    setEditingCategory(category)
    setCategoryEditorOpen(true)
  }

  const closeCategoryEditor = () => {
    setCategoryEditorOpen(false)
    setEditingCategory(undefined)
    categoryForm.resetFields()
  }

  const handleSiteEditorFinish = (values: SiteFormValues) => {
    try {
      const nextSite = siteFromFormValues(values, categories, editingSite)

      setSites(upsertSite(sites, categories, nextSite, editingSite))
      closeSiteEditor()
      message.success(editingSite ? '站点已更新' : '站点已添加')
    } catch (error) {
      message.error(error instanceof Error ? error.message : '保存失败')
    }
  }

  const handleCategoryEditorFinish = (values: SiteCategoryFormValues) => {
    try {
      const nextCategory = categoryFromFormValues(
        values,
        categories,
        editingCategory,
      )
      const nextCategories = editingCategory
        ? categories.map((category) =>
            category.id === editingCategory.id ? nextCategory : category,
          )
        : [...categories, nextCategory]

      setCategories(nextCategories)
      closeCategoryEditor()
      message.success(editingCategory ? '分类已更新' : '分类已添加')
    } catch (error) {
      message.error(error instanceof Error ? error.message : '保存失败')
    }
  }

  const handleDeleteSite = (site: Site) => {
    modal.confirm({
      title: `删除 ${site.title}?`,
      content: '删除后会立刻写入当前浏览器的本地配置。',
      okText: '删除',
      okType: 'danger',
      cancelText: '取消',
      onOk: () => {
        setSites(sites.filter((item) => item.id !== site.id))
        message.success('站点已删除')
      },
    })
  }

  const deleteEmptyCategory = (category: SiteCategory) => {
    const nextCategories = categories.filter((item) => item.id !== category.id)

    setCategories(nextCategories)
    setSites(reorderSitesByCategories(sites, nextCategories))
    message.success('分类已删除')
  }

  const handleDeleteCategory = (category: SiteCategory) => {
    if (categories.length <= 1) {
      message.warning('至少需要保留一个分类')
      return
    }

    const categorySites = getCategorySites(sites, category.id)

    if (categorySites.length === 0) {
      modal.confirm({
        title: `删除 ${category.name}?`,
        content: '这个分类下没有站点，删除后会立刻写入本地配置。',
        okText: '删除',
        okType: 'danger',
        cancelText: '取消',
        onOk: () => deleteEmptyCategory(category),
      })
      return
    }

    const nextMigrationCategoryId = categories.find(
      (item) => item.id !== category.id,
    )?.id

    setDeletingCategory(category)
    setMigrationCategoryId(nextMigrationCategoryId)
  }

  const closeDeleteCategoryModal = () => {
    setDeletingCategory(undefined)
    setMigrationCategoryId(undefined)
  }

  const confirmDeleteCategory = () => {
    if (!deletingCategory || !migrationCategoryId) {
      message.error('请选择迁移目标分类')
      return
    }

    const nextCategories = categories.filter(
      (category) => category.id !== deletingCategory.id,
    )
    const migratedSites = sites.map((site) =>
      site.categoryId === deletingCategory.id
        ? { ...site, categoryId: migrationCategoryId }
        : site,
    )

    setCategories(nextCategories)
    setSites(reorderSitesByCategories(migratedSites, nextCategories))
    closeDeleteCategoryModal()
    message.success('分类已删除，站点已迁移')
  }

  const handleResetSites = () => {
    modal.confirm({
      title: '恢复默认站点?',
      content: hasCustomSites
        ? '当前自定义站点会从本地配置中移除。'
        : '当前已经在使用默认站点。',
      okText: '恢复默认',
      cancelText: '取消',
      onOk: () => {
        resetSites()
        message.success('已恢复默认站点')
      },
    })
  }

  const handleResetCategories = () => {
    modal.confirm({
      title: '恢复默认分类?',
      content: hasCustomCategories
        ? '当前自定义分类和排序会恢复默认，失效站点分类会迁移到默认分类。'
        : '当前已经在使用默认分类。',
      okText: '恢复默认',
      cancelText: '取消',
      onOk: () => {
        resetCategories()
        message.success('已恢复默认分类')
      },
    })
  }

  const handleExport = () => {
    setImportText(exportSites(sites, categories))
    message.success('已生成导出 JSON')
  }

  const handleImport = () => {
    try {
      const payload = parseSitesImport(importText, categories)
      const nextCategories = payload.categories ?? categories

      if (payload.categories) {
        setCategories(payload.categories)
      }

      setSites(reorderSitesByCategories(payload.sites, nextCategories))
      message.success(
        payload.categories
          ? `已导入 ${payload.categories.length} 个分类和 ${payload.sites.length} 个站点`
          : `已导入 ${payload.sites.length} 个站点`,
      )
    } catch (error) {
      message.error(error instanceof Error ? error.message : '导入失败')
    }
  }

  const handleCategoryDragEnd = ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) {
      return
    }

    const oldIndex = categories.findIndex((category) => category.id === active.id)
    const newIndex = categories.findIndex((category) => category.id === over.id)

    if (oldIndex < 0 || newIndex < 0) {
      return
    }

    const nextCategories = arrayMove(categories, oldIndex, newIndex)

    setCategories(nextCategories)
    setSites(reorderSitesByCategories(sites, nextCategories))
  }

  const handleSiteDragEnd = (
    categoryId: string,
    { active, over }: DragEndEvent,
  ) => {
    if (!over || active.id === over.id) {
      return
    }

    const categorySites = getCategorySites(sites, categoryId)
    const oldIndex = categorySites.findIndex((site) => site.id === active.id)
    const newIndex = categorySites.findIndex((site) => site.id === over.id)

    if (oldIndex < 0 || newIndex < 0) {
      return
    }

    const nextCategorySites = arrayMove(categorySites, oldIndex, newIndex)

    setSites(
      replaceCategorySites(sites, categories, categoryId, nextCategorySites),
    )
  }

  return (
    <section className={styles.page}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>设置</h1>
          <p className={styles.description}>
            维护首页站点、分类、默认搜索引擎和主题。所有内容都只保存在当前浏览器。
          </p>
        </div>
        <Link to="/">
          <Button icon={<ArrowLeft size={16} />}>回首页</Button>
        </Link>
      </div>

      <section className={styles.section}>
        <div className={styles.sectionTop}>
          <div>
            <h2 className={styles.sectionTitle}>偏好</h2>
            <p className={styles.sectionText}>
              搜索和主题会立即生效，并写入 localStorage。
            </p>
          </div>
        </div>
        <div className={styles.preferences}>
          <label>
            <span className={styles.fieldLabel}>默认搜索引擎</span>
            <Select
              options={searchEngineOptions}
              value={searchEngineId}
              onChange={onSearchEngineChange}
            />
          </label>
          <label>
            <span className={styles.fieldLabel}>主题模式</span>
            <Select
              options={themeModeOptions}
              value={themeMode}
              onChange={onThemeModeChange}
            />
          </label>
        </div>
      </section>

      <section className={styles.section}>
        <div className={styles.sectionTop}>
          <div>
            <h2 className={styles.sectionTitle}>分类</h2>
            <p className={styles.sectionText}>
              当前共有 {categories.length} 个分类。
              {hasCustomCategories
                ? '正在使用本地自定义分类。'
                : '正在使用默认分类。'}
            </p>
          </div>
          <div className={styles.importActions}>
            <Button icon={<RotateCcw size={16} />} onClick={handleResetCategories}>
              恢复默认
            </Button>
            <Button
              type="primary"
              icon={<Plus size={16} />}
              onClick={() => openCategoryEditor()}
            >
              添加分类
            </Button>
          </div>
        </div>

        <DndContext
          collisionDetection={closestCenter}
          sensors={sensors}
          onDragEnd={handleCategoryDragEnd}
        >
          <SortableContext
            items={categories.map((category) => category.id)}
            strategy={verticalListSortingStrategy}
          >
            <div className={styles.categoryList}>
              {categories.map((category) => (
                <SortableCategoryItem
                  category={category}
                  disabledDelete={categories.length <= 1}
                  key={category.id}
                  siteCount={getCategorySites(sites, category.id).length}
                  onDelete={handleDeleteCategory}
                  onEdit={openCategoryEditor}
                />
              ))}
            </div>
          </SortableContext>
        </DndContext>
      </section>

      <section className={styles.section}>
        <div className={styles.sectionTop}>
          <div>
            <h2 className={styles.sectionTitle}>站点</h2>
            <p className={styles.sectionText}>
              当前共有 {sites.length} 个站点。
              {hasCustomSites ? '正在使用本地自定义配置。' : '正在使用默认配置。'}
            </p>
          </div>
          <div className={styles.importActions}>
            <Button icon={<RotateCcw size={16} />} onClick={handleResetSites}>
              恢复默认
            </Button>
            <Button
              type="primary"
              icon={<Plus size={16} />}
              onClick={() => openSiteEditor()}
            >
              添加站点
            </Button>
          </div>
        </div>

        <div className={styles.siteGroups}>
          {categories.map((category) => {
            const categorySites = getCategorySites(sites, category.id)

            return (
              <section className={styles.siteGroup} key={category.id}>
                <div className={styles.groupTop}>
                  <h3 className={styles.groupTitle}>
                    {category.icon ? `${category.icon} ` : ''}
                    {category.name}
                  </h3>
                  <span className={styles.badge}>{categorySites.length}</span>
                </div>

                {categorySites.length > 0 ? (
                  <DndContext
                    collisionDetection={closestCenter}
                    sensors={sensors}
                    onDragEnd={(event) =>
                      handleSiteDragEnd(category.id, event)
                    }
                  >
                    <SortableContext
                      items={categorySites.map((site) => site.id)}
                      strategy={verticalListSortingStrategy}
                    >
                      <div className={styles.siteList}>
                        {categorySites.map((site) => (
                          <SortableSiteItem
                            categoryName={getCategoryName(
                              categories,
                              site.categoryId,
                            )}
                            key={site.id}
                            site={site}
                            onDelete={handleDeleteSite}
                            onEdit={openSiteEditor}
                          />
                        ))}
                      </div>
                    </SortableContext>
                  </DndContext>
                ) : (
                  <p className={styles.emptyInline}>这个分类还没有站点</p>
                )}
              </section>
            )
          })}
        </div>
      </section>

      <section className={styles.section}>
        <div className={styles.sectionTop}>
          <div>
            <h2 className={styles.sectionTitle}>导入与导出</h2>
            <p className={styles.sectionText}>
              支持包含 categories 和 sites 的 JSON，也兼容旧站点数组。
            </p>
          </div>
        </div>
        <div className={styles.importTools}>
          <TextArea
            autoSize={{ minRows: 7, maxRows: 14 }}
            placeholder='{"categories":[{"id":"daily","name":"常用","icon":"★"}],"sites":[{"title":"Example","url":"https://example.com","categoryId":"daily"}]}'
            value={importText}
            onChange={(event) => setImportText(event.target.value)}
          />
          <div className={styles.importActions}>
            <Button icon={<Download size={16} />} onClick={handleExport}>
              生成导出 JSON
            </Button>
            <Button
              type="primary"
              icon={<Upload size={16} />}
              onClick={handleImport}
            >
              导入并覆盖配置
            </Button>
          </div>
        </div>
      </section>

      <Modal
        destroyOnHidden
        okText="保存"
        open={categoryEditorOpen}
        title={editingCategory ? '编辑分类' : '添加分类'}
        width={520}
        onCancel={closeCategoryEditor}
        onOk={() => categoryForm.submit()}
      >
        <Form
          form={categoryForm}
          layout="vertical"
          requiredMark={false}
          onFinish={handleCategoryEditorFinish}
        >
          <Form.Item
            label="分类名称"
            name="name"
            rules={[{ required: true, message: '请输入分类名称' }]}
          >
            <Input placeholder="例如 工具" />
          </Form.Item>
          <Form.Item label="图标" name="icon">
            <Input placeholder="Emoji、文字缩写或符号" />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        destroyOnHidden
        okText="保存"
        open={siteEditorOpen}
        title={editingSite ? '编辑站点' : '添加站点'}
        width={720}
        onCancel={closeSiteEditor}
        onOk={() => siteForm.submit()}
      >
        <Form
          form={siteForm}
          layout="vertical"
          requiredMark={false}
          onFinish={handleSiteEditorFinish}
        >
          <div className={styles.modalGrid}>
            <Form.Item
              label="站点名称"
              name="title"
              rules={[{ required: true, message: '请输入站点名称' }]}
            >
              <Input placeholder="例如 GitHub" />
            </Form.Item>
            <Form.Item
              label="网址"
              name="url"
              rules={[{ required: true, message: '请输入网址' }]}
            >
              <Input placeholder="https://example.com" />
            </Form.Item>
            <Form.Item
              label="分类"
              name="categoryId"
              rules={[{ required: true, message: '请选择分类' }]}
            >
              <Select options={categoryOptions} />
            </Form.Item>
            <Form.Item label="图标" name="icon">
              <Input placeholder="Emoji、文字缩写或图片 URL" />
            </Form.Item>
            <div className={styles.full}>
              <Form.Item label="描述" name="description">
                <Input placeholder="一句话说明这个站点的用途" />
              </Form.Item>
            </div>
            <div className={styles.full}>
              <Form.Item label="标签" name="tags">
                <Input placeholder="用英文逗号分隔，例如 docs, tools" />
              </Form.Item>
            </div>
            <div className={styles.full}>
              <Form.Item label="置顶" name="pinned" valuePropName="checked">
                <Switch checkedChildren="是" unCheckedChildren="否" />
              </Form.Item>
            </div>
          </div>
        </Form>
      </Modal>

      <Modal
        destroyOnHidden
        okText="迁移并删除"
        okType="danger"
        open={Boolean(deletingCategory)}
        title={
          deletingCategory ? `删除 ${deletingCategory.name}?` : '删除分类'
        }
        onCancel={closeDeleteCategoryModal}
        onOk={confirmDeleteCategory}
      >
        <p className={styles.modalText}>
          这个分类下有{' '}
          {deletingCategory ? getCategorySites(sites, deletingCategory.id).length : 0}{' '}
          个站点，删除前需要选择迁移目标分类。
        </p>
        <Select
          className={styles.fullSelect}
          options={migrationCategoryOptions}
          placeholder="选择迁移目标分类"
          value={migrationCategoryId}
          onChange={setMigrationCategoryId}
        />
      </Modal>
    </section>
  )
}
