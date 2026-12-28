import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  ArrowDown,
  ArrowUp,
  ArrowUpRight,
  BookOpen,
  Check,
  ChevronDown,
  Clock,
  Copy,
  FileText,
  Mail,
  MapPin,
  Quote,
  Search,
  Settings2,
  Sparkles,
} from 'lucide-react'
import type { BlogPost, ProjectItem, PublicationItem } from './data/siteData'
import { resolveAssetUrl, useSiteContent } from './hooks/useSiteContent'
import { MagneticCursor } from './components/MagneticCursor'
import { HeroCanvas } from './components/HeroCanvas'
import { EditorialAvatar } from './components/EditorialAvatar'
import { Navbar } from './components/Navbar'
import { CommandPalette } from './components/CommandPalette'
import { SpotlightCard } from './components/SpotlightCard'
import {
  BibtexModal,
  PostReaderModal,
  ProjectModal,
} from './components/DetailModals'

const PersonalLifeSection = lazy(() =>
  import('./components/PersonalLifeSection').then((m) => ({
    default: m.PersonalLifeSection,
  })),
)

const AdminDashboard = lazy(() =>
  import('./components/AdminDashboard').then((m) => ({
    default: m.AdminDashboard,
  })),
)

const PUB_TYPES = ['全部', 'Conference', 'Journal', 'Preprint'] as const

function isAdminLocation(): boolean {
  if (typeof window === 'undefined') return false
  return window.location.hash === '#admin' || window.location.pathname === '/admin'
}

function SectionHeader({
  index,
  title,
  subtitle,
}: {
  index: string
  title: string
  subtitle: string
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.35 }}
      transition={{ duration: 0.5 }}
      className="mb-10 flex flex-col gap-2 border-b border-line/70 pb-6 sm:flex-row sm:items-end sm:justify-between"
    >
      <div>
        <div className="mb-2 flex items-center gap-2 font-mono text-xs text-accent">
          <span>{index}</span>
          <span className="h-[1px] w-8 bg-accent/50" />
        </div>
        <h2 className="font-serif text-3xl font-medium tracking-tight text-ink sm:text-4xl">
          {title}
        </h2>
      </div>
      <p className="max-w-md text-sm text-ink-muted sm:text-right">{subtitle}</p>
    </motion.div>
  )
}

