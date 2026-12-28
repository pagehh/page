import { useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  ArrowUpRight,
  BookOpen,
  Code2,
  Copy,
  FileText,
  MapPin,
  Moon,
  Search,
  Settings2,
  Sparkles,
  Sun,
  User,
} from 'lucide-react'
import type { BlogPost, ProjectItem, SiteContent } from '../data/siteData'

interface CommandPaletteProps {
  open: boolean
  content: SiteContent
  theme: 'dark' | 'light'
  onClose: () => void
  onToggleTheme: () => void
  onOpenAdmin: () => void
  onSelectProject: (project: ProjectItem) => void
  onSelectPost: (post: BlogPost) => void
  onCopyEmail: () => void
}

interface CommandItem {
  id: string
  group: string
  label: string
  sublabel?: string
  icon: typeof User
  action: () => void
}

export function CommandPalette({
  open,
  content,
  theme,
  onClose,
  onToggleTheme,
  onOpenAdmin,
  onSelectProject,
  onSelectPost,
  onCopyEmail,
}: CommandPaletteProps) {
  const [query, setQuery] = useState('')

  useEffect(() => {
    if (!open) setQuery('')
  }, [open])

  const items = useMemo<CommandItem[]>(() => {
    const jump = (id: string) => {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
      onClose()
    }

    return [
      {
        id: 'nav-about',
        group: '快速跳转',
        label: '关于与经历',
        sublabel: 'Bento 概览 · 时间线',
        icon: User,
        action: () => jump('about'),
      },
      {
        id: 'nav-projects',
        group: '快速跳转',
        label: '精选作品集',
        sublabel: '项目筛选 · 详情卡片',
        icon: Code2,
        action: () => jump('projects'),
      },
      {
        id: 'nav-pubs',
        group: '快速跳转',
        label: '论文与研究',
        sublabel: 'Publications · BibTeX',
        icon: FileText,
        action: () => jump('publications'),
      },
      {
        id: 'nav-writing',
        group: '快速跳转',
        label: '博客与数字花园',
        sublabel: '文章 · 笔记阅读器',
        icon: BookOpen,
        action: () => jump('writing'),
      },
      {
        id: 'nav-life',
        group: '快速跳转',
        label: '个人生活与足迹地图',
        sublabel: '中国/世界足迹 · 摄影 · 音乐',
        icon: MapPin,
        action: () => jump('life'),
      },
      ...content.projects.map((p) => ({
        id: `proj-${p.id}`,
        group: '项目',
        label: p.title,
        sublabel: p.subtitle,
        icon: ArrowUpRight,
        action: () => {
          onClose()
          onSelectProject(p)
        },
      })),
      ...content.publications.map((pub) => ({
        id: `pub-${pub.id}`,
        group: '论文',
        label: pub.title,
        sublabel: `${pub.venue} · ${pub.year}`,
        icon: FileText,
        action: () => jump('publications'),
      })),
      ...content.posts.map((post) => ({
        id: `post-${post.id}`,
        group: '笔记',
        label: post.title,
        sublabel: `${post.category} · ${post.readTime}`,
        icon: BookOpen,
        action: () => {
          onClose()
          onSelectPost(post)
        },
      })),
      {
        id: 'act-admin',
        group: '操作',
        label: '进入内容管理后台 (Admin CMS)',
        sublabel: '增删改查个人信息、作品、论文与文章',
        icon: Settings2,
        action: () => {
          onClose()
          onOpenAdmin()
        },
      },
      {
        id: 'act-theme',
        group: '操作',
        label: theme === 'dark' ? '切换到浅色编辑风' : '切换到深色未来感',
        sublabel: 'Theme Toggle',
        icon: theme === 'dark' ? Sun : Moon,
        action: () => {
          onToggleTheme()
          onClose()
        },
      },
      {
        id: 'act-email',
        group: '操作',
        label: `复制邮箱 (${content.profile.email})`,
        sublabel: 'Copy to clipboard',
        icon: Copy,
        action: () => {
          onCopyEmail()
          onClose()
        },
      },
    ]
  }, [
    content,
    theme,
    onClose,
    onToggleTheme,
    onOpenAdmin,
    onSelectProject,
    onSelectPost,
    onCopyEmail,
  ])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return items
    return items.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        (item.sublabel?.toLowerCase().includes(q) ?? false) ||
        item.group.toLowerCase().includes(q),
    )
  }, [items, query])

  const groups = Array.from(new Set(filtered.map((i) => i.group)))

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[80] flex items-start justify-center bg-black/55 px-4 pt-[14vh] backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: -12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -10 }}
            transition={{ type: 'spring', stiffness: 400, damping: 32 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl overflow-hidden rounded-2xl border border-line bg-surface shadow-2xl"
          >
            <div className="flex items-center gap-3 border-b border-line px-4 py-3.5">
              <Search className="h-4 w-4 text-ink-muted" />
              <input
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="搜索模块、项目、论文、笔记或打开后台..."
                className="w-full bg-transparent text-sm text-ink placeholder:text-ink-muted/70 focus:outline-none"
              />
              <button
                type="button"
                onClick={onClose}
                className="rounded border border-line px-1.5 py-0.5 font-mono text-[10px] text-ink-muted hover:text-ink"
              >
                ESC
              </button>
            </div>

            <div className="max-h-[52vh] overflow-y-auto p-2">
              {filtered.length === 0 ? (
                <div className="flex flex-col items-center justify-center gap-2 py-12 text-sm text-ink-muted">
                  <Sparkles className="h-5 w-5 opacity-60" />
                  <span>没有匹配的结果</span>
                </div>
              ) : (
                groups.map((group) => (
                  <div key={group} className="mb-2 last:mb-0">
                    <div className="px-3 py-1.5 font-mono text-[10px] uppercase tracking-widest text-ink-muted">
                      {group}
                    </div>
                    {filtered
                      .filter((i) => i.group === group)
                      .map((item) => {
                        const Icon = item.icon
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={item.action}
                            className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition hover:bg-surface-elevated"
                          >
                            <Icon className="h-4 w-4 shrink-0 text-accent" />
                            <div className="min-w-0 flex-1">
                              <div className="truncate text-sm font-medium text-ink">
                                {item.label}
                              </div>
                              {item.sublabel && (
                                <div className="truncate text-xs text-ink-muted">
                                  {item.sublabel}
                                </div>
                              )}
                            </div>
                          </button>
                        )
                      })}
                  </div>
                ))
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
