import { motion, useScroll, useSpring } from 'framer-motion'
import { Command, Moon, Settings2, Sun } from 'lucide-react'

interface NavbarProps {
  brand: string
  activeSection: string
  theme: 'dark' | 'light'
  showAdminButton?: boolean
  onToggleTheme: () => void
  onOpenPalette: () => void
  onOpenAdmin: () => void
}

const NAV_ITEMS = [
  { id: 'about', label: '关于' },
  { id: 'projects', label: '作品' },
  { id: 'publications', label: '论文' },
  { id: 'writing', label: '笔记' },
]

export function Navbar({
  brand,
  activeSection,
  theme,
  showAdminButton = false,
  onToggleTheme,
  onOpenPalette,
  onOpenAdmin,
}: NavbarProps) {
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 260,
    damping: 32,
    restDelta: 0.001,
  })

  return (
    <header className="fixed top-0 left-0 right-0 z-50 px-4 pt-4 pointer-events-none">
      <motion.div
        style={{ scaleX }}
        className="fixed top-0 left-0 right-0 h-[2px] origin-left bg-gradient-to-r from-accent via-accent to-accent-warm z-50"
      />

      <div className="mx-auto flex max-w-5xl items-center justify-between gap-3">
        <a
          href="#top"
          className="pointer-events-auto glass-panel flex items-center gap-2 rounded-full border border-line/80 px-4 py-2 font-mono text-xs font-medium tracking-widest text-ink shadow-sm transition hover:border-accent/60"
        >
          <span className="h-2 w-2 rounded-full bg-accent animate-pulse" />
          {brand}
        </a>

        <nav
          aria-label="主导航"
          className="pointer-events-auto glass-panel hidden md:flex items-center gap-1 rounded-full border border-line/80 p-1.5 shadow-sm"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                className={`relative rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                  isActive ? 'text-ink' : 'text-ink-muted hover:text-ink'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="nav-active-pill"
                    transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                    className="absolute inset-0 -z-10 rounded-full bg-surface-elevated border border-line/80"
                  />
                )}
                {item.label}
              </a>
            )
          })}
        </nav>

        <div className="pointer-events-auto flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenPalette}
            className="glass-panel flex items-center gap-2 rounded-full border border-line/80 px-3 py-2 text-xs text-ink-muted shadow-sm transition hover:border-accent/60 hover:text-ink"
            aria-label="打开命令面板"
          >
            <Command className="h-3.5 w-3.5" />
            <span className="hidden sm:inline font-mono text-[11px]">Ctrl K</span>
          </button>

          {showAdminButton && (
            <button
              type="button"
              onClick={onOpenAdmin}
              className="glass-panel flex items-center gap-1.5 rounded-full border border-line/80 px-3 py-2 text-xs text-ink-muted shadow-sm transition hover:border-accent/60 hover:text-ink"
              aria-label="打开管理后台"
              title="内容管理后台"
            >
              <Settings2 className="h-3.5 w-3.5" />
              <span className="hidden sm:inline text-[11px]">管理</span>
            </button>
          )}

          <button
            type="button"
            onClick={onToggleTheme}
            className="glass-panel flex h-8 w-8 items-center justify-center rounded-full border border-line/80 text-ink-muted shadow-sm transition hover:border-accent/60 hover:text-ink"
            aria-label="切换深浅主题"
            title={theme === 'dark' ? '切换到暖白编辑风' : '切换到深色未来感'}
          >
            {theme === 'dark' ? (
              <Sun className="h-3.5 w-3.5" />
            ) : (
              <Moon className="h-3.5 w-3.5" />
            )}
          </button>
        </div>
      </div>
    </header>
  )
}
