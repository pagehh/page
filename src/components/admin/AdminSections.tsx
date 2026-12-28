import { useEffect, useRef, useState } from 'react'
import {
  ArrowDown,
  ArrowUp,
  Download,
  Edit3,
  KeyRound,
  Plus,
  RotateCcw,
  Save,
  Search,
  Trash2,
  Upload,
  X,
} from 'lucide-react'
import {
  ACCENT_PRESETS,
  type BlogPost,
  type PostSection,
  type ProjectItem,
  type PublicationItem,
  type SiteContent,
  type SiteProfile,
  type TimelineItem,
} from '../../data/siteData'
import { EditorialAvatar } from '../EditorialAvatar'

const inputCls =
  'w-full rounded-xl border border-line bg-surface-elevated/70 px-3.5 py-2 text-sm text-ink placeholder:text-ink-muted/60 focus:border-accent focus:outline-none transition'
const labelCls = 'mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-ink-muted'

function moveItem<T>(list: T[], index: number, delta: -1 | 1): T[] {
  const nextIdx = index + delta
  if (nextIdx < 0 || nextIdx >= list.length) return list
  const copy = [...list]
  const [item] = copy.splice(index, 1)
  copy.splice(nextIdx, 0, item)
  return copy
}

function splitComma(raw: string): string[] {
  return raw
    .split(/[,，\n]/)
    .map((s) => s.trim())
    .filter(Boolean)
}

function splitLines(raw: string): string[] {
  return raw
    .split('\n')
    .map((s) => s.trim())
    .filter(Boolean)
}

