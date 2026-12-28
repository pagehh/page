import { useState } from 'react'
import { motion } from 'framer-motion'
import {
  ArrowLeft,
  BookOpen,
  Briefcase,
  Camera,
  CheckCircle2,
  Database,
  FileText,
  FolderKanban,
  HardDrive,
  Lock,
  MapPin,
  Moon,
  Settings,
  Sun,
  User,
} from 'lucide-react'
import type { SiteContent } from '../data/siteData'
import {
  ADMIN_PASSCODE_SESSION_KEY,
  type SyncMode,
} from '../hooks/useSiteContent'
import {
  PostsManager,
  ProfileEditor,
  ProjectsManager,
  PublicationsManager,
  SettingsManager,
  TimelineManager,
} from './admin/AdminSections'
import { MomentsManager, TravelsManager } from './admin/LifeAdminEditors'

type AdminTab =
  | 'profile'
  | 'timeline'
  | 'projects'
  | 'publications'
  | 'posts'
  | 'travels'
  | 'moments'
  | 'settings'

const PASSCODE_STORAGE = 'site-admin-passcode'
const SESSION_UNLOCK_KEY = 'site-admin-unlocked'

interface AdminDashboardProps {
  content: SiteContent
  syncMode: SyncMode
  saving: boolean
  lastSavedAt: string | null
  theme: 'dark' | 'light'
  onToggleTheme: () => void
  onSaveContent: (
    next: SiteContent | ((prev: SiteContent) => SiteContent),
  ) => Promise<{ ok: boolean; mode: SyncMode }>
  onUploadAvatar: (file: File) => Promise<string>
  onResetContent: () => Promise<{ ok: boolean; mode: SyncMode }>
  onExit: () => void
  onNotify: (msg: string) => void
}

const TABS: { id: AdminTab; label: string; icon: typeof User }[] = [
  { id: 'profile', label: '个人信息与头像', icon: User },
  { id: 'timeline', label: '经历时间线', icon: Briefcase },
  { id: 'projects', label: '精选作品集', icon: FolderKanban },
  { id: 'publications', label: '论文与研究', icon: FileText },
  { id: 'posts', label: '博客与笔记', icon: BookOpen },
  { id: 'travels', label: '足迹地图', icon: MapPin },
  { id: 'moments', label: '生活瞬间', icon: Camera },
  { id: 'settings', label: '备份与安全', icon: Settings },
]

