import { useRef, useState } from 'react'
import {
  ArrowDown,
  ArrowUp,
  Camera,
  Edit3,
  MapPin,
  Plus,
  Save,
  Search,
  Trash2,
  Upload,
  X,
} from 'lucide-react'
import type { LifeMoment, TravelPhoto, TravelSpot } from '../../data/siteData'
import { CHINA_PROVINCES, CITY_PRESETS } from '../../data/cityPresets'
import { resolveAssetUrl } from '../../hooks/useSiteContent'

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

/* ==================== TRAVEL FOOTPRINTS CRUD ==================== */
export function TravelsManager({
  items,
  onChange,
  onUploadFile,
  onNotify,
}: {
  items: TravelSpot[]
  onChange: (next: TravelSpot[]) => Promise<void>
  onUploadFile: (file: File) => Promise<string>
  onNotify: (msg: string) => void
}) {
  const [query, setQuery] = useState('')
  const [presetSearch, setPresetSearch] = useState('')
  const [editing, setEditing] = useState<TravelSpot | null>(null)
  const [uploading, setUploading] = useState(false)
  const photoInputRef = useRef<HTMLInputElement | null>(null)

  const filtered = items.filter(
    (t) =>
      t.city.toLowerCase().includes(query.toLowerCase()) ||
      t.province.toLowerCase().includes(query.toLowerCase()) ||
      t.countryLabel.toLowerCase().includes(query.toLowerCase()) ||
      t.note.toLowerCase().includes(query.toLowerCase()),
  )

  const matchingPresets = CITY_PRESETS.filter((p) => {
    const q = presetSearch.trim().toLowerCase()
    if (!q) return true
    return (
      p.city.toLowerCase().includes(q) ||
      p.province.toLowerCase().includes(q) ||
      p.countryLabel.toLowerCase().includes(q)
    )
  }).slice(0, 14)

  const startCreate = () => {
    setEditing({
      id: `spot-${Date.now()}`,
      city: '',
      province: '天津市',
      country: 'China',
      countryLabel: '中国',
      lng: 117.2,
      lat: 39.08,
      date: new Date().toISOString().slice(0, 7),
      tag: '城市漫游',
      note: '',
      photos: [],
    })
    setPresetSearch('')
  }

  const startEdit = (item: TravelSpot) => {
    setEditing({
      ...item,
      photos: item.photos.map((p) => ({ ...p })),
    })
    setPresetSearch('')
  }

  const applyPreset = (preset: (typeof CITY_PRESETS)[number]) => {
    if (!editing) return
    setEditing({
      ...editing,
      city: preset.city,
      province: preset.province,
      country: preset.country,
      countryLabel: preset.countryLabel,
      lng: preset.lng,
      lat: preset.lat,
    })
    onNotify(`已自动填入「${preset.city}」的省份与经纬度`)
  }

  const handleUploadPhotos = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? [])
    if (files.length === 0 || !editing) return
    setUploading(true)
    try {
      const uploaded: TravelPhoto[] = []
      for (const file of files) {
        const url = await onUploadFile(file)
        uploaded.push({
          url,
          caption: file.name.replace(/\.[^.]+$/, ''),
        })
      }
      setEditing((prev) =>
        prev ? { ...prev, photos: [...prev.photos, ...uploaded] } : prev,
      )
      onNotify(`已上传 ${uploaded.length} 张旅行照片`)
    } catch {
      onNotify('上传照片失败，请重试')
    } finally {
      setUploading(false)
      e.target.value = ''
    }
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editing || !editing.city.trim()) {
      onNotify('请填写城市名称')
      return
    }
    const payload: TravelSpot = {
      ...editing,
      lng: Number(editing.lng) || 0,
      lat: Number(editing.lat) || 0,
      photos: editing.photos.filter((p) => p.url.trim()),
    }
    const exists = items.some((i) => i.id === payload.id)
    const next = exists
      ? items.map((i) => (i.id === payload.id ? payload : i))
      : [payload, ...items]
    await onChange(next)
    setEditing(null)
    onNotify(exists ? '足迹已更新' : '已点亮新足迹')
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-serif text-lg font-semibold text-ink">
            足迹地图管理 ({items.length})
          </h3>
          <p className="text-xs text-ink-muted">
            选城市自动填充省份/国家与经纬度，支持一次上传多张旅行照片
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-2 rounded-full border border-line bg-surface px-3 py-1.5">
            <Search className="h-3.5 w-3.5 text-ink-muted" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="搜索城市或省份..."
              className="w-32 bg-transparent text-xs text-ink focus:outline-none sm:w-44"
            />
          </div>
          <button
            type="button"
            onClick={startCreate}
            className="inline-flex items-center gap-1.5 rounded-full bg-accent px-4 py-2 text-xs font-semibold text-paper dark:text-obsidian"
          >
            <Plus className="h-3.5 w-3.5" /> 添加足迹
          </button>
        </div>
      </div>

      {editing && (
        <form
          onSubmit={handleSave}
          className="space-y-5 rounded-2xl border border-accent/50 bg-surface p-6"
        >
          <div className="flex items-center justify-between">
            <h4 className="font-serif text-base font-semibold text-ink">编辑旅行足迹</h4>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="text-ink-muted hover:text-ink"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* City preset quick picker */}
          <div className="rounded-xl border border-line bg-surface-elevated/50 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-[11px] text-accent">
                快捷城市库（点击自动填入经纬度与高亮区域）
              </span>
              <input
                value={presetSearch}
                onChange={(e) => setPresetSearch(e.target.value)}
                placeholder="输入如 成都 / 厦门 / 东京..."
                className="w-48 rounded-lg border border-line bg-surface px-2.5 py-1 text-xs text-ink focus:border-accent focus:outline-none"
              />
            </div>
            <div className="flex flex-wrap gap-1.5">
              {matchingPresets.map((preset) => (
                <button
                  key={`${preset.country}-${preset.city}`}
                  type="button"
                  onClick={() => applyPreset(preset)}
                  className="inline-flex items-center gap-1 rounded-full border border-line bg-surface px-2.5 py-1 text-[11px] text-ink-muted transition hover:border-accent hover:text-ink"
                >
                  <MapPin className="h-3 w-3 text-accent" />
                  {preset.city}
                  <span className="opacity-60">({preset.countryLabel})</span>
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className={labelCls}>城市名</label>
              <input
                className={inputCls}
                value={editing.city}
                onChange={(e) => setEditing({ ...editing, city: e.target.value })}
                placeholder="例如：天津 / 杭州 / 东京"
              />
            </div>
            <div>
              <label className={labelCls}>所属省份 / 地区（中国地图按此高亮）</label>
              <input
                list="china-provinces-list"
                className={inputCls}
                value={editing.province}
                onChange={(e) => setEditing({ ...editing, province: e.target.value })}
                placeholder="例如：天津市 / 浙江省"
              />
              <datalist id="china-provinces-list">
                {CHINA_PROVINCES.map((p) => (
                  <option key={p} value={p} />
                ))}
              </datalist>
            </div>
            <div>
              <label className={labelCls}>国家中文显示名</label>
              <input
                className={inputCls}
                value={editing.countryLabel}
                onChange={(e) => setEditing({ ...editing, countryLabel: e.target.value })}
                placeholder="中国 / 日本 / 英国"
              />
            </div>
            <div>
              <label className={labelCls}>国家英文名（世界地图按此高亮）</label>
              <input
                className={inputCls}
                value={editing.country}
                onChange={(e) => setEditing({ ...editing, country: e.target.value })}
                placeholder="China / Japan / United Kingdom"
              />
            </div>
            <div>
              <label className={labelCls}>经度 Longitude</label>
              <input
                type="number"
                step="0.01"
                className={`${inputCls} font-mono`}
                value={editing.lng}
                onChange={(e) => setEditing({ ...editing, lng: Number(e.target.value) })}
              />
            </div>
            <div>
              <label className={labelCls}>纬度 Latitude</label>
              <input
                type="number"
                step="0.01"
                className={`${inputCls} font-mono`}
                value={editing.lat}
                onChange={(e) => setEditing({ ...editing, lat: Number(e.target.value) })}
              />
            </div>
            <div>
              <label className={labelCls}>到访时间</label>
              <input
                className={inputCls}
                value={editing.date}
                onChange={(e) => setEditing({ ...editing, date: e.target.value })}
                placeholder="2025-10 或 2024 — 至今"
              />
            </div>
            <div>
              <label className={labelCls}>旅行标签</label>
              <input
                className={inputCls}
                value={editing.tag}
                onChange={(e) => setEditing({ ...editing, tag: e.target.value })}
                placeholder="海滨采风 / 求学常驻 / 学术会议"
              />
            </div>
            <div className="sm:col-span-2">
              <label className={labelCls}>城市印象 / 短记</label>
              <textarea
                rows={3}
                className={inputCls}
                value={editing.note}
                onChange={(e) => setEditing({ ...editing, note: e.target.value })}
                placeholder="写几句关于这座城市的记忆..."
              />
            </div>
          </div>

          {/* Multi-photo manager */}
          <div className="space-y-3 rounded-xl border border-line bg-surface-elevated/40 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-[11px] uppercase tracking-wider text-ink-muted">
                当地照片 ({editing.photos.length})
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={uploading}
                  onClick={() => photoInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 rounded-full bg-accent px-3.5 py-1.5 text-xs font-semibold text-paper dark:text-obsidian"
                >
                  <Upload className="h-3.5 w-3.5" />
                  {uploading ? '上传中...' : '批量上传照片'}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setEditing({
                      ...editing,
                      photos: [...editing.photos, { url: '', caption: '' }],
                    })
                  }
                  className="inline-flex items-center gap-1 rounded-full border border-line bg-surface px-3 py-1.5 text-xs text-ink-muted hover:text-ink"
                >
                  <Plus className="h-3 w-3" /> 填外链
                </button>
                <input
                  ref={photoInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  className="hidden"
                  onChange={handleUploadPhotos}
                />
              </div>
            </div>

            {editing.photos.length > 0 && (
              <div className="space-y-2.5">
                {editing.photos.map((photo, idx) => (
                  <div
                    key={idx}
                    className="grid items-center gap-2 rounded-xl border border-line bg-surface p-2.5 sm:grid-cols-[64px_1fr_1fr_auto]"
                  >
                    <div className="h-12 w-16 overflow-hidden rounded-lg border border-line bg-surface-elevated">
                      {photo.url ? (
                        <img
                          src={resolveAssetUrl(photo.url)}
                          alt={photo.caption || ''}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center text-ink-muted">
                          <Camera className="h-4 w-4 opacity-50" />
                        </div>
                      )}
                    </div>
                    <input
                      className={inputCls}
                      value={photo.url}
                      placeholder="图片路径 / URL"
                      onChange={(e) => {
                        const next = [...editing.photos]
                        next[idx] = { ...next[idx], url: e.target.value }
                        setEditing({ ...editing, photos: next })
                      }}
                    />
                    <input
                      className={inputCls}
                      value={photo.caption ?? ''}
                      placeholder="照片说明文字（可选）"
                      onChange={(e) => {
                        const next = [...editing.photos]
                        next[idx] = { ...next[idx], caption: e.target.value }
                        setEditing({ ...editing, photos: next })
                      }}
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setEditing({
                          ...editing,
                          photos: editing.photos.filter((_, i) => i !== idx),
                        })
                      }
                      className="rounded-lg p-2 text-ink-muted hover:text-red-500"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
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
              <Save className="h-3.5 w-3.5" /> 保存足迹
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
                    {item.countryLabel} · {item.province}
                  </span>
                  <span className="text-ink-muted">{item.date}</span>
                  <span className="text-accent-warm">{item.photos.length} 张照片</span>
                </div>
                <div className="font-serif text-base font-semibold text-ink">
                  {item.city}{' '}
                  <span className="font-sans text-xs font-normal text-ink-muted">
                    · {item.tag}
                  </span>
                </div>
                <p className="line-clamp-1 text-xs text-ink-muted">{item.note}</p>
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
                    onNotify('已删除足迹')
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

/* ==================== LIFE MOMENTS CRUD ==================== */
export function MomentsManager({
  items,
  onChange,
  onUploadFile,
  onNotify,
}: {
  items: LifeMoment[]
  onChange: (next: LifeMoment[]) => Promise<void>
  onUploadFile: (file: File) => Promise<string>
  onNotify: (msg: string) => void
}) {
  const [query, setQuery] = useState('')
  const [editing, setEditing] = useState<LifeMoment | null>(null)
  const [tagsRaw, setTagsRaw] = useState('')
  const [uploading, setUploading] = useState(false)
  const imgRef = useRef<HTMLInputElement | null>(null)

  const filtered = items.filter(
    (m) =>
      m.title.toLowerCase().includes(query.toLowerCase()) ||
      m.kind.includes(query) ||
      m.note.toLowerCase().includes(query.toLowerCase()),
  )

  const startCreate = () => {
    setEditing({
      id: `moment-${Date.now()}`,
      kind: '摄影',
      title: '',
      subtitle: '',
      date: new Date().toISOString().slice(0, 10),
      location: '',
      note: '',
      imageUrl: '',
      link: '',
      tags: [],
    })
    setTagsRaw('')
  }

  const startEdit = (item: LifeMoment) => {
    setEditing({ ...item })
    setTagsRaw(item.tags.join(', '))
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editing || !editing.title.trim()) {
      onNotify('请填写标题')
      return
    }
    const payload: LifeMoment = {
      ...editing,
      location: editing.location?.trim() || undefined,
      imageUrl: editing.imageUrl?.trim() || undefined,
      link: editing.link?.trim() || undefined,
      tags: splitComma(tagsRaw),
    }
    const exists = items.some((i) => i.id === payload.id)
    const next = exists
      ? items.map((i) => (i.id === payload.id ? payload : i))
      : [payload, ...items]
    await onChange(next)
    setEditing(null)
    onNotify(exists ? '生活瞬间已更新' : '已发布新生活瞬间')
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-serif text-lg font-semibold text-ink">
            精选生活瞬间 ({items.length})
          </h3>
          <p className="text-xs text-ink-muted">管理摄影作品、近期音乐与日常碎片卡片</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-2 rounded-full border border-line bg-surface px-3 py-1.5">
            <Search className="h-3.5 w-3.5 text-ink-muted" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="搜索瞬间..."
              className="w-32 bg-transparent text-xs text-ink focus:outline-none sm:w-44"
            />
          </div>
          <button
            type="button"
            onClick={startCreate}
            className="inline-flex items-center gap-1.5 rounded-full bg-accent px-4 py-2 text-xs font-semibold text-paper dark:text-obsidian"
          >
            <Plus className="h-3.5 w-3.5" /> 新增瞬间
          </button>
        </div>
      </div>

      {editing && (
        <form
          onSubmit={handleSave}
          className="space-y-4 rounded-2xl border border-accent/50 bg-surface p-6"
        >
          <div className="flex items-center justify-between">
            <h4 className="font-serif text-base font-semibold text-ink">编辑生活瞬间</h4>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="text-ink-muted hover:text-ink"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className={labelCls}>分类</label>
              <select
                className={inputCls}
                value={editing.kind}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    kind: e.target.value as LifeMoment['kind'],
                  })
                }
              >
                <option value="摄影">摄影</option>
                <option value="音乐">音乐</option>
                <option value="日常">日常</option>
              </select>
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
            <div className="sm:col-span-2">
              <label className={labelCls}>标题</label>
              <input
                className={inputCls}
                value={editing.title}
                onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                placeholder="例如：海河蓝调时刻 / 近期循环歌单"
              />
            </div>
            <div>
              <label className={labelCls}>副标题（相机参数 / 歌手 / 心情）</label>
              <input
                className={inputCls}
                value={editing.subtitle}
                onChange={(e) => setEditing({ ...editing, subtitle: e.target.value })}
                placeholder="35mm · f/2.0 或 歌手名"
              />
            </div>
            <div>
              <label className={labelCls}>地点（可选）</label>
              <input
                className={inputCls}
                value={editing.location ?? ''}
                onChange={(e) => setEditing({ ...editing, location: e.target.value })}
                placeholder="天津 · 海河"
              />
            </div>
            <div className="sm:col-span-2">
              <label className={labelCls}>配图（摄影作品推荐上传）</label>
              <div className="flex gap-2">
                <input
                  className={inputCls}
                  value={editing.imageUrl ?? ''}
                  onChange={(e) => setEditing({ ...editing, imageUrl: e.target.value })}
                  placeholder="/uploads/xxx.jpg 或留空"
                />
                <button
                  type="button"
                  disabled={uploading}
                  onClick={() => imgRef.current?.click()}
                  className="shrink-0 rounded-xl border border-line bg-surface-elevated px-3.5 text-xs text-ink hover:border-accent"
                >
                  {uploading ? '上传中...' : '上传图片'}
                </button>
                <input
                  ref={imgRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={async (e) => {
                    const file = e.target.files?.[0]
                    if (!file) return
                    setUploading(true)
                    try {
                      const url = await onUploadFile(file)
                      setEditing((prev) => (prev ? { ...prev, imageUrl: url } : prev))
                      onNotify('图片已上传')
                    } catch {
                      onNotify('图片上传失败')
                    } finally {
                      setUploading(false)
                      e.target.value = ''
                    }
                  }}
                />
              </div>
            </div>
            <div className="sm:col-span-2">
              <label className={labelCls}>文字记录</label>
              <textarea
                rows={3}
                className={inputCls}
                value={editing.note}
                onChange={(e) => setEditing({ ...editing, note: e.target.value })}
              />
            </div>
            <div>
              <label className={labelCls}>外链（可选，如网易云/Spotify/相册）</label>
              <input
                className={inputCls}
                value={editing.link ?? ''}
                onChange={(e) => setEditing({ ...editing, link: e.target.value })}
              />
            </div>
            <div>
              <label className={labelCls}>标签（逗号分隔）</label>
              <input
                className={inputCls}
                value={tagsRaw}
                onChange={(e) => setTagsRaw(e.target.value)}
                placeholder="扫街, 胶片感"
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
              <Save className="h-3.5 w-3.5" /> 保存瞬间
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
                  <span className="rounded-full bg-accent/10 px-2.5 py-0.5 text-accent">
                    {item.kind}
                  </span>
                  <span className="text-ink-muted">{item.date}</span>
                  {item.location && <span className="text-ink-muted">· {item.location}</span>}
                </div>
                <div className="font-serif text-base font-semibold text-ink">{item.title}</div>
                <p className="line-clamp-1 text-xs text-ink-muted">{item.note}</p>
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
                    onNotify('已删除生活瞬间')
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
