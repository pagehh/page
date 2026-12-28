import { useEffect, useRef } from 'react'

interface HeroCanvasProps {
  theme: 'dark' | 'light'
}

interface Particle {
  x: number
  y: number
  vx: number
  vy: number
  baseSize: number
  hue: 'accent' | 'warm'
}

interface Ripple {
  x: number
  y: number
  r: number
  alpha: number
}

export function HeroCanvas({ theme }: HeroCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let width = (canvas.width = canvas.offsetWidth)
    let height = (canvas.height = canvas.offsetHeight)
    const dpr = Math.min(window.devicePixelRatio || 1, 2)

    const resize = () => {
      if (!canvas) return
      width = canvas.offsetWidth
      height = canvas.offsetHeight
      canvas.width = Math.floor(width * dpr)
      canvas.height = Math.floor(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()

    const count = Math.min(Math.max(Math.floor((width * height) / 14000), 48), 95)
    const particles: Particle[] = Array.from({ length: count }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.48,
      vy: (Math.random() - 0.5) * 0.48,
      baseSize: 1.4 + Math.random() * 1.8,
      hue: i % 5 === 0 ? 'warm' : 'accent',
    }))

    const ripples: Ripple[] = []
    const pointer = { x: -9999, y: -9999, active: false }

    const onMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect()
      pointer.x = e.clientX - rect.left
      pointer.y = e.clientY - rect.top
      pointer.active =
        pointer.x >= 0 && pointer.x <= width && pointer.y >= 0 && pointer.y <= height
    }

    const onLeave = () => {
      pointer.active = false
    }

    const onClick = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect()
      const cx = e.clientX - rect.left
      const cy = e.clientY - rect.top
      if (cx < 0 || cx > width || cy < 0 || cy > height) return
      ripples.push({ x: cx, y: cy, r: 8, alpha: 0.7 })

      // Radial impulse on nearby particles
      for (const p of particles) {
        const dx = p.x - cx
        const dy = p.y - cy
        const dist = Math.hypot(dx, dy)
        if (dist > 0 && dist < 240) {
          const force = (1 - dist / 240) * 5.2
          p.vx += (dx / dist) * force
          p.vy += (dy / dist) * force
        }
      }
    }

    window.addEventListener('resize', resize)
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerleave', onLeave)
    window.addEventListener('click', onClick)

    const primaryRgb = theme === 'dark' ? '45, 212, 191' : '15, 118, 110'
    const warmRgb = theme === 'dark' ? '245, 158, 11' : '180, 83, 9'
    const maxDist = 135

    let rafId = 0
    const render = () => {
      ctx.clearRect(0, 0, width, height)

      // Update ripples
      for (let i = ripples.length - 1; i >= 0; i--) {
        const rp = ripples[i]
        rp.r += 5.5
        rp.alpha *= 0.94
        ctx.beginPath()
        ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2)
        ctx.strokeStyle = `rgba(${primaryRgb}, ${rp.alpha * 0.45})`
        ctx.lineWidth = 1.5
        ctx.stroke()
        if (rp.alpha < 0.02) ripples.splice(i, 1)
      }

      // Update particles
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i]

        if (pointer.active) {
          const dx = pointer.x - p.x
          const dy = pointer.y - p.y
          const dist = Math.hypot(dx, dy)
          if (dist < 170 && dist > 1) {
            const pull = (1 - dist / 170) * 0.032
            p.vx += (dx / dist) * pull
            p.vy += (dy / dist) * pull
          }
        }

        p.x += p.vx
        p.y += p.vy
        p.vx *= 0.992
        p.vy *= 0.992

        // Gentle drift floor
        if (Math.abs(p.vx) < 0.08) p.vx += (Math.random() - 0.5) * 0.04
        if (Math.abs(p.vy) < 0.08) p.vy += (Math.random() - 0.5) * 0.04

        if (p.x < 0) {
          p.x = 0
          p.vx *= -1
        } else if (p.x > width) {
          p.x = width
          p.vx *= -1
        }
        if (p.y < 0) {
          p.y = 0
          p.vy *= -1
        } else if (p.y > height) {
          p.y = height
          p.vy *= -1
        }

        // Connect neighboring particles
        for (let j = i + 1; j < particles.length; j++) {
          const q = particles[j]
          const dist = Math.hypot(p.x - q.x, p.y - q.y)
          if (dist < maxDist) {
            const alpha = (1 - dist / maxDist) * (theme === 'dark' ? 0.24 : 0.16)
            ctx.beginPath()
            ctx.moveTo(p.x, p.y)
            ctx.lineTo(q.x, q.y)
            ctx.strokeStyle = `rgba(${primaryRgb}, ${alpha})`
            ctx.lineWidth = 0.85
            ctx.stroke()
          }
        }

        // Connect to pointer
        if (pointer.active) {
          const dist = Math.hypot(p.x - pointer.x, p.y - pointer.y)
          if (dist < 165) {
            const alpha = (1 - dist / 165) * (theme === 'dark' ? 0.45 : 0.28)
            ctx.beginPath()
            ctx.moveTo(p.x, p.y)
            ctx.lineTo(pointer.x, pointer.y)
            ctx.strokeStyle = `rgba(${p.hue === 'warm' ? warmRgb : primaryRgb}, ${alpha})`
            ctx.lineWidth = 1
            ctx.stroke()
          }
        }

        ctx.beginPath()
        ctx.arc(p.x, p.y, p.baseSize, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(${p.hue === 'warm' ? warmRgb : primaryRgb}, ${theme === 'dark' ? 0.78 : 0.62})`
        ctx.fill()
      }

      rafId = requestAnimationFrame(render)
    }

    rafId = requestAnimationFrame(render)
    return () => {
      cancelAnimationFrame(rafId)
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerleave', onLeave)
      window.removeEventListener('click', onClick)
    }
  }, [theme])

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 h-full w-full pointer-events-none"
      aria-hidden
    />
  )
}