/* ==================== 1. PROFILE EDITOR ==================== */
export function ProfileEditor({
  profile,
  onSave,
  onUploadAvatar,
  onNotify,
}: {
  profile: SiteProfile
  onSave: (next: SiteProfile) => Promise<void>
  onUploadAvatar: (file: File) => Promise<string>
  onNotify: (msg: string) => void
}) {
  const [form, setForm] = useState<SiteProfile>(profile)
  const [stackInput, setStackInput] = useState(profile.stack.join(', '))
  const [uploading, setUploading] = useState(false)
  const fileRef = useRef<HTMLInputElement | null>(null)

  useEffect(() => {
    setForm(profile)
    setStackInput(profile.stack.join(', '))
  }, [profile])

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    try {
      const url = await onUploadAvatar(file)
      setForm((prev) => ({ ...prev, avatarUrl: url }))
      onNotify('头像已上传，点击「保存个人信息」生效')
    } catch {
      onNotify('头像上传失败，请重试')
    } finally {
      setUploading(false)
      e.target.value = ''
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const next: SiteProfile = {
      ...form,
      name: form.chineseName || form.name,
      stack: splitComma(stackInput),
    }
    await onSave(next)
    onNotify('个人信息已同步保存')
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Avatar & Core Identity */}
      <div className="rounded-2xl border border-line bg-surface p-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className="font-serif text-lg font-semibold text-ink">头像与首屏信息</h3>
            <p className="text-xs text-ink-muted">修改后会同步更新主页首屏、页脚与浏览器标题</p>
          </div>
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-full bg-accent px-5 py-2 text-xs font-semibold text-paper dark:text-obsidian transition hover:opacity-90"
          >
            <Save className="h-3.5 w-3.5" />
            保存个人信息
          </button>
        </div>

        <div className="mb-6 flex flex-col items-start gap-6 rounded-2xl border border-line/70 bg-surface-elevated/40 p-5 sm:flex-row sm:items-center">
          <div className="scale-75 origin-left -my-6 sm:my-0 sm:scale-75">
            <EditorialAvatar
              imageUrl={form.avatarUrl || undefined}
              name={form.chineseName}
            />
          </div>
          <div className="flex-1 space-y-3">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={uploading}
                onClick={() => fileRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-4 py-1.5 text-xs font-medium text-ink transition hover:border-accent"
              >
                <Upload className="h-3.5 w-3.5 text-accent" />
                {uploading ? '上传中...' : '上传本地头像'}
              </button>
              {form.avatarUrl && (
                <button
                  type="button"
                  onClick={() => setForm((p) => ({ ...p, avatarUrl: '' }))}
                  className="rounded-full border border-line px-3.5 py-1.5 text-xs text-ink-muted hover:text-ink"
                >
                  恢复默认插画
                </button>
              )}
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
              />
            </div>
            <div>
              <label className={labelCls}>或直接填写图片路径 / URL</label>
              <input
                className={inputCls}
                value={form.avatarUrl}
                onChange={(e) => setForm({ ...form, avatarUrl: e.target.value })}
                placeholder="/avatar.png 或 https://..."
              />
            </div>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className={labelCls}>中文姓名</label>
            <input
              className={inputCls}
              value={form.chineseName}
              onChange={(e) => setForm({ ...form, chineseName: e.target.value })}
            />
          </div>
          <div>
            <label className={labelCls}>英文 / 拼音名（斜体展示）</label>
            <input
              className={inputCls}
              value={form.englishName}
              onChange={(e) => setForm({ ...form, englishName: e.target.value })}
            />
          </div>
          <div className="sm:col-span-2">
            <label className={labelCls}>顶部单位 / 院校归属</label>
            <input
              className={inputCls}
              value={form.affiliation}
              onChange={(e) => setForm({ ...form, affiliation: e.target.value })}
              placeholder="例如：四川大学 · 计算机学院（软件学院）"
            />
          </div>
          <div>
            <label className={labelCls}>站点左上角品牌标识</label>
            <input
              className={inputCls}
              value={form.brand}
              onChange={(e) => setForm({ ...form, brand: e.target.value })}
            />
          </div>
          <div>
            <label className={labelCls}>邮箱地址</label>
            <input
              className={inputCls}
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
          </div>
          <div>
            <label className={labelCls}>所在城市 / Location</label>
            <input
              className={inputCls}
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
            />
          </div>
          <div>
            <label className={labelCls}>个人标签 Handle</label>
            <input
              className={inputCls}
              value={form.handle}
              onChange={(e) => setForm({ ...form, handle: e.target.value })}
            />
          </div>
          <div className="sm:col-span-2">
            <label className={labelCls}>首屏研究/方向简介（建议 2 行以内）</label>
            <textarea
              rows={2}
              className={inputCls}
              value={form.tagline}
              onChange={(e) => setForm({ ...form, tagline: e.target.value })}
            />
          </div>
          <div className="sm:col-span-2">
            <label className={labelCls}>「关于我」详细自述</label>
            <textarea
              rows={3}
              className={inputCls}
              value={form.bio}
              onChange={(e) => setForm({ ...form, bio: e.target.value })}
            />
          </div>
          <div className="sm:col-span-2">
            <label className={labelCls}>技术栈跑马灯（用逗号分隔）</label>
            <input
              className={inputCls}
              value={stackInput}
              onChange={(e) => setStackInput(e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* Hero Links & Stats */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-line bg-surface p-6">
          <div className="mb-4 flex items-center justify-between">
            <h4 className="font-serif text-base font-semibold text-ink">首屏快捷链接</h4>
            <button
              type="button"
              onClick={() =>
                setForm((p) => ({
                  ...p,
                  heroLinks: [
                    ...p.heroLinks,
                    { label: '新链接', href: 'https://', kind: 'external' },
                  ],
                }))
              }
              className="inline-flex items-center gap-1 rounded-full border border-line px-3 py-1 text-xs text-ink-muted hover:border-accent hover:text-ink"
            >
              <Plus className="h-3 w-3" /> 添加
            </button>
          </div>
          <div className="space-y-3">
            {form.heroLinks.map((link, idx) => (
              <div key={idx} className="grid grid-cols-[1fr_1.4fr_auto_auto] items-center gap-2">
                <input
                  className={inputCls}
                  value={link.label}
                  placeholder="名称"
                  onChange={(e) => {
                    const next = [...form.heroLinks]
                    next[idx] = { ...next[idx], label: e.target.value }
                    setForm({ ...form, heroLinks: next })
                  }}
                />
                <input
                  className={inputCls}
                  value={link.href}
                  placeholder="URL"
                  onChange={(e) => {
                    const next = [...form.heroLinks]
                    next[idx] = { ...next[idx], href: e.target.value }
                    setForm({ ...form, heroLinks: next })
                  }}
                />
                <select
                  className="rounded-xl border border-line bg-surface-elevated px-2 py-2 text-xs text-ink"
                  value={link.kind}
                  onChange={(e) => {
                    const next = [...form.heroLinks]
                    next[idx] = {
                      ...next[idx],
                      kind: e.target.value as 'external' | 'email',
                    }
                    setForm({ ...form, heroLinks: next })
                  }}
                >
                  <option value="external">外链 ↗</option>
                  <option value="email">邮箱 ⌄</option>
                </select>
                <button
                  type="button"
                  onClick={() =>
                    setForm({
                      ...form,
                      heroLinks: form.heroLinks.filter((_, i) => i !== idx),
                    })
                  }
                  className="rounded-lg p-2 text-ink-muted hover:text-red-500"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-line bg-surface p-6">
          <div className="mb-4 flex items-center justify-between">
            <h4 className="font-serif text-base font-semibold text-ink">数据概览卡片</h4>
            <button
              type="button"
              onClick={() =>
                setForm((p) => ({
                  ...p,
                  stats: [...p.stats, { label: '新指标', value: '10+' }],
                }))
              }
              className="inline-flex items-center gap-1 rounded-full border border-line px-3 py-1 text-xs text-ink-muted hover:border-accent hover:text-ink"
            >
              <Plus className="h-3 w-3" /> 添加
            </button>
          </div>
          <div className="space-y-3">
            {form.stats.map((stat, idx) => (
              <div key={idx} className="grid grid-cols-[1.2fr_1fr_auto] items-center gap-2">
                <input
                  className={inputCls}
                  value={stat.label}
                  placeholder="标签名"
                  onChange={(e) => {
                    const next = [...form.stats]
                    next[idx] = { ...next[idx], label: e.target.value }
                    setForm({ ...form, stats: next })
                  }}
                />
                <input
                  className={inputCls}
                  value={stat.value}
                  placeholder="数值"
                  onChange={(e) => {
                    const next = [...form.stats]
                    next[idx] = { ...next[idx], value: e.target.value }
                    setForm({ ...form, stats: next })
                  }}
                />
                <button
                  type="button"
                  onClick={() =>
                    setForm({
                      ...form,
                      stats: form.stats.filter((_, i) => i !== idx),
                    })
                  }
                  className="rounded-lg p-2 text-ink-muted hover:text-red-500"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </form>
  )
}

/* ==================== 2. TIMELINE CRUD ==================== */
export function TimelineManager({
  items,
  onChange,
  onNotify,
}: {
  items: TimelineItem[]
  onChange: (next: TimelineItem[]) => Promise<void>
  onNotify: (msg: string) => void
}) {
  const [editing, setEditing] = useState<TimelineItem | null>(null)
  const [tagsRaw, setTagsRaw] = useState('')

  const startCreate = () => {
    setEditing({
      id: `tl-${Date.now()}`,
      period: '2026 — 至今',
      role: '',
      org: '',
      location: '',
      summary: '',
      tags: [],
    })
    setTagsRaw('')
  }

  const startEdit = (item: TimelineItem) => {
    setEditing({ ...item })
    setTagsRaw(item.tags.join(', '))
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editing || !editing.role.trim()) {
      onNotify('请填写职位或身份名称')
      return
    }
    const payload: TimelineItem = { ...editing, tags: splitComma(tagsRaw) }
    const exists = items.some((i) => i.id === payload.id)
    const next = exists
      ? items.map((i) => (i.id === payload.id ? payload : i))
      : [payload, ...items]
    await onChange(next)
    setEditing(null)
    onNotify(exists ? '经历已更新' : '已新增经历')
  }

  const handleDelete = async (id: string) => {
    await onChange(items.filter((i) => i.id !== id))
    onNotify('已删除经历')
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-serif text-lg font-semibold text-ink">经历时间线 ({items.length})</h3>
          <p className="text-xs text-ink-muted">管理教育背景、科研与实习经历，支持排序</p>
        </div>
        <button
          type="button"
          onClick={startCreate}
          className="inline-flex items-center gap-1.5 rounded-full bg-accent px-4 py-2 text-xs font-semibold text-paper dark:text-obsidian"
        >
          <Plus className="h-3.5 w-3.5" /> 新增经历
        </button>
      </div>

      {editing && (
        <form onSubmit={handleSave} className="rounded-2xl border border-accent/50 bg-surface p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="font-serif text-base font-semibold text-ink">编辑经历条目</h4>
            <button type="button" onClick={() => setEditing(null)} className="text-ink-muted hover:text-ink">
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className={labelCls}>时间段</label>
              <input
                className={inputCls}
                value={editing.period}
                onChange={(e) => setEditing({ ...editing, period: e.target.value })}
                placeholder="2024 — 至今"
              />
            </div>
            <div>
              <label className={labelCls}>地点</label>
              <input
                className={inputCls}
                value={editing.location}
                onChange={(e) => setEditing({ ...editing, location: e.target.value })}
                placeholder="北京"
              />
            </div>
            <div>
              <label className={labelCls}>角色 / 学位</label>
              <input
                className={inputCls}
                value={editing.role}
                onChange={(e) => setEditing({ ...editing, role: e.target.value })}
                placeholder="博士研究生 / 算法实习生"
              />
            </div>
            <div>
              <label className={labelCls}>机构 / 实验室 / 公司</label>
              <input
                className={inputCls}
                value={editing.org}
                onChange={(e) => setEditing({ ...editing, org: e.target.value })}
              />
            </div>
            <div className="sm:col-span-2">
              <label className={labelCls}>经历简介</label>
              <textarea
                rows={3}
                className={inputCls}
                value={editing.summary}
                onChange={(e) => setEditing({ ...editing, summary: e.target.value })}
              />
            </div>
            <div className="sm:col-span-2">
              <label className={labelCls}>标签（逗号分隔）</label>
              <input
                className={inputCls}
                value={tagsRaw}
                onChange={(e) => setTagsRaw(e.target.value)}
                placeholder="LLM, Agent, React"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="rounded-full border border-line px-4 py-1.5 text-xs text-ink-muted"
            >
              取消
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-full bg-accent px-5 py-1.5 text-xs font-semibold text-paper dark:text-obsidian"
            >
              <Save className="h-3.5 w-3.5" /> 保存
            </button>
          </div>
        </form>
      )}

      <div className="space-y-3">
        {items.map((item, idx) => (
          <div
            key={item.id}
            className="flex flex-col justify-between gap-4 rounded-2xl border border-line bg-surface p-5 sm:flex-row sm:items-center"
          >
            <div className="space-y-1">
              <div className="flex items-center gap-2 font-mono text-[11px] text-accent">
                <span>{item.period}</span>
                <span className="text-ink-muted">· {item.location}</span>
              </div>
              <div className="font-serif text-base font-semibold text-ink">
                {item.role} <span className="font-sans text-xs font-normal text-ink-muted">@ {item.org}</span>
              </div>
              <p className="text-xs text-ink-muted line-clamp-2">{item.summary}</p>
            </div>
            <div className="flex shrink-0 items-center gap-1.5">
              <button
                type="button"
                onClick={() => onChange(moveItem(items, idx, -1))}
                disabled={idx === 0}
                className="rounded-lg border border-line p-2 text-ink-muted hover:text-ink disabled:opacity-30"
                title="上移"
              >
                <ArrowUp className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onChange(moveItem(items, idx, 1))}
                disabled={idx === items.length - 1}
                className="rounded-lg border border-line p-2 text-ink-muted hover:text-ink disabled:opacity-30"
                title="下移"
              >
                <ArrowDown className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => startEdit(item)}
                className="rounded-lg border border-line p-2 text-ink-muted hover:border-accent hover:text-accent"
                title="编辑"
              >
                <Edit3 className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => handleDelete(item.id)}
                className="rounded-lg border border-line p-2 text-ink-muted hover:border-red-500/50 hover:text-red-500"
                title="删除"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

/* ==================== 3. PROJECTS CRUD ==================== */
export function ProjectsManager({
  items,
  onChange,
  onNotify,
}: {
  items: ProjectItem[]
  onChange: (next: ProjectItem[]) => Promise<void>
  onNotify: (msg: string) => void
}) {
  const [query, setQuery] = useState('')
  const [editing, setEditing] = useState<ProjectItem | null>(null)
  const [detailsRaw, setDetailsRaw] = useState('')
  const [techRaw, setTechRaw] = useState('')

  const filtered = items.filter(
    (p) =>
      p.title.toLowerCase().includes(query.toLowerCase()) ||
      p.category.toLowerCase().includes(query.toLowerCase()) ||
      p.description.toLowerCase().includes(query.toLowerCase()),
  )

  const startCreate = () => {
    setEditing({
      id: `proj-${Date.now()}`,
      title: '',
      subtitle: '',
      category: 'AI & 视觉',
      year: String(new Date().getFullYear()),
      metrics: '',
      description: '',
      details: [],
      tech: [],
      links: {},
      accent: ACCENT_PRESETS[0].value,
    })
    setDetailsRaw('')
    setTechRaw('')
  }

  const startEdit = (item: ProjectItem) => {
    setEditing({ ...item, links: { ...item.links } })
    setDetailsRaw(item.details.join('\n'))
    setTechRaw(item.tech.join(', '))
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editing || !editing.title.trim()) {
      onNotify('请填写项目名称')
      return
    }
    const payload: ProjectItem = {
      ...editing,
      details: splitLines(detailsRaw),
      tech: splitComma(techRaw),
      links: {
        demo: editing.links.demo?.trim() || undefined,
        github: editing.links.github?.trim() || undefined,
        paper: editing.links.paper?.trim() || undefined,
      },
    }
    const exists = items.some((i) => i.id === payload.id)
    const next = exists
      ? items.map((i) => (i.id === payload.id ? payload : i))
      : [payload, ...items]
    await onChange(next)
    setEditing(null)
    onNotify(exists ? '项目已更新' : '已新增项目')
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-serif text-lg font-semibold text-ink">精选作品集 ({items.length})</h3>
          <p className="text-xs text-ink-muted">增删改查项目卡片、亮点指标、技术栈与外链</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-2 rounded-full border border-line bg-surface px-3 py-1.5">
            <Search className="h-3.5 w-3.5 text-ink-muted" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="筛选项目..."
              className="w-32 bg-transparent text-xs text-ink focus:outline-none sm:w-44"
            />
          </div>
          <button
            type="button"
            onClick={startCreate}
            className="inline-flex items-center gap-1.5 rounded-full bg-accent px-4 py-2 text-xs font-semibold text-paper dark:text-obsidian"
          >
            <Plus className="h-3.5 w-3.5" /> 新增项目
          </button>
        </div>
      </div>

      {editing && (
        <form onSubmit={handleSave} className="rounded-2xl border border-accent/50 bg-surface p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="font-serif text-base font-semibold text-ink">编辑项目信息</h4>
            <button type="button" onClick={() => setEditing(null)} className="text-ink-muted hover:text-ink">
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className={labelCls}>项目名称</label>
              <input
                className={inputCls}
                value={editing.title}
                onChange={(e) => setEditing({ ...editing, title: e.target.value })}
              />
            </div>
            <div>
              <label className={labelCls}>副标题</label>
              <input
                className={inputCls}
                value={editing.subtitle}
                onChange={(e) => setEditing({ ...editing, subtitle: e.target.value })}
              />
            </div>
            <div>
              <label className={labelCls}>分类（可自定义）</label>
              <input
                className={inputCls}
                value={editing.category}
                onChange={(e) => setEditing({ ...editing, category: e.target.value })}
                placeholder="AI & 视觉 / 交互前端 / 开源工具"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={labelCls}>年份</label>
                <input
                  className={inputCls}
                  value={editing.year}
                  onChange={(e) => setEditing({ ...editing, year: e.target.value })}
                />
              </div>
              <div>
                <label className={labelCls}>卡片光晕色</label>
                <select
                  className={inputCls}
                  value={editing.accent}
                  onChange={(e) => setEditing({ ...editing, accent: e.target.value })}
                >
                  {ACCENT_PRESETS.map((p) => (
                    <option key={p.value} value={p.value}>
                      {p.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="sm:col-span-2">
              <label className={labelCls}>亮点指标 Metrics</label>
              <input
                className={inputCls}
                value={editing.metrics}
                onChange={(e) => setEditing({ ...editing, metrics: e.target.value })}
                placeholder="例如：60 FPS · 1.2k Stars 或 +4.8% AUROC"
              />
            </div>
            <div className="sm:col-span-2">
              <label className={labelCls}>一句话描述</label>
              <textarea
                rows={2}
                className={inputCls}
                value={editing.description}
                onChange={(e) => setEditing({ ...editing, description: e.target.value })}
              />
            </div>
            <div className="sm:col-span-2">
              <label className={labelCls}>详情要点（每行一条）</label>
              <textarea
                rows={4}
                className={inputCls}
                value={detailsRaw}
                onChange={(e) => setDetailsRaw(e.target.value)}
              />
            </div>
            <div className="sm:col-span-2">
              <label className={labelCls}>技术栈标签（逗号分隔）</label>
              <input
                className={inputCls}
                value={techRaw}
                onChange={(e) => setTechRaw(e.target.value)}
              />
            </div>
            <div>
              <label className={labelCls}>在线演示 Demo 链接</label>
              <input
                className={inputCls}
                value={editing.links.demo ?? ''}
                onChange={(e) =>
                  setEditing({ ...editing, links: { ...editing.links, demo: e.target.value } })
                }
              />
            </div>
            <div>
              <label className={labelCls}>GitHub 源码链接</label>
              <input
                className={inputCls}
                value={editing.links.github ?? ''}
                onChange={(e) =>
                  setEditing({ ...editing, links: { ...editing.links, github: e.target.value } })
                }
              />
            </div>
            <div className="sm:col-span-2">
              <label className={labelCls}>关联论文链接（可选）</label>
              <input
                className={inputCls}
                value={editing.links.paper ?? ''}
                onChange={(e) =>
                  setEditing({ ...editing, links: { ...editing.links, paper: e.target.value } })
                }
              />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="rounded-full border border-line px-4 py-1.5 text-xs text-ink-muted"
            >
              取消
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-full bg-accent px-5 py-1.5 text-xs font-semibold text-paper dark:text-obsidian"
            >
              <Save className="h-3.5 w-3.5" /> 保存项目
            </button>
          </div>
        </form>
      )}

      <div className="space-y-3">
        {filtered.map((item) => {
          const realIdx = items.findIndex((x) => x.id === item.id)
          return (
            <div
              key={item.id}
              className="flex flex-col justify-between gap-4 rounded-2xl border border-line bg-surface p-5 sm:flex-row sm:items-center"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
                  <span className="rounded-full bg-accent/10 px-2.5 py-0.5 text-accent">
                    {item.category}
                  </span>
                  <span className="text-ink-muted">{item.year}</span>
                  <span className="text-accent-warm">{item.metrics}</span>
                </div>
                <div className="font-serif text-base font-semibold text-ink">{item.title}</div>
                <p className="text-xs text-ink-muted line-clamp-1">{item.description}</p>
              </div>
              <div className="flex shrink-0 items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => onChange(moveItem(items, realIdx, -1))}
                  disabled={realIdx <= 0}
                  className="rounded-lg border border-line p-2 text-ink-muted hover:text-ink disabled:opacity-30"
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onChange(moveItem(items, realIdx, 1))}
                  disabled={realIdx === items.length - 1}
                  className="rounded-lg border border-line p-2 text-ink-muted hover:text-ink disabled:opacity-30"
                >
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => startEdit(item)}
                  className="rounded-lg border border-line p-2 text-ink-muted hover:border-accent hover:text-accent"
                >
                  <Edit3 className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    await onChange(items.filter((x) => x.id !== item.id))
                    onNotify('已删除项目')
                  }}
                  className="rounded-lg border border-line p-2 text-ink-muted hover:border-red-500/50 hover:text-red-500"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

/* ==================== 4. PUBLICATIONS CRUD ==================== */
export function PublicationsManager({
  items,
  defaultAuthor,
  onChange,
  onUploadFile,
  onNotify,
}: {
  items: PublicationItem[]
  defaultAuthor: string
  onChange: (next: PublicationItem[]) => Promise<void>
  onUploadFile: (file: File) => Promise<string>
  onNotify: (msg: string) => void
}) {
  const [query, setQuery] = useState('')
  const [editing, setEditing] = useState<PublicationItem | null>(null)
  const [authorsRaw, setAuthorsRaw] = useState('')
  const [uploadingPdf, setUploadingPdf] = useState(false)
  const pdfInputRef = useRef<HTMLInputElement | null>(null)

  const filtered = items.filter(
    (p) =>
      p.title.toLowerCase().includes(query.toLowerCase()) ||
      p.venue.toLowerCase().includes(query.toLowerCase()) ||
      p.tag.toLowerCase().includes(query.toLowerCase()),
  )

  const startCreate = () => {
    setEditing({
      id: `pub-${Date.now()}`,
      title: '',
      authors: [defaultAuthor],
      highlightAuthor: defaultAuthor,
      venue: '',
      year: String(new Date().getFullYear()),
      type: 'Preprint',
      tag: '',
      summary: '',
      links: {},
      bibtex: `@article{key${new Date().getFullYear()},\n  title={},\n  author={},\n  journal={},\n  year={${new Date().getFullYear()}}\n}`,
    })
    setAuthorsRaw(defaultAuthor)
  }

  const startEdit = (item: PublicationItem) => {
    setEditing({ ...item, links: { ...item.links } })
    setAuthorsRaw(item.authors.join(', '))
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editing || !editing.title.trim()) {
      onNotify('请填写论文标题')
      return
    }
    const payload: PublicationItem = {
      ...editing,
      authors: splitComma(authorsRaw),
      links: {
        arxiv: editing.links.arxiv?.trim() || undefined,
        pdf: editing.links.pdf?.trim() || undefined,
        code: editing.links.code?.trim() || undefined,
        project: editing.links.project?.trim() || undefined,
      },
    }
    const exists = items.some((i) => i.id === payload.id)
    const next = exists
      ? items.map((i) => (i.id === payload.id ? payload : i))
      : [payload, ...items]
    await onChange(next)
    setEditing(null)
    onNotify(exists ? '论文已更新' : '已新增论文')
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-serif text-lg font-semibold text-ink">论文与研究 ({items.length})</h3>
          <p className="text-xs text-ink-muted">维护期刊、会议、预印本条目与一键复制的 BibTeX</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-2 rounded-full border border-line bg-surface px-3 py-1.5">
            <Search className="h-3.5 w-3.5 text-ink-muted" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="筛选论文..."
              className="w-32 bg-transparent text-xs text-ink focus:outline-none sm:w-44"
            />
          </div>
          <button
            type="button"
            onClick={startCreate}
            className="inline-flex items-center gap-1.5 rounded-full bg-accent px-4 py-2 text-xs font-semibold text-paper dark:text-obsidian"
          >
            <Plus className="h-3.5 w-3.5" /> 新增论文
          </button>
        </div>
      </div>

      {editing && (
        <form onSubmit={handleSave} className="rounded-2xl border border-accent/50 bg-surface p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="font-serif text-base font-semibold text-ink">编辑论文条目</h4>
            <button type="button" onClick={() => setEditing(null)} className="text-ink-muted hover:text-ink">
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className={labelCls}>论文标题</label>
              <input
                className={inputCls}
                value={editing.title}
                onChange={(e) => setEditing({ ...editing, title: e.target.value })}
              />
            </div>
            <div>
              <label className={labelCls}>作者列表（逗号分隔）</label>
              <input
                className={inputCls}
                value={authorsRaw}
                onChange={(e) => setAuthorsRaw(e.target.value)}
              />
            </div>
            <div>
              <label className={labelCls}>高亮本人姓名</label>
              <input
                className={inputCls}
                value={editing.highlightAuthor}
                onChange={(e) => setEditing({ ...editing, highlightAuthor: e.target.value })}
              />
            </div>
            <div>
              <label className={labelCls}>会议 / 期刊名称 Venue</label>
              <input
                className={inputCls}
                value={editing.venue}
                onChange={(e) => setEditing({ ...editing, venue: e.target.value })}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={labelCls}>年份</label>
                <input
                  className={inputCls}
                  value={editing.year}
                  onChange={(e) => setEditing({ ...editing, year: e.target.value })}
                />
              </div>
              <div>
                <label className={labelCls}>类型</label>
                <select
                  className={inputCls}
                  value={editing.type}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      type: e.target.value as PublicationItem['type'],
                    })
                  }
                >
                  <option value="Conference">Conference</option>
                  <option value="Journal">Journal</option>
                  <option value="Preprint">Preprint</option>
                </select>
              </div>
            </div>
            <div className="sm:col-span-2">
              <label className={labelCls}>研究主题标签</label>
              <input
                className={inputCls}
                value={editing.tag}
                onChange={(e) => setEditing({ ...editing, tag: e.target.value })}
              />
            </div>
            <div className="sm:col-span-2">
              <label className={labelCls}>核心摘要 / 贡献一句话</label>
              <textarea
                rows={2}
                className={inputCls}
                value={editing.summary}
                onChange={(e) => setEditing({ ...editing, summary: e.target.value })}
              />
            </div>
            <div>
              <label className={labelCls}>arXiv 链接</label>
              <input
                className={inputCls}
                value={editing.links.arxiv ?? ''}
                onChange={(e) =>
                  setEditing({ ...editing, links: { ...editing.links, arxiv: e.target.value } })
                }
              />
            </div>
            <div>
              <label className={labelCls}>代码 Code 链接</label>
              <input
                className={inputCls}
                value={editing.links.code ?? ''}
                onChange={(e) =>
                  setEditing({ ...editing, links: { ...editing.links, code: e.target.value } })
                }
              />
            </div>
            <div>
              <label className={labelCls}>PDF 链接（或直接上传）</label>
              <div className="flex gap-2">
                <input
                  className={inputCls}
                  value={editing.links.pdf ?? ''}
                  onChange={(e) =>
                    setEditing({ ...editing, links: { ...editing.links, pdf: e.target.value } })
                  }
                  placeholder="/uploads/paper.pdf 或外链"
                />
                <button
                  type="button"
                  disabled={uploadingPdf}
                  onClick={() => pdfInputRef.current?.click()}
                  className="shrink-0 rounded-xl border border-line bg-surface-elevated px-3 text-xs text-ink hover:border-accent"
                >
                  {uploadingPdf ? '上传中...' : '上传PDF'}
                </button>
                <input
                  ref={pdfInputRef}
                  type="file"
                  accept="application/pdf"
                  className="hidden"
                  onChange={async (e) => {
                    const file = e.target.files?.[0]
                    if (!file) return
                    setUploadingPdf(true)
                    try {
                      const url = await onUploadFile(file)
                      setEditing((prev) =>
                        prev ? { ...prev, links: { ...prev.links, pdf: url } } : prev,
                      )
                      onNotify('论文 PDF 已上传并填入链接')
                    } catch {
                      onNotify('PDF 上传失败')
                    } finally {
                      setUploadingPdf(false)
                      e.target.value = ''
                    }
                  }}
                />
              </div>
            </div>
            <div>
              <label className={labelCls}>项目主页链接</label>
              <input
                className={inputCls}
                value={editing.links.project ?? ''}
                onChange={(e) =>
                  setEditing({ ...editing, links: { ...editing.links, project: e.target.value } })
                }
              />
            </div>
            <div className="sm:col-span-2">
              <label className={labelCls}>BibTeX 引用文本</label>
              <textarea
                rows={5}
                className={`${inputCls} font-mono text-xs`}
                value={editing.bibtex}
                onChange={(e) => setEditing({ ...editing, bibtex: e.target.value })}
              />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="rounded-full border border-line px-4 py-1.5 text-xs text-ink-muted"
            >
              取消
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-full bg-accent px-5 py-1.5 text-xs font-semibold text-paper dark:text-obsidian"
            >
              <Save className="h-3.5 w-3.5" /> 保存论文
            </button>
          </div>
        </form>
      )}

      <div className="space-y-3">
        {filtered.map((item) => {
          const realIdx = items.findIndex((x) => x.id === item.id)
          return (
            <div
              key={item.id}
              className="flex flex-col justify-between gap-4 rounded-2xl border border-line bg-surface p-5 sm:flex-row sm:items-center"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
                  <span className="rounded-full bg-accent/10 px-2.5 py-0.5 text-accent">
                    {item.venue}
                  </span>
                  <span className="text-ink-muted">
                    {item.type} · {item.year}
                  </span>
                </div>
                <div className="font-serif text-base font-semibold text-ink">{item.title}</div>
                <p className="text-xs text-ink-muted">{item.authors.join(', ')}</p>
              </div>
              <div className="flex shrink-0 items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => onChange(moveItem(items, realIdx, -1))}
                  disabled={realIdx <= 0}
                  className="rounded-lg border border-line p-2 text-ink-muted hover:text-ink disabled:opacity-30"
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onChange(moveItem(items, realIdx, 1))}
                  disabled={realIdx === items.length - 1}
                  className="rounded-lg border border-line p-2 text-ink-muted hover:text-ink disabled:opacity-30"
                >
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => startEdit(item)}
                  className="rounded-lg border border-line p-2 text-ink-muted hover:border-accent hover:text-accent"
                >
                  <Edit3 className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    await onChange(items.filter((x) => x.id !== item.id))
                    onNotify('已删除论文')
                  }}
                  className="rounded-lg border border-line p-2 text-ink-muted hover:border-red-500/50 hover:text-red-500"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

/* ==================== 5. BLOG POSTS CRUD ==================== */
export function PostsManager({
  items,
  onChange,
  onNotify,
}: {
  items: BlogPost[]
  onChange: (next: BlogPost[]) => Promise<void>
  onNotify: (msg: string) => void
}) {
  const [query, setQuery] = useState('')
  const [editing, setEditing] = useState<BlogPost | null>(null)
  const [tagsRaw, setTagsRaw] = useState('')

  const filtered = items.filter(
    (p) =>
      p.title.toLowerCase().includes(query.toLowerCase()) ||
      p.category.toLowerCase().includes(query.toLowerCase()) ||
      p.tags.some((t) => t.toLowerCase().includes(query.toLowerCase())),
  )

  const startCreate = () => {
    const today = new Date().toISOString().slice(0, 10)
    setEditing({
      id: `post-${Date.now()}`,
      title: '',
      date: today,
      readTime: '5 min',
      category: '技术笔记',
      tags: [],
      excerpt: '',
      sections: [{ heading: '', paragraphs: [''] }],
    })
    setTagsRaw('')
  }

  const startEdit = (item: BlogPost) => {
    setEditing({
      ...item,
      sections: item.sections.map((s) => ({
        ...s,
        paragraphs: [...s.paragraphs],
        code: s.code ? { ...s.code } : undefined,
      })),
    })
    setTagsRaw(item.tags.join(', '))
  }

  const updateSection = (idx: number, patch: Partial<PostSection>) => {
    if (!editing) return
    const next = [...editing.sections]
    next[idx] = { ...next[idx], ...patch }
    setEditing({ ...editing, sections: next })
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editing || !editing.title.trim()) {
      onNotify('请填写文章标题')
      return
    }
    const cleanSections = editing.sections
      .map((s) => ({
        heading: s.heading?.trim() || undefined,
        paragraphs: s.paragraphs.map((p) => p.trim()).filter(Boolean),
        quote: s.quote?.trim() || undefined,
        code: s.code?.snippet?.trim()
          ? { lang: s.code.lang.trim() || 'text', snippet: s.code.snippet }
          : undefined,
      }))
      .filter((s) => s.heading || s.paragraphs.length > 0 || s.quote || s.code)

    const payload: BlogPost = {
      ...editing,
      tags: splitComma(tagsRaw),
      sections: cleanSections.length > 0 ? cleanSections : [{ paragraphs: [editing.excerpt] }],
    }
    const exists = items.some((i) => i.id === payload.id)
    const next = exists
      ? items.map((i) => (i.id === payload.id ? payload : i))
      : [payload, ...items]
    await onChange(next)
    setEditing(null)
    onNotify(exists ? '文章已更新' : '已发布新文章')
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-serif text-lg font-semibold text-ink">博客与数字花园 ({items.length})</h3>
          <p className="text-xs text-ink-muted">支持分段标题、引言块与代码片段的完整写作编辑</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-2 rounded-full border border-line bg-surface px-3 py-1.5">
            <Search className="h-3.5 w-3.5 text-ink-muted" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="搜索文章..."
              className="w-32 bg-transparent text-xs text-ink focus:outline-none sm:w-44"
            />
          </div>
          <button
            type="button"
            onClick={startCreate}
            className="inline-flex items-center gap-1.5 rounded-full bg-accent px-4 py-2 text-xs font-semibold text-paper dark:text-obsidian"
          >
            <Plus className="h-3.5 w-3.5" /> 写新文章
          </button>
        </div>
      </div>

      {editing && (
        <form onSubmit={handleSave} className="rounded-2xl border border-accent/50 bg-surface p-6 space-y-5">
          <div className="flex items-center justify-between">
            <h4 className="font-serif text-base font-semibold text-ink">文章编辑器</h4>
            <button type="button" onClick={() => setEditing(null)} className="text-ink-muted hover:text-ink">
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="sm:col-span-3">
              <label className={labelCls}>文章标题</label>
              <input
                className={inputCls}
                value={editing.title}
                onChange={(e) => setEditing({ ...editing, title: e.target.value })}
              />
            </div>
            <div>
              <label className={labelCls}>分类</label>
              <input
                className={inputCls}
                value={editing.category}
                onChange={(e) => setEditing({ ...editing, category: e.target.value })}
              />
            </div>
            <div>
              <label className={labelCls}>日期</label>
              <input
                type="date"
                className={inputCls}
                value={editing.date}
                onChange={(e) => setEditing({ ...editing, date: e.target.value })}
              />
            </div>
            <div>
              <label className={labelCls}>预计阅读时长</label>
              <input
                className={inputCls}
                value={editing.readTime}
                onChange={(e) => setEditing({ ...editing, readTime: e.target.value })}
                placeholder="5 min"
              />
            </div>
            <div className="sm:col-span-3">
              <label className={labelCls}>标签（逗号分隔）</label>
              <input
                className={inputCls}
                value={tagsRaw}
                onChange={(e) => setTagsRaw(e.target.value)}
              />
            </div>
            <div className="sm:col-span-3">
              <label className={labelCls}>摘要简介</label>
              <textarea
                rows={2}
                className={inputCls}
                value={editing.excerpt}
                onChange={(e) => setEditing({ ...editing, excerpt: e.target.value })}
              />
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className={labelCls}>正文小节 ({editing.sections.length})</span>
              <button
                type="button"
                onClick={() =>
                  setEditing({
                    ...editing,
                    sections: [...editing.sections, { heading: '', paragraphs: [''] }],
                  })
                }
                className="inline-flex items-center gap-1 rounded-full border border-line px-3 py-1 text-xs text-ink-muted hover:border-accent hover:text-ink"
              >
                <Plus className="h-3 w-3" /> 添加小节
              </button>
            </div>

            {editing.sections.map((sec, idx) => (
              <div
                key={idx}
                className="space-y-3 rounded-xl border border-line bg-surface-elevated/40 p-4"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[11px] text-accent">Section #{idx + 1}</span>
                  {editing.sections.length > 1 && (
                    <button
                      type="button"
                      onClick={() =>
                        setEditing({
                          ...editing,
                          sections: editing.sections.filter((_, i) => i !== idx),
                        })
                      }
                      className="text-xs text-ink-muted hover:text-red-500"
                    >
                      删除此节
                    </button>
                  )}
                </div>
                <input
                  className={inputCls}
                  value={sec.heading ?? ''}
                  onChange={(e) => updateSection(idx, { heading: e.target.value })}
                  placeholder="小节标题（可选）"
                />
                <textarea
                  rows={4}
                  className={inputCls}
                  value={sec.paragraphs.join('\n\n')}
                  onChange={(e) =>
                    updateSection(idx, {
                      paragraphs: e.target.value.split(/\n{2,}/),
                    })
                  }
                  placeholder="正文段落（空一行自动分段）"
                />
                <input
                  className={inputCls}
                  value={sec.quote ?? ''}
                  onChange={(e) => updateSection(idx, { quote: e.target.value })}
                  placeholder="高亮引用语 Quote（可选）"
                />
                <div className="grid gap-2 sm:grid-cols-[120px_1fr]">
                  <input
                    className={`${inputCls} font-mono text-xs`}
                    value={sec.code?.lang ?? ''}
                    onChange={(e) =>
                      updateSection(idx, {
                        code: { lang: e.target.value, snippet: sec.code?.snippet ?? '' },
                      })
                    }
                    placeholder="语言 如 ts"
                  />
                  <textarea
                    rows={3}
                    className={`${inputCls} font-mono text-xs`}
                    value={sec.code?.snippet ?? ''}
                    onChange={(e) =>
                      updateSection(idx, {
                        code: { lang: sec.code?.lang ?? 'ts', snippet: e.target.value },
                      })
                    }
                    placeholder="代码片段（可选）"
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="rounded-full border border-line px-4 py-1.5 text-xs text-ink-muted"
            >
              取消
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-full bg-accent px-5 py-1.5 text-xs font-semibold text-paper dark:text-obsidian"
            >
              <Save className="h-3.5 w-3.5" /> 保存文章
            </button>
          </div>
        </form>
      )}

      <div className="space-y-3">
        {filtered.map((item) => {
          const realIdx = items.findIndex((x) => x.id === item.id)
          return (
            <div
              key={item.id}
              className="flex flex-col justify-between gap-4 rounded-2xl border border-line bg-surface p-5 sm:flex-row sm:items-center"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2 font-mono text-[11px]">
                  <span className="text-accent">{item.category}</span>
                  <span className="text-ink-muted">· {item.date}</span>
                  <span className="text-ink-muted">· {item.readTime}</span>
                </div>
                <div className="font-serif text-base font-semibold text-ink">{item.title}</div>
                <p className="text-xs text-ink-muted line-clamp-1">{item.excerpt}</p>
              </div>
              <div className="flex shrink-0 items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => onChange(moveItem(items, realIdx, -1))}
                  disabled={realIdx <= 0}
                  className="rounded-lg border border-line p-2 text-ink-muted hover:text-ink disabled:opacity-30"
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onChange(moveItem(items, realIdx, 1))}
                  disabled={realIdx === items.length - 1}
                  className="rounded-lg border border-line p-2 text-ink-muted hover:text-ink disabled:opacity-30"
                >
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => startEdit(item)}
                  className="rounded-lg border border-line p-2 text-ink-muted hover:border-accent hover:text-accent"
                >
                  <Edit3 className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    await onChange(items.filter((x) => x.id !== item.id))
                    onNotify('已删除文章')
                  }}
                  className="rounded-lg border border-line p-2 text-ink-muted hover:border-red-500/50 hover:text-red-500"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

/* ==================== 6. SETTINGS & BACKUP ==================== */
export function SettingsManager({
  content,
  onImport,
  onReset,
  onUploadFile,
  passcode,
  onUpdatePasscode,
  onNotify,
}: {
  content: SiteContent
  onImport: (data: SiteContent) => Promise<void>
  onReset: () => Promise<void>
  onUploadFile: (file: File) => Promise<string>
  passcode: string
  onUpdatePasscode: (nextCode: string) => void
  onNotify: (msg: string) => void
}) {
  const [newCode, setNewCode] = useState(passcode)
  const [uploadedUrl, setUploadedUrl] = useState('')
  const [uploadingAsset, setUploadingAsset] = useState(false)
  const importRef = useRef<HTMLInputElement | null>(null)
  const assetRef = useRef<HTMLInputElement | null>(null)

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(content, null, 2)], {
      type: 'application/json',
    })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'site-content.json'
    a.click()
    URL.revokeObjectURL(url)
    onNotify('已导出 site-content.json')
  }

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      const text = await file.text()
      const parsed = JSON.parse(text) as SiteContent
      if (!parsed.profile || !Array.isArray(parsed.projects)) {
        onNotify('JSON 格式不正确，缺少必要字段')
        return
      }
      await onImport(parsed)
      onNotify('已成功导入并覆盖站点数据')
    } catch {
      onNotify('解析 JSON 失败，请检查文件')
    } finally {
      e.target.value = ''
    }
  }

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-line bg-surface p-6 space-y-4">
        <h3 className="font-serif text-lg font-semibold text-ink">通用文件上传（简历 PDF / 配图 / 附件）</h3>
        <p className="text-xs leading-6 text-ink-muted">
          上传后直接生成可公网访问的地址（如 <code className="font-mono">/uploads/CV-xxx.pdf</code>），可粘贴到首屏链接、项目或论文中。单文件上限 25 MB。
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            disabled={uploadingAsset}
            onClick={() => assetRef.current?.click()}
            className="inline-flex items-center gap-2 rounded-full bg-accent px-5 py-2 text-xs font-semibold text-paper dark:text-obsidian"
          >
            <Upload className="h-3.5 w-3.5" /> {uploadingAsset ? '上传中...' : '选择文件上传'}
          </button>
          <input
            ref={assetRef}
            type="file"
            accept=".pdf,image/*,.txt,.md,.zip"
            className="hidden"
            onChange={async (e) => {
              const file = e.target.files?.[0]
              if (!file) return
              setUploadingAsset(true)
              try {
                const url = await onUploadFile(file)
                setUploadedUrl(url)
                navigator.clipboard?.writeText(url)
                onNotify('文件已上传，访问路径已复制到剪贴板')
              } catch {
                onNotify('文件上传失败')
              } finally {
                setUploadingAsset(false)
                e.target.value = ''
              }
            }}
          />
          {uploadedUrl && (
            <code className="rounded-xl border border-line bg-surface-elevated px-3 py-1.5 font-mono text-xs text-accent">
              {uploadedUrl}
            </code>
          )}
        </div>
      </div>

      <div className="rounded-2xl border border-line bg-surface p-6 space-y-4">
        <h3 className="font-serif text-lg font-semibold text-ink">数据导入 / 导出与重置</h3>
        <p className="text-xs leading-6 text-ink-muted">
          本地开发模式下，所有修改都会自动写入项目中的{' '}
          <code className="rounded bg-surface-elevated px-1.5 py-0.5 font-mono text-[11px] text-ink">
            public/data/site-content.json
          </code>{' '}
          文件；静态部署到线上时也可通过下方按钮随时备份或迁移数据。
        </p>

        <div className="flex flex-wrap gap-3 pt-1">
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-2 rounded-full bg-accent px-5 py-2 text-xs font-semibold text-paper dark:text-obsidian"
          >
            <Download className="h-3.5 w-3.5" /> 导出 site-content.json
          </button>
          <button
            type="button"
            onClick={() => importRef.current?.click()}
            className="inline-flex items-center gap-2 rounded-full border border-line px-5 py-2 text-xs font-medium text-ink hover:border-accent"
          >
            <Upload className="h-3.5 w-3.5 text-accent" /> 导入 JSON 恢复
          </button>
          <input
            ref={importRef}
            type="file"
            accept="application/json"
            onChange={handleImportFile}
            className="hidden"
          />
          <button
            type="button"
            onClick={async () => {
              if (window.confirm('确定要恢复为初始示例数据吗？当前修改将被覆盖。')) {
                await onReset()
                onNotify('已恢复初始示例数据')
              }
            }}
            className="inline-flex items-center gap-2 rounded-full border border-red-500/35 px-4 py-2 text-xs text-red-500 hover:bg-red-500/10"
          >
            <RotateCcw className="h-3.5 w-3.5" /> 恢复默认示例
          </button>
        </div>
      </div>

      <div className="rounded-2xl border border-line bg-surface p-6 space-y-4">
        <div className="flex items-center gap-2">
          <KeyRound className="h-4 w-4 text-accent" />
          <h3 className="font-serif text-lg font-semibold text-ink">后台访问口令</h3>
        </div>
        <p className="text-xs text-ink-muted">
          用于防止误入管理界面（默认口令为 <code className="font-mono">123456</code>，清空保存则免密直进）。
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <input
            type="text"
            value={newCode}
            onChange={(e) => setNewCode(e.target.value)}
            placeholder="留空表示不启用口令"
            className={`${inputCls} max-w-xs font-mono`}
          />
          <button
            type="button"
            onClick={() => {
              onUpdatePasscode(newCode.trim())
              onNotify(newCode.trim() ? '已更新后台口令' : '已关闭口令锁定')
            }}
            className="inline-flex items-center gap-1.5 rounded-full bg-accent px-5 py-2 text-xs font-semibold text-paper dark:text-obsidian"
          >
            <Save className="h-3.5 w-3.5" /> 保存口令
          </button>
        </div>
      </div>
    </div>
  )
}
