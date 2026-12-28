import { useRef, useState, type MouseEvent, type ReactNode } from 'react'

interface SpotlightCardProps {
  children: ReactNode
  className?: string
  tilt?: boolean
  onClick?: () => void
  dataCursor?: string
}

export function SpotlightCard({
  children,
  className = '',
  tilt = false,
  onClick,
  dataCursor,
}: SpotlightCardProps) {
  const ref = useRef<HTMLDivElement | null>(null)
  const [transform, setTransform] = useState('')

  const handleMove = (e: MouseEvent<HTMLDivElement>) => {
    const el = ref.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top
    el.style.setProperty('--mouse-x', `${x}px`)
    el.style.setProperty('--mouse-y', `${y}px`)

    if (tilt) {
      const px = (x / rect.width - 0.5) * 2
      const py = (y / rect.height - 0.5) * 2
      setTransform(`perspective(900px) rotateX(${-py * 3.5}deg) rotateY(${px * 3.5}deg) translateY(-2px)`)
    }
  }

  const handleLeave = () => {
    if (tilt) setTransform('')
  }

  return (
    <div
      ref={ref}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      data-cursor={dataCursor}
      onKeyDown={(e) => {
        if (onClick && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault()
          onClick()
        }
      }}
      style={{
        transform: transform || undefined,
        transition: transform ? 'transform 0.08s ease-out' : 'transform 0.35s ease',
      }}
      className={`spotlight-card rounded-2xl border border-line/80 bg-surface/90 shadow-sm transition-colors hover:border-accent/45 ${className}`}
    >
      <div className="relative z-10 h-full">{children}</div>
    </div>
  )
}