export default function App() {
  const {
    content,
    syncMode,
    saving,
    lastSavedAt,
    saveContent,
    uploadAvatar,
    resetContent,
  } = useSiteContent()

  const { profile, timeline, projects, publications, posts, travels, moments } = content

  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    if (typeof window === 'undefined') return 'light'
    const saved = window.localStorage.getItem('site-theme-v2')
    return saved === 'dark' ? 'dark' : 'light'
  })

  const [isAdmin, setIsAdmin] = useState<boolean>(isAdminLocation)
  const [activeSection, setActiveSection] = useState('about')
  const [paletteOpen, setPaletteOpen] = useState(false)
  const [emailMenuOpen, setEmailMenuOpen] = useState(false)
  const [ambientCanvas, setAmbientCanvas] = useState(false)
  const [toast, setToast] = useState<string | null>(null)
  const [localTime, setLocalTime] = useState('')
  const emailMenuRef = useRef<HTMLDivElement | null>(null)

  const [projectFilter, setProjectFilter] = useState<string>('全部')
  const [pubFilter, setPubFilter] = useState<(typeof PUB_TYPES)[number]>('全部')
  const [postQuery, setPostQuery] = useState('')

  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null)
  const [selectedPost, setSelectedPost] = useState<BlogPost | null>(null)
  const [selectedPub, setSelectedPub] = useState<PublicationItem | null>(null)

  useEffect(() => {
    document.title = `${profile.chineseName} ${profile.englishName} · 个人主页`
  }, [profile.chineseName, profile.englishName])

  useEffect(() => {
    const syncRoute = () => setIsAdmin(isAdminLocation())
    window.addEventListener('hashchange', syncRoute)
    window.addEventListener('popstate', syncRoute)
    return () => {
      window.removeEventListener('hashchange', syncRoute)
      window.removeEventListener('popstate', syncRoute)
    }
  }, [])

  const openAdmin = useCallback(() => {
    window.location.hash = '#admin'
    setIsAdmin(true)
    window.scrollTo({ top: 0 })
  }, [])

  const exitAdmin = useCallback(() => {
    if (window.location.pathname === '/admin') {
      window.history.pushState({}, '', '/')
    } else {
      window.location.hash = ''
    }
    setIsAdmin(false)
    window.scrollTo({ top: 0 })
  }, [])

  useEffect(() => {
    const root = document.documentElement
    root.classList.toggle('dark', theme === 'dark')
    window.localStorage.setItem('site-theme-v2', theme)
  }, [theme])

  useEffect(() => {
    const updateClock = () => {
      try {
        const formatted = new Intl.DateTimeFormat('zh-CN', {
          timeZone: profile.timezone || 'Asia/Shanghai',
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: false,
        }).format(new Date())
        setLocalTime(formatted)
      } catch {
        setLocalTime(new Date().toTimeString().slice(0, 8))
      }
    }
    updateClock()
    const id = window.setInterval(updateClock, 1000)
    return () => window.clearInterval(id)
  }, [profile.timezone])

  useEffect(() => {
    if (isAdmin) return
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setPaletteOpen((prev) => !prev)
      } else if (e.key === 'Escape') {
        setPaletteOpen(false)
        setEmailMenuOpen(false)
        setSelectedProject(null)
        setSelectedPost(null)
        setSelectedPub(null)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [isAdmin])

  useEffect(() => {
    const onClickOutside = (e: MouseEvent) => {
      if (
        emailMenuRef.current &&
        !emailMenuRef.current.contains(e.target as Node)
      ) {
        setEmailMenuOpen(false)
      }
    }
    document.addEventListener('mousedown', onClickOutside)
    return () => document.removeEventListener('mousedown', onClickOutside)
  }, [])

  useEffect(() => {
    if (isAdmin) return
    const ids = ['about', 'projects', 'publications', 'writing', 'life']
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id)
          }
        }
      },
      { rootMargin: '-35% 0px -50% 0px' },
    )
    ids.forEach((id) => {
      const el = document.getElementById(id)
      if (el) observer.observe(el)
    })
    return () => observer.disconnect()
  }, [isAdmin])

  const showToast = useCallback((msg: string) => {
    setToast(msg)
    window.setTimeout(() => setToast(null), 2400)
  }, [])

  const handleCopyEmail = useCallback(() => {
    navigator.clipboard?.writeText(profile.email)
    setEmailMenuOpen(false)
    showToast(`已复制邮箱：${profile.email}`)
  }, [profile.email, showToast])

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))
  }, [])

  const projectCategories = useMemo(() => {
    const cats = Array.from(new Set(projects.map((p) => p.category).filter(Boolean)))
    return ['全部', ...cats]
  }, [projects])

  const filteredProjects = useMemo(
    () =>
      projectFilter === '全部'
        ? projects
        : projects.filter((p) => p.category === projectFilter),
    [projects, projectFilter],
  )

  const filteredPubs = useMemo(
    () =>
      pubFilter === '全部'
        ? publications
        : publications.filter((p) => p.type === pubFilter),
    [publications, pubFilter],
  )

  const filteredPosts = useMemo(() => {
    const q = postQuery.trim().toLowerCase()
    if (!q) return posts
    return posts.filter(
      (post) =>
        post.title.toLowerCase().includes(q) ||
        post.excerpt.toLowerCase().includes(q) ||
        post.category.toLowerCase().includes(q) ||
        post.tags.some((t) => t.toLowerCase().includes(q)),
    )
  }, [posts, postQuery])

  if (isAdmin) {
    return (
      <>
        <Suspense
          fallback={
            <div className="flex min-h-screen items-center justify-center font-mono text-xs text-ink-muted">
              正在加载管理后台...
            </div>
          }
        >
          <AdminDashboard
            content={content}
            syncMode={syncMode}
            saving={saving}
            lastSavedAt={lastSavedAt}
            theme={theme}
            onToggleTheme={toggleTheme}
            onSaveContent={saveContent}
            onUploadAvatar={uploadAvatar}
            onResetContent={resetContent}
            onExit={exitAdmin}
            onNotify={showToast}
          />
        </Suspense>
        <AnimatePresence>
          {toast && (
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 14 }}
              className="fixed bottom-6 left-1/2 z-[90] flex -translate-x-1/2 items-center gap-2 rounded-full border border-accent/50 bg-surface px-4 py-2 text-xs font-medium text-ink shadow-xl"
            >
              <Check className="h-3.5 w-3.5 text-accent" />
              {toast}
            </motion.div>
          )}
        </AnimatePresence>
      </>
    )
  }

  return (
    <div id="top" className="relative min-h-screen text-ink">
      <MagneticCursor />

      <Navbar
        brand={profile.brand}
        activeSection={activeSection}
        theme={theme}
        showAdminButton={syncMode === 'local-file'}
        onToggleTheme={toggleTheme}
        onOpenPalette={() => setPaletteOpen(true)}
        onOpenAdmin={openAdmin}
      />

      <CommandPalette
        open={paletteOpen}
        content={content}
        theme={theme}
        onClose={() => setPaletteOpen(false)}
        onToggleTheme={toggleTheme}
        onOpenAdmin={openAdmin}
        onSelectProject={setSelectedProject}
        onSelectPost={setSelectedPost}
        onCopyEmail={handleCopyEmail}
      />

      <ProjectModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
      />
      <PostReaderModal
        post={selectedPost}
        onClose={() => setSelectedPost(null)}
      />
      <BibtexModal pub={selectedPub} onClose={() => setSelectedPub(null)} />

      {/* Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 14 }}
            className="fixed bottom-6 left-1/2 z-[90] flex -translate-x-1/2 items-center gap-2 rounded-full border border-accent/50 bg-surface px-4 py-2 text-xs font-medium text-ink shadow-xl"
          >
            <Check className="h-3.5 w-3.5 text-accent" />
            {toast}
          </motion.div>
        )}
      </AnimatePresence>

      {/* EDITORIAL HERO */}
      <section className="relative flex min-h-[86vh] items-center overflow-hidden px-6 pt-28 pb-16">
        {ambientCanvas && <HeroCanvas theme={theme} />}

        <div className="relative z-10 mx-auto w-full max-w-5xl">
          <div className="flex flex-col-reverse items-start justify-between gap-12 md:flex-row md:items-center md:gap-16">
            <div className="max-w-xl flex-1">
              <motion.p
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45 }}
                className="text-[13px] tracking-wide text-ink-muted"
              >
                {profile.affiliation}
              </motion.p>

              <motion.h1
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.06 }}
                className="mt-5 font-serif text-5xl font-medium leading-[1.12] tracking-[0.04em] text-ink sm:text-6xl md:text-[66px]"
              >
                {profile.chineseName}
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.12 }}
                className="mt-2 font-latinSerif text-2xl italic tracking-wide text-ink-muted/90 sm:text-[28px]"
              >
                {profile.englishName}
              </motion.p>

              <motion.p
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.18 }}
                className="mt-8 text-[15px] leading-[1.9] text-ink-muted sm:text-base"
              >
                {profile.tagline}
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.25 }}
                className="mt-10 flex flex-wrap items-center gap-x-7 gap-y-4 text-sm text-ink"
              >
                {profile.heroLinks.map((link, idx) => {
                  if (link.kind === 'email') {
                    return (
                      <div key={`${link.label}-${idx}`} ref={emailMenuRef} className="relative">
                        <button
                          type="button"
                          onClick={() => setEmailMenuOpen((v) => !v)}
                          className="editorial-link text-ink"
                        >
                          <span>{link.label}</span>
                          <ChevronDown
                            className={`h-3.5 w-3.5 text-ink-muted transition-transform duration-200 ${
                              emailMenuOpen ? 'rotate-180' : ''
                            }`}
                          />
                        </button>

                        <AnimatePresence>
                          {emailMenuOpen && (
                            <motion.div
                              initial={{ opacity: 0, y: 8, scale: 0.96 }}
                              animate={{ opacity: 1, y: 0, scale: 1 }}
                              exit={{ opacity: 0, y: 6, scale: 0.96 }}
                              transition={{ duration: 0.18 }}
                              className="absolute left-0 top-full z-30 mt-2.5 w-60 rounded-2xl border border-line bg-surface p-2 shadow-xl"
                            >
                              <div className="px-3 py-1.5 font-mono text-[11px] text-ink-muted">
                                {profile.email}
                              </div>
                              <button
                                type="button"
                                onClick={handleCopyEmail}
                                className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs text-ink transition hover:bg-surface-elevated"
                              >
                                <Copy className="h-3.5 w-3.5 text-accent" />
                                复制邮箱地址
                              </button>
                              <a
                                href={`mailto:${profile.email}`}
                                onClick={() => setEmailMenuOpen(false)}
                                className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs text-ink transition hover:bg-surface-elevated"
                              >
                                <Mail className="h-3.5 w-3.5 text-accent-warm" />
                                调用邮件客户端发送
                              </a>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    )
                  }

                  return (
                    <a
                      key={`${link.label}-${idx}`}
                      href={link.href}
                      target="_blank"
                      rel="noreferrer"
                      className="editorial-link group text-ink"
                    >
                      <span>{link.label}</span>
                      <ArrowUpRight className="h-3.5 w-3.5 text-ink-muted transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-ink" />
                    </a>
                  )
                })}
              </motion.div>
            </div>

            <motion.div
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
              className="shrink-0"
            >
              <EditorialAvatar
                imageUrl={profile.avatarUrl || undefined}
                name={profile.chineseName}
              />
            </motion.div>
          </div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.45, duration: 0.5 }}
            className="mt-16 flex flex-wrap items-center justify-between gap-4 border-t border-line/60 pt-6 text-xs text-ink-muted"
          >
            <div className="flex flex-wrap items-center gap-4">
              <a
                href="#projects"
                className="inline-flex items-center gap-1.5 transition hover:text-ink"
              >
                <ArrowDown className="h-3.5 w-3.5 text-accent" />
                <span>浏览作品、论文与笔记</span>
              </a>
              <span className="opacity-30">/</span>
              <a
                href="#life"
                className="inline-flex items-center gap-1.5 transition hover:text-ink"
              >
                <MapPin className="h-3.5 w-3.5 text-accent-warm" />
                <span>足迹地图与生活</span>
              </a>
            </div>

            <button
              type="button"
              onClick={() => setAmbientCanvas((v) => !v)}
              className="inline-flex items-center gap-2 rounded-full border border-line bg-surface/75 px-3 py-1 font-mono text-[11px] text-ink-muted transition hover:border-accent/60 hover:text-ink"
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  ambientCanvas ? 'bg-accent animate-pulse' : 'bg-ink-muted/40'
                }`}
              />
              {ambientCanvas ? '已开启粒子背景（点击空白处脉冲）' : '开启粒子动态背景'}
            </button>
          </motion.div>
        </div>
      </section>

      <main className="mx-auto max-w-5xl space-y-28 px-6 pb-24">
        {/* ABOUT / BENTO + TIMELINE */}
        <section id="about" className="scroll-mt-28">
          <SectionHeader
            index="01"
            title="关于与经历"
            subtitle="既是写代码与论文的研究者，也是迷恋交互细节的数字工匠。"
          />

          <div className="grid gap-5 md:grid-cols-12">
            <SpotlightCard className="p-7 md:col-span-7">
              <div className="mb-4 flex items-center gap-2 font-mono text-xs text-accent">
                <Sparkles className="h-3.5 w-3.5" />
                <span>ABOUT ME</span>
              </div>
              <p className="text-[15px] leading-8 text-ink/90">{profile.bio}</p>
              <div className="mt-6 flex flex-wrap items-center gap-4 text-xs text-ink-muted">
                <span className="flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-accent" />
                  {profile.location}
                </span>
                <span className="flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5 text-accent-warm" />
                  UTC+8 · {localTime}
                </span>
              </div>
            </SpotlightCard>

            <SpotlightCard className="grid grid-cols-2 gap-4 p-6 md:col-span-5">
              {profile.stats.map((s, idx) => (
                <div
                  key={`${s.label}-${idx}`}
                  className="flex flex-col justify-between rounded-xl border border-line/70 bg-surface-elevated/70 p-4"
                >
                  <span className="font-mono text-[11px] text-ink-muted">{s.label}</span>
                  <span className="mt-2 font-serif text-3xl font-semibold text-ink">
                    {s.value}
                  </span>
                </div>
              ))}
            </SpotlightCard>

            {profile.stack.length > 0 && (
              <div className="overflow-hidden rounded-2xl border border-line/80 bg-surface/80 px-5 py-4 md:col-span-12">
                {profile.stack.length > 6 ? (
                  <div className="animate-marquee gap-3">
                    {[...profile.stack, ...profile.stack].map((item, i) => (
                      <span
                        key={`${item}-${i}`}
                        className="mx-1.5 whitespace-nowrap rounded-full border border-line bg-surface-elevated px-4 py-1.5 font-mono text-xs text-ink-muted transition hover:border-accent/60 hover:text-accent"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                ) : (
                  <div className="flex flex-wrap items-center justify-center gap-2.5">
                    {profile.stack.map((item, i) => (
                      <span
                        key={`${item}-${i}`}
                        className="whitespace-nowrap rounded-full border border-line bg-surface-elevated px-4 py-1.5 font-mono text-xs text-ink-muted transition hover:border-accent/60 hover:text-accent"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            )}

            {timeline.length > 0 && (
              <SpotlightCard className="p-7 md:col-span-12">
                <div className="mb-6 font-mono text-xs uppercase tracking-widest text-ink-muted">
                  Timeline · 教育与实践轨迹
                </div>
                <div className="grid gap-6 md:grid-cols-3">
                  {timeline.map((item) => (
                    <div
                      key={item.id}
                      className="relative flex flex-col justify-between rounded-2xl border border-line/70 bg-surface-elevated/50 p-5"
                    >
                      <div>
                        <div className="mb-2 flex items-center justify-between font-mono text-[11px]">
                          <span className="text-accent">{item.period}</span>
                          <span className="text-ink-muted">{item.location}</span>
                        </div>
                        <h3 className="font-serif text-base font-semibold text-ink">
                          {item.role}
                        </h3>
                        <div className="mt-0.5 text-xs text-ink-muted">{item.org}</div>
                        <p className="mt-3 text-xs leading-6 text-ink/85">{item.summary}</p>
                      </div>
                      <div className="mt-4 flex flex-wrap gap-1.5">
                        {item.tags.map((t) => (
                          <span
                            key={t}
                            className="rounded-full border border-line px-2.5 py-0.5 font-mono text-[10px] text-ink-muted"
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </SpotlightCard>
            )}
          </div>
        </section>

        {/* PROJECTS */}
        <section id="projects" className="scroll-mt-28">
          <SectionHeader
            index="02"
            title="精选作品集"
            subtitle="点击任意卡片查看架构细节、技术栈与在线链接。"
          />

          <div className="mb-7 flex flex-wrap gap-2">
            {projectCategories.map((cat) => {
              const active = projectFilter === cat
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setProjectFilter(cat)}
                  className={`relative rounded-full px-4 py-1.5 text-xs font-medium transition-colors ${
                    active
                      ? 'text-paper dark:text-obsidian'
                      : 'border border-line text-ink-muted hover:text-ink'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="project-filter-pill"
                      transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                      className="absolute inset-0 -z-10 rounded-full bg-accent"
                    />
                  )}
                  {cat}
                </button>
              )
            })}
          </div>

          <motion.div layout className="grid gap-5 md:grid-cols-2">
            <AnimatePresence mode="popLayout">
              {filteredProjects.map((project) => (
                <motion.div
                  layout
                  key={project.id}
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.25 }}
                >
                  <SpotlightCard
                    tilt
                    dataCursor="VIEW"
                    onClick={() => setSelectedProject(project)}
                    className="h-full p-7"
                  >
                    <div
                      className={`pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b ${project.accent} opacity-55`}
                    />
                    <div className="relative flex h-full flex-col justify-between">
                      <div>
                        <div className="mb-4 flex items-center justify-between font-mono text-[11px]">
                          <span className="rounded-full border border-line bg-surface/80 px-2.5 py-0.5 text-accent">
                            {project.category}
                          </span>
                          <span className="text-ink-muted">{project.year}</span>
                        </div>
                        <h3 className="font-serif text-2xl font-semibold text-ink">
                          {project.title}
                        </h3>
                        <p className="mt-1 text-xs font-medium text-accent-warm">
                          {project.metrics}
                        </p>
                        <p className="mt-3 text-sm leading-relaxed text-ink-muted">
                          {project.description}
                        </p>
                      </div>

                      <div className="mt-6 flex items-end justify-between gap-3 border-t border-line/70 pt-4">
                        <div className="flex flex-wrap gap-1.5">
                          {project.tech.slice(0, 3).map((t) => (
                            <span
                              key={t}
                              className="rounded-full border border-line/80 bg-surface-elevated/80 px-2.5 py-0.5 font-mono text-[10px] text-ink-muted"
                            >
                              {t}
                            </span>
                          ))}
                        </div>
                        <span className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-ink">
                          详情
                          <ArrowUpRight className="h-3.5 w-3.5 text-accent" />
                        </span>
                      </div>
                    </div>
                  </SpotlightCard>
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        </section>

        {/* PUBLICATIONS */}
        <section id="publications" className="scroll-mt-28">
          <SectionHeader
            index="03"
            title="论文与研究"
            subtitle="简洁的学术成果视图，支持按类型筛选与一键复制 BibTeX。"
          />

          <div className="mb-6 flex flex-wrap gap-2">
            {PUB_TYPES.map((type) => {
              const active = pubFilter === type
              return (
                <button
                  key={type}
                  type="button"
                  onClick={() => setPubFilter(type)}
                  className={`rounded-full px-3.5 py-1.5 font-mono text-xs transition ${
                    active
                      ? 'bg-accent font-semibold text-paper dark:text-obsidian'
                      : 'border border-line text-ink-muted hover:text-ink'
                  }`}
                >
                  {type}
                </button>
              )
            })}
          </div>

          <div className="space-y-4">
            {filteredPubs.map((pub) => (
              <SpotlightCard key={pub.id} className="p-6">
                <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
                      <span className="rounded-full border border-accent/40 bg-accent/10 px-2.5 py-0.5 text-accent">
                        {pub.venue}
                      </span>
                      <span className="rounded-full border border-line px-2.5 py-0.5 text-ink-muted">
                        {pub.type} · {pub.year}
                      </span>
                      <span className="text-accent-warm">{pub.tag}</span>
                    </div>

                    <h3 className="font-serif text-lg font-semibold leading-snug text-ink">
                      {pub.title}
                    </h3>

                    <p className="text-xs text-ink-muted">
                      {pub.authors.map((a, i) => (
                        <span key={`${a}-${i}`}>
                          <span
                            className={
                              a === pub.highlightAuthor
                                ? 'font-semibold text-ink underline decoration-accent/60 underline-offset-4'
                                : ''
                            }
                          >
                            {a}
                          </span>
                          {i < pub.authors.length - 1 ? ', ' : ''}
                        </span>
                      ))}
                    </p>

                    <p className="pt-1 text-sm leading-relaxed text-ink/85">{pub.summary}</p>
                  </div>

                  <div className="flex shrink-0 flex-wrap gap-2 md:flex-col md:items-end">
                    <button
                      type="button"
                      onClick={() => setSelectedPub(pub)}
                      className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface-elevated px-3.5 py-1.5 font-mono text-[11px] text-ink transition hover:border-accent/60"
                    >
                      <Quote className="h-3 w-3 text-accent" />
                      BibTeX
                    </button>
                    {pub.links.pdf && (
                      <a
                        href={resolveAssetUrl(pub.links.pdf)}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-full border border-line px-3.5 py-1.5 font-mono text-[11px] text-ink-muted transition hover:border-accent/60 hover:text-ink"
                      >
                        <FileText className="h-3 w-3 text-accent-warm" />
                        PDF
                      </a>
                    )}
                    {pub.links.arxiv && (
                      <a
                        href={pub.links.arxiv}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-full border border-line px-3.5 py-1.5 font-mono text-[11px] text-ink-muted transition hover:border-accent/60 hover:text-ink"
                      >
                        <FileText className="h-3 w-3" />
                        arXiv
                      </a>
                    )}
                    {pub.links.code && (
                      <a
                        href={pub.links.code}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-full border border-line px-3.5 py-1.5 font-mono text-[11px] text-ink-muted transition hover:border-accent/60 hover:text-ink"
                      >
                        <ArrowUpRight className="h-3 w-3" />
                        Code
                      </a>
                    )}
                  </div>
                </div>
              </SpotlightCard>
            ))}
          </div>
        </section>

        {/* WRITING / DIGITAL GARDEN */}
        <section id="writing" className="scroll-mt-28">
          <SectionHeader
            index="04"
            title="博客与数字花园"
            subtitle="记录思考、动效笔记与科研工具流，点击打开侧边沉浸式阅读器。"
          />

          <div className="mb-6 flex items-center gap-2 rounded-full border border-line bg-surface/80 px-4 py-2.5 sm:max-w-sm">
            <Search className="h-4 w-4 text-ink-muted" />
            <input
              value={postQuery}
              onChange={(e) => setPostQuery(e.target.value)}
              placeholder="搜索文章标题或标签..."
              className="w-full bg-transparent text-xs text-ink placeholder:text-ink-muted focus:outline-none"
            />
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            {filteredPosts.map((post) => (
              <SpotlightCard
                key={post.id}
                dataCursor="READ"
                onClick={() => setSelectedPost(post)}
                className="flex h-full flex-col justify-between p-6"
              >
                <div>
                  <div className="mb-3 flex items-center justify-between font-mono text-[11px] text-ink-muted">
                    <span className="text-accent">{post.category}</span>
                    <span>{post.readTime}</span>
                  </div>
                  <h3 className="font-serif text-lg font-semibold leading-snug text-ink">
                    {post.title}
                  </h3>
                  <p className="mt-3 text-xs leading-6 text-ink-muted">{post.excerpt}</p>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-line/70 pt-3 font-mono text-[11px] text-ink-muted">
                  <span>{post.date}</span>
                  <span className="inline-flex items-center gap-1 text-accent">
                    <BookOpen className="h-3 w-3" />
                    阅读
                  </span>
                </div>
              </SpotlightCard>
            ))}
          </div>
        </section>

        {/* PERSONAL LIFE — TRAVEL MAP + MOMENTS */}
        <section id="life" className="scroll-mt-28">
          <SectionHeader
            index="05"
            title="个人生活"
            subtitle="在代码与论文之外，记录走过的山海城市、光影定格与单曲循环。"
          />
          <Suspense
            fallback={
              <div className="rounded-3xl border border-line/80 bg-surface/80 py-20 text-center font-mono text-xs text-ink-muted">
                正在加载足迹地图...
              </div>
            }
          >
            <PersonalLifeSection
              travels={travels}
              moments={moments}
              theme={theme}
            />
          </Suspense>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="border-t border-line/80 bg-surface/50 px-6 py-12 backdrop-blur">
        <div className="mx-auto flex max-w-5xl flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
          <div>
            <div className="font-mono text-xs font-semibold tracking-widest text-ink">
              {profile.brand} · {profile.handle}
            </div>
            <p className="mt-1.5 text-xs text-ink-muted">
              © {new Date().getFullYear()} {profile.chineseName} ({profile.englishName})
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            {profile.socials.map((s) => (
              <a
                key={s.label}
                href={s.href}
                target="_blank"
                rel="noreferrer"
                className="font-mono text-xs text-ink-muted transition hover:text-accent"
              >
                {s.label}
              </a>
            ))}
            <button
              type="button"
              onClick={openAdmin}
              className="inline-flex items-center gap-1 font-mono text-xs text-ink-muted transition hover:text-accent"
            >
              <Settings2 className="h-3 w-3" />
              后台管理
            </button>
            <a
              href="#top"
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-line text-ink-muted transition hover:border-accent/60 hover:text-ink"
              aria-label="回到顶部"
            >
              <ArrowUp className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      </footer>
    </div>
  )
}