export function AdminDashboard({
  content,
  syncMode,
  saving,
  lastSavedAt,
  theme,
  onToggleTheme,
  onSaveContent,
  onUploadAvatar,
  onResetContent,
  onExit,
  onNotify,
}: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>('profile')
  const [passcode, setPasscode] = useState<string>(() => {
    const saved = window.localStorage.getItem(PASSCODE_STORAGE)
    return saved === null ? '123456' : saved
  })
  const [unlocked, setUnlocked] = useState<boolean>(() => {
    const saved = window.localStorage.getItem(PASSCODE_STORAGE)
    if (saved === '') return true
    return window.sessionStorage.getItem(SESSION_UNLOCK_KEY) === '1'
  })
  const [codeInput, setCodeInput] = useState('')
  const [error, setError] = useState('')

  const handleUnlock = async (e: React.FormEvent) => {
    e.preventDefault()
    const attempt = codeInput.trim()

    try {
      const res = await fetch('/api/auth/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode: attempt }),
      })
      if (res.ok) {
        window.sessionStorage.setItem(ADMIN_PASSCODE_SESSION_KEY, attempt)
        window.sessionStorage.setItem(SESSION_UNLOCK_KEY, '1')
        setUnlocked(true)
        setError('')
        return
      }
      if (res.status === 401) {
        setError('服务器口令校验未通过（默认初始口令为 123456）')
        return
      }
    } catch {
      // dev/static mode fallback
    }

    if (attempt === passcode) {
      window.sessionStorage.setItem(ADMIN_PASSCODE_SESSION_KEY, attempt)
      window.sessionStorage.setItem(SESSION_UNLOCK_KEY, '1')
      setUnlocked(true)
      setError('')
    } else {
      setError('口令不正确（默认初始口令为 123456）')
    }
  }

  const handleUpdatePasscode = async (nextCode: string) => {
    const current = window.sessionStorage.getItem(ADMIN_PASSCODE_SESSION_KEY) ?? passcode
    try {
      const res = await fetch('/api/auth/passcode', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'X-Admin-Passcode': current,
        },
        body: JSON.stringify({ nextPasscode: nextCode }),
      })
      if (res.ok) {
        window.sessionStorage.setItem(ADMIN_PASSCODE_SESSION_KEY, nextCode)
      }
    } catch {
      // local mode fallback
    }
    setPasscode(nextCode)
    window.localStorage.setItem(PASSCODE_STORAGE, nextCode)
    window.sessionStorage.setItem(ADMIN_PASSCODE_SESSION_KEY, nextCode)
  }

  if (!unlocked) {
    return (
      <div className="flex min-h-screen items-center justify-center px-6 py-12">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md rounded-3xl border border-line bg-surface p-8 shadow-xl"
        >
          <div className="mb-6 flex items-center justify-between">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-accent/15 text-accent">
              <Lock className="h-5 w-5" />
            </div>
            <button
              type="button"
              onClick={onExit}
              className="inline-flex items-center gap-1.5 text-xs text-ink-muted hover:text-ink"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> 返回主页
            </button>
          </div>

          <h1 className="font-serif text-2xl font-semibold text-ink">网站内容管理后台</h1>
          <p className="mt-2 text-xs leading-6 text-ink-muted">
            请输入后台口令以管理个人信息、项目、论文与博客笔记。初始默认口令为{' '}
            <code className="rounded bg-surface-elevated px-1.5 py-0.5 font-mono text-ink">
              123456
            </code>
            ，进入后可在「备份与安全」修改或关闭。
          </p>

          <form onSubmit={handleUnlock} className="mt-6 space-y-4">
            <input
              autoFocus
              type="password"
              value={codeInput}
              onChange={(e) => setCodeInput(e.target.value)}
              placeholder="输入口令（默认 123456）"
              className="w-full rounded-xl border border-line bg-surface-elevated px-4 py-2.5 font-mono text-sm text-ink focus:border-accent focus:outline-none"
            />
            {error && <p className="text-xs text-red-500">{error}</p>}
            <button
              type="submit"
              className="w-full rounded-full bg-accent py-2.5 text-xs font-semibold text-paper dark:text-obsidian transition hover:opacity-90"
            >
              进入管理后台
            </button>
          </form>
        </motion.div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-surface-elevated/35 text-ink">
      {/* Topbar */}
      <header className="sticky top-0 z-40 border-b border-line bg-surface/85 px-5 py-3.5 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onExit}
              className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-3.5 py-1.5 text-xs font-medium text-ink transition hover:border-accent"
            >
              <ArrowLeft className="h-3.5 w-3.5 text-accent" />
              返回前台预览
            </button>
            <span className="hidden h-4 w-[1px] bg-line sm:inline-block" />
            <span className="font-serif text-base font-semibold text-ink">
              {content.profile.chineseName} · 内容管理后台
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface-elevated px-3 py-1 font-mono text-[11px] text-ink-muted">
              {syncMode === 'local-file' ? (
                <>
                  <HardDrive className="h-3.5 w-3.5 text-accent" />
                  <span>本地 JSON 直写已连接</span>
                </>
              ) : (
                <>
                  <Database className="h-3.5 w-3.5 text-accent-warm" />
                  <span>浏览器本地存储模式</span>
                </>
              )}
              {saving && <span className="ml-1 text-accent">保存中...</span>}
              {!saving && lastSavedAt && (
                <span className="ml-1 inline-flex items-center gap-1 text-accent">
                  <CheckCircle2 className="h-3 w-3" /> {lastSavedAt}
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={onToggleTheme}
              className="flex h-8 w-8 items-center justify-center rounded-full border border-line bg-surface text-ink-muted hover:text-ink"
              title="切换深浅主题"
            >
              {theme === 'dark' ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Main layout */}
      <div className="mx-auto grid max-w-6xl gap-6 px-5 py-8 md:grid-cols-[230px_1fr]">
        {/* Sidebar */}
        <aside className="space-y-1.5 md:sticky md:top-24 md:self-start">
          {TABS.map((tab) => {
            const Icon = tab.icon
            const active = activeTab === tab.id
            const count =
              tab.id === 'timeline'
                ? content.timeline.length
                : tab.id === 'projects'
                  ? content.projects.length
                  : tab.id === 'publications'
                    ? content.publications.length
                    : tab.id === 'posts'
                      ? content.posts.length
                      : tab.id === 'travels'
                        ? content.travels.length
                        : tab.id === 'moments'
                          ? content.moments.length
                          : null

            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-left text-xs font-medium transition ${
                  active
                    ? 'bg-accent text-paper dark:text-obsidian shadow-sm'
                    : 'text-ink-muted hover:bg-surface hover:text-ink'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon className="h-4 w-4" />
                  {tab.label}
                </span>
                {count !== null && (
                  <span
                    className={`rounded-full px-2 py-0.5 font-mono text-[10px] ${
                      active
                        ? 'bg-black/15 text-current'
                        : 'bg-surface-elevated text-ink-muted'
                    }`}
                  >
                    {count}
                  </span>
                )}
              </button>
            )
          })}
        </aside>

        {/* Active editor view */}
        <section className="min-w-0">
          {activeTab === 'profile' && (
            <ProfileEditor
              profile={content.profile}
              onSave={async (profile) => {
                await onSaveContent((prev) => ({ ...prev, profile }))
              }}
              onUploadAvatar={onUploadAvatar}
              onNotify={onNotify}
            />
          )}

          {activeTab === 'timeline' && (
            <TimelineManager
              items={content.timeline}
              onChange={async (timeline) => {
                await onSaveContent((prev) => ({ ...prev, timeline }))
              }}
              onNotify={onNotify}
            />
          )}

          {activeTab === 'projects' && (
            <ProjectsManager
              items={content.projects}
              onChange={async (projects) => {
                await onSaveContent((prev) => ({ ...prev, projects }))
              }}
              onNotify={onNotify}
            />
          )}

          {activeTab === 'publications' && (
            <PublicationsManager
              items={content.publications}
              defaultAuthor={content.profile.englishName || content.profile.chineseName}
              onChange={async (publications) => {
                await onSaveContent((prev) => ({ ...prev, publications }))
              }}
              onUploadFile={onUploadAvatar}
              onNotify={onNotify}
            />
          )}

          {activeTab === 'posts' && (
            <PostsManager
              items={content.posts}
              onChange={async (posts) => {
                await onSaveContent((prev) => ({ ...prev, posts }))
              }}
              onNotify={onNotify}
            />
          )}

          {activeTab === 'travels' && (
            <TravelsManager
              items={content.travels}
              onChange={async (travels) => {
                await onSaveContent((prev) => ({ ...prev, travels }))
              }}
              onUploadFile={onUploadAvatar}
              onNotify={onNotify}
            />
          )}

          {activeTab === 'moments' && (
            <MomentsManager
              items={content.moments}
              onChange={async (moments) => {
                await onSaveContent((prev) => ({ ...prev, moments }))
              }}
              onUploadFile={onUploadAvatar}
              onNotify={onNotify}
            />
          )}

          {activeTab === 'settings' && (
            <SettingsManager
              content={content}
              onImport={async (data) => {
                await onSaveContent(data)
              }}
              onReset={async () => {
                await onResetContent()
              }}
              onUploadFile={onUploadAvatar}
              passcode={passcode}
              onUpdatePasscode={handleUpdatePasscode}
              onNotify={onNotify}
            />
          )}
        </section>
      </div>
    </div>
  )
}
