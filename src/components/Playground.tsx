import { useEffect, useRef, useState } from 'react'
import { motion, useMotionValue, useSpring } from 'framer-motion'
import { Check, Copy, RotateCcw, Sparkles, Waves, Wind } from 'lucide-react'

interface PlaygroundProps {
  theme: 'dark' | 'light'
}

type LabTab = 'field' | 'spring' | 'matrix'

const LAB_TABS: { id: LabTab; label: string; icon: typeof Wind; desc: string }[] = [
  { id: 'field', label: '粒子力场', icon: Wind, desc: '移动鼠标牵引或排斥粒子，点击画布释放脉冲' },
  { id: 'spring', label: '弹簧物理', icon: Sparkles, desc: '拖拽球体体验不同 stiffness / damping 手感' },
  { id: 'matrix', label: '交互波纹矩阵', icon: Waves, desc: '在点阵上滑动指针观察波浪起伏与距离场' },
]

function ForceFieldLab({ theme }: { theme: 'dark' | 'light' }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const [mode, setMode] = useState<'attract' | 'repel'>('attract')
  const [strength, setStrength] = useState(1.2)
  const modeRef = useRef(mode)
  const strengthRef = useRef(strength)
  const burstRef = useRef<() => void>(() => {})

  modeRef.current = mode
  strengthRef.current = strength

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    let w = canvas.offsetWidth
    let h = canvas.offsetHeight
    const resize = () => {
      w = canvas.offsetWidth
      h = canvas.offsetHeight
      canvas.width = Math.floor(w * dpr)
      canvas.height = Math.floor(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()

    const count = 180
    const particles = Array.from({ length: count }, (_, i) => ({
      x: Math.random() * w,
      y: Math.random() * h,
      vx: (Math.random() - 0.5) * 1.2,
      vy: (Math.random() - 0.5) * 1.2,
      size: 1.5 + Math.random() * 2.1,
      warm: i % 6 === 0,
    }))

    const pointer = { x: w / 2, y: h / 2, active: false }

    const triggerBurst = (cx = w / 2, cy = h / 2) => {
      for (const p of particles) {
        const dx = p.x - cx
        const dy = p.y - cy
        const dist = Math.hypot(dx, dy) || 1
        const f = Math.min(9, 420 / (dist + 25))
        p.vx += (dx / dist) * f
        p.vy += (dy / dist) * f
      }
    }
    burstRef.current = () => triggerBurst()

    const onMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect()
      pointer.x = e.clientX - rect.left
      pointer.y = e.clientY - rect.top
      pointer.active = true
    }
    const onLeave = () => {
      pointer.active = false
    }
    const onDown = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect()
      triggerBurst(e.clientX - rect.left, e.clientY - rect.top)
    }

    canvas.addEventListener('pointermove', onMove)
    canvas.addEventListener('pointerleave', onLeave)
    canvas.addEventListener('pointerdown', onDown)
    window.addEventListener('resize', resize)

    const primaryRgb = theme === 'dark' ? '45, 212, 191' : '15, 118, 110'
    const warmRgb = theme === 'dark' ? '245, 158, 11' : '180, 83, 9'
    const bgFade = theme === 'dark' ? 'rgba(10, 10, 14, 0.24)' : 'rgba(248, 245, 238, 0.26)'

    let raf = 0
    const tick = () => {
      ctx.fillStyle = bgFade
      ctx.fillRect(0, 0, w, h)

      for (const p of particles) {
        if (pointer.active) {
          const dx = pointer.x - p.x
          const dy = pointer.y - p.y
          const dist = Math.hypot(dx, dy) || 1
          if (dist < 220) {
            const sign = modeRef.current === 'attract' ? 1 : -1
            const force = (1 - dist / 220) * 0.45 * strengthRef.current * sign
            p.vx += (dx / dist) * force
            p.vy += (dy / dist) * force
          }
        }

        // Gentle orbital swirl
        const cdx = p.x - w / 2
        const cdy = p.y - h / 2
        p.vx += (-cdy * 0.00012)
        p.vy += (cdx * 0.00012)

        p.vx *= 0.965
        p.vy *= 0.965
        p.x += p.vx
        p.y += p.vy

        if (p.x < 0 || p.x > w) p.vx *= -0.9
        if (p.y < 0 || p.y > h) p.vy *= -0.9
        p.x = Math.max(0, Math.min(w, p.x))
        p.y = Math.max(0, Math.min(h, p.y))

        ctx.beginPath()
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(${p.warm ? warmRgb : primaryRgb}, 0.85)`
        ctx.fill()
      }

      if (pointer.active) {
        ctx.beginPath()
        ctx.arc(pointer.x, pointer.y, 18, 0, Math.PI * 2)
        ctx.strokeStyle = `rgba(${primaryRgb}, 0.45)`
        ctx.lineWidth = 1
        ctx.stroke()
      }

      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)

    return () => {
      cancelAnimationFrame(raf)
      canvas.removeEventListener('pointermove', onMove)
      canvas.removeEventListener('pointerleave', onLeave)
      canvas.removeEventListener('pointerdown', onDown)
      window.removeEventListener('resize', resize)
    }
  }, [theme])

  return (
    <div className="space-y-4">
      <div className="relative h-[340px] w-full overflow-hidden rounded-2xl border border-line bg-surface-elevated">
        <canvas ref={canvasRef} className="h-full w-full touch-none" />
        <div className="pointer-events-none absolute top-3 left-3 rounded-full border border-line/70 bg-surface/80 px-3 py-1 font-mono text-[10px] text-ink-muted backdrop-blur">
          点击画布触发脉冲 · {mode === 'attract' ? '引力模式' : '斥力模式'}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setMode('attract')}
            className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
              mode === 'attract'
                ? 'bg-accent text-obsidian'
                : 'border border-line text-ink-muted hover:text-ink'
            }`}
          >
            引力吸引
          </button>
          <button
            type="button"
            onClick={() => setMode('repel')}
            className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
              mode === 'repel'
                ? 'bg-accent-warm text-obsidian'
                : 'border border-line text-ink-muted hover:text-ink'
            }`}
          >
            斥力推开
          </button>
          <button
            type="button"
            onClick={() => burstRef.current()}
            className="flex items-center gap-1.5 rounded-full border border-line px-3.5 py-1.5 text-xs text-ink-muted transition hover:border-accent/60 hover:text-ink"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            炸裂脉冲
          </button>
        </div>

        <label className="flex items-center gap-3 text-xs text-ink-muted">
          <span className="font-mono">力度 {strength.toFixed(1)}x</span>
          <input
            type="range"
            min="0.4"
            max="2.8"
            step="0.1"
            value={strength}
            onChange={(e) => setStrength(Number(e.target.value))}
            className="w-32 accent-[rgb(var(--accent))]"
          />
        </label>
      </div>
    </div>
  )
}

function SpringLab() {
  const [stiffness, setStiffness] = useState(260)
  const [damping, setDamping] = useState(18)
  const [copied, setCopied] = useState(false)

  const dragX = useMotionValue(0)
  const dragY = useMotionValue(0)
  const springX = useSpring(dragX, { stiffness, damping })
  const springY = useSpring(dragY, { stiffness, damping })

  const snippet = `transition={{ type: 'spring', stiffness: ${stiffness}, damping: ${damping} }}`

  const handleCopy = () => {
    navigator.clipboard?.writeText(snippet)
    setCopied(true)
    setTimeout(() => setCopied(false), 1600)
  }

  return (
    <div className="grid gap-5 md:grid-cols-[1.3fr_1fr]">
      <div className="relative flex h-[340px] items-center justify-center overflow-hidden rounded-2xl border border-line bg-surface-elevated bg-dot-grid">
        <div className="pointer-events-none absolute h-20 w-20 rounded-full border border-dashed border-line" />
        <motion.div
          drag
          dragConstraints={{ left: -140, right: 140, top: -110, bottom: 110 }}
          dragElastic={0.45}
          onDragEnd={() => {
            dragX.set(0)
            dragY.set(0)
          }}
          style={{ x: springX, y: springY }}
          whileTap={{ scale: 0.94 }}
          data-cursor="DRAG"
          className="relative z-10 flex h-20 w-20 items-center justify-center rounded-full border-2 border-accent/80 bg-accent/20 font-mono text-[11px] font-medium text-ink shadow-[0_0_32px_rgba(45,212,191,0.28)] backdrop-blur-sm select-none"
        >
          拖我
        </motion.div>
        <div className="pointer-events-none absolute bottom-3 font-mono text-[10px] text-ink-muted">
          拖拽到任意位置后松手，观察弹性回弹
        </div>
      </div>

      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-line bg-surface/80 p-5">
        <div className="space-y-5">
          <div>
            <div className="mb-2 flex justify-between font-mono text-xs">
              <span className="text-ink-muted">Stiffness (刚度)</span>
              <span className="text-accent">{stiffness}</span>
            </div>
            <input
              type="range"
              min="80"
              max="600"
              step="10"
              value={stiffness}
              onChange={(e) => setStiffness(Number(e.target.value))}
              className="w-full accent-[rgb(var(--accent))]"
            />
          </div>

          <div>
            <div className="mb-2 flex justify-between font-mono text-xs">
              <span className="text-ink-muted">Damping (阻尼)</span>
              <span className="text-accent-warm">{damping}</span>
            </div>
            <input
              type="range"
              min="6"
              max="45"
              step="1"
              value={damping}
              onChange={(e) => setDamping(Number(e.target.value))}
              className="w-full accent-[rgb(var(--accent-warm))]"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {[
              { name: '干脆导航', s: 420, d: 34 },
              { name: 'Q 弹按钮', s: 320, d: 14 },
              { name: '失重漂浮', s: 110, d: 9 },
            ].map((preset) => (
              <button
                key={preset.name}
                type="button"
                onClick={() => {
                  setStiffness(preset.s)
                  setDamping(preset.d)
                }}
                className="rounded-full border border-line px-3 py-1 text-[11px] text-ink-muted transition hover:border-accent/60 hover:text-ink"
              >
                {preset.name}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-line bg-surface-elevated p-3">
          <div className="mb-1.5 flex items-center justify-between text-[10px] font-mono text-ink-muted">
            <span>Framer Motion 配置</span>
            <button
              type="button"
              onClick={handleCopy}
              className="flex items-center gap-1 text-accent hover:underline"
            >
              {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
              {copied ? '已复制' : '复制'}
            </button>
          </div>
          <code className="block break-all font-mono text-[11px] text-ink">
            {snippet}
          </code>
        </div>
      </div>
    </div>
  )
}

function WaveMatrixLab({ theme }: { theme: 'dark' | 'light' }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const [speed, setSpeed] = useState(1.2)
  const speedRef = useRef(speed)
  speedRef.current = speed

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    let w = canvas.offsetWidth
    let h = canvas.offsetHeight
    const resize = () => {
      w = canvas.offsetWidth
      h = canvas.offsetHeight
      canvas.width = Math.floor(w * dpr)
      canvas.height = Math.floor(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()

    const pointer = { x: w * 0.5, y: h * 0.5 }
    const onMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect()
      pointer.x = e.clientX - rect.left
      pointer.y = e.clientY - rect.top
    }
    canvas.addEventListener('pointermove', onMove)
    window.addEventListener('resize', resize)

    const primaryRgb = theme === 'dark' ? '45, 212, 191' : '15, 118, 110'
    const warmRgb = theme === 'dark' ? '245, 158, 11' : '180, 83, 9'

    let t = 0
    let raf = 0
    const gap = 28

    const render = () => {
      t += 0.035 * speedRef.current
      ctx.clearRect(0, 0, w, h)

      const cols = Math.floor(w / gap)
      const rows = Math.floor(h / gap)
      const offsetX = (w - (cols - 1) * gap) / 2
      const offsetY = (h - (rows - 1) * gap) / 2

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const x = offsetX + c * gap
          const y = offsetY + r * gap
          const dist = Math.hypot(x - pointer.x, y - pointer.y)
          const wave = Math.sin(dist * 0.038 - t * 2.2)
          const focus = Math.max(0, 1 - dist / 260)
          const radius = 2 + (wave * 0.5 + 0.5) * 4.5 + focus * 3.2
          const alpha = 0.22 + (wave * 0.5 + 0.5) * 0.55 + focus * 0.25

          ctx.beginPath()
          ctx.arc(x, y, radius, 0, Math.PI * 2)
          ctx.fillStyle = `rgba(${focus > 0.55 ? warmRgb : primaryRgb}, ${Math.min(1, alpha)})`
          ctx.fill()
        }
      }
      raf = requestAnimationFrame(render)
    }
    raf = requestAnimationFrame(render)

    return () => {
      cancelAnimationFrame(raf)
      canvas.removeEventListener('pointermove', onMove)
      window.removeEventListener('resize', resize)
    }
  }, [theme])

  return (
    <div className="space-y-4">
      <div className="relative h-[340px] w-full overflow-hidden rounded-2xl border border-line bg-surface-elevated">
        <canvas ref={canvasRef} className="h-full w-full touch-none" />
        <div className="pointer-events-none absolute top-3 left-3 rounded-full border border-line/70 bg-surface/80 px-3 py-1 font-mono text-[10px] text-ink-muted backdrop-blur">
          滑动指针成为波源中心
        </div>
      </div>
      <div className="flex items-center justify-end gap-3 text-xs text-ink-muted">
        <span className="font-mono">波速 {speed.toFixed(1)}x</span>
        <input
          type="range"
          min="0.4"
          max="3"
          step="0.1"
          value={speed}
          onChange={(e) => setSpeed(Number(e.target.value))}
          className="w-36 accent-[rgb(var(--accent))]"
        />
      </div>
    </div>
  )
}

export function Playground({ theme }: PlaygroundProps) {
  const [active, setActive] = useState<LabTab>('field')
  const current = LAB_TABS.find((t) => t.id === active)!

  return (
    <div className="rounded-3xl border border-line bg-surface/75 p-5 shadow-sm backdrop-blur sm:p-7">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          {LAB_TABS.map((tab) => {
            const Icon = tab.icon
            const isActive = tab.id === active
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActive(tab.id)}
                className={`relative flex items-center gap-2 rounded-full px-4 py-2 text-xs font-medium transition-colors ${
                  isActive ? 'text-ink' : 'text-ink-muted hover:text-ink'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="lab-tab-pill"
                    transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                    className="absolute inset-0 -z-10 rounded-full border border-accent/50 bg-accent/15"
                  />
                )}
                <Icon className="h-3.5 w-3.5" />
                {tab.label}
              </button>
            )
          })}
        </div>
        <p className="text-xs text-ink-muted">{current.desc}</p>
      </div>

      {active === 'field' && <ForceFieldLab theme={theme} />}
      {active === 'spring' && <SpringLab />}
      {active === 'matrix' && <WaveMatrixLab theme={theme} />}
    </div>
  )
}
