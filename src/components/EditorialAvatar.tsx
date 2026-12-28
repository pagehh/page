import { useRef, useState, type MouseEvent } from 'react'
import { motion } from 'framer-motion'
import { resolveAssetUrl } from '../hooks/useSiteContent'

interface EditorialAvatarProps {
  imageUrl?: string
  name: string
}

export function EditorialAvatar({ imageUrl, name }: EditorialAvatarProps) {
  const wrapRef = useRef<HTMLDivElement | null>(null)
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 })
  const [hovered, setHovered] = useState(false)
  const [pulseCount, setPulseCount] = useState(0)

  const handleMove = (e: MouseEvent<HTMLDivElement>) => {
    const el = wrapRef.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const px = (e.clientX - rect.left) / rect.width - 0.5
    const py = (e.clientY - rect.top) / rect.height - 0.5
    setTilt({ rx: -py * 14, ry: px * 14 })
  }

  const handleLeave = () => {
    setHovered(false)
    setTilt({ rx: 0, ry: 0 })
  }

  return (
    <div
      ref={wrapRef}
      onMouseEnter={() => setHovered(true)}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      onClick={() => setPulseCount((c) => c + 1)}
      role="button"
      tabIndex={0}
      aria-label={`${name} 的头像，点击触发交互波纹`}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          setPulseCount((c) => c + 1)
        }
      }}
      data-cursor="HI"
      className="relative flex items-center justify-center select-none"
      style={{ perspective: 900 }}
    >
      {/* Subtle orbital ring revealed on hover */}
      <motion.div
        aria-hidden
        animate={{
          rotate: hovered ? 360 : 0,
          scale: hovered ? 1.07 : 1,
          opacity: hovered ? 0.65 : 0.18,
        }}
        transition={{
          rotate: { duration: 18, ease: 'linear', repeat: Infinity },
          scale: { type: 'spring', stiffness: 260, damping: 22 },
          opacity: { duration: 0.35 },
        }}
        className="pointer-events-none absolute -inset-3 rounded-full border border-dashed border-ink/35"
      />

      {/* Click ripple wave */}
      {pulseCount > 0 && (
        <motion.div
          key={pulseCount}
          aria-hidden
          initial={{ scale: 0.96, opacity: 0.55 }}
          animate={{ scale: 1.38, opacity: 0 }}
          transition={{ duration: 0.75, ease: 'easeOut' }}
          className="pointer-events-none absolute inset-0 rounded-full border border-accent"
        />
      )}

      {/* Main circular portrait */}
      <motion.div
        animate={{
          rotateX: tilt.rx,
          rotateY: tilt.ry,
          scale: hovered ? 1.03 : 1,
        }}
        transition={{ type: 'spring', stiffness: 280, damping: 22 }}
        className="relative h-48 w-48 overflow-hidden rounded-full border border-line/90 bg-[#0d0d0f] shadow-[0_18px_45px_-18px_rgba(0,0,0,0.28)] sm:h-56 sm:w-56 md:h-60 md:w-60"
      >
        {imageUrl ? (
          <img
            src={resolveAssetUrl(imageUrl)}
            alt={name}
            className="h-full w-full object-cover"
          />
        ) : (
          /* Stylized minimalist portrait illustration fallback — replace avatarUrl in siteData.ts with your own image */
          <svg
            viewBox="0 0 240 240"
            className="h-full w-full"
            xmlns="http://www.w3.org/2000/svg"
          >
            <defs>
              <radialGradient id="portraitGlow" cx="50%" cy="42%" r="55%">
                <stop offset="0%" stopColor="#2c2420" />
                <stop offset="65%" stopColor="#141316" />
                <stop offset="100%" stopColor="#09090b" />
              </radialGradient>
              <linearGradient id="skinTone" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#e8b896" />
                <stop offset="100%" stopColor="#cf936e" />
              </linearGradient>
              <linearGradient id="collarTone" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#1f2937" />
                <stop offset="100%" stopColor="#0f172a" />
              </linearGradient>
            </defs>

            <rect width="240" height="240" fill="url(#portraitGlow)" />
            {/* Soft warm rim glow */}
            <circle cx="120" cy="112" r="72" fill="#2dd4bf" opacity="0.07" />

            {/* Shoulders & coat */}
            <path
              d="M42 240 C52 194, 84 180, 120 180 C156 180, 188 194, 198 240 Z"
              fill="url(#collarTone)"
            />
            <path d="M98 180 L120 214 L142 180 Z" fill="#18181b" />

            {/* Neck */}
            <path
              d="M101 154 L101 190 Q120 202 139 190 L139 154 Z"
              fill="#be815d"
            />
            <path
              d="M101 158 Q120 174 139 158 L139 170 Q120 182 101 170 Z"
              fill="#9e6546"
              opacity="0.55"
            />

            {/* Ears */}
            <ellipse cx="67" cy="116" rx="10" ry="16" fill="#d9a17d" />
            <ellipse cx="173" cy="116" rx="10" ry="16" fill="#d9a17d" />

            {/* Face contour */}
            <path
              d="M72 95 C72 58, 92 44, 120 44 C148 44, 168 58, 168 95 C168 135, 146 168, 120 170 C94 168, 72 135, 72 95 Z"
              fill="url(#skinTone)"
            />

            {/* Hair */}
            <path
              d="M68 102 C64 56, 86 30, 120 30 C154 30, 176 56, 172 102 C168 78, 158 64, 148 60 C132 54, 108 54, 92 60 C82 64, 72 78, 68 102 Z"
              fill="#2c221e"
            />
            <path
              d="M84 58 C98 46, 142 46, 156 58 C144 52, 96 52, 84 58 Z"
              fill="#473730"
              opacity="0.7"
            />

            {/* Eyebrows */}
            <path d="M84 95 Q97 90 110 95" stroke="#241b17" strokeWidth="3.8" strokeLinecap="round" fill="none" />
            <path d="M130 95 Q143 90 156 95" stroke="#241b17" strokeWidth="3.8" strokeLinecap="round" fill="none" />

            {/* Eyes */}
            <ellipse cx="97" cy="108" rx="8.5" ry="5" fill="#fffaf5" />
            <ellipse cx="143" cy="108" rx="8.5" ry="5" fill="#fffaf5" />
            <circle cx="97" cy="108" r="4.2" fill="#231915" />
            <circle cx="143" cy="108" r="4.2" fill="#231915" />
            <circle cx="98.5" cy="106.5" r="1.3" fill="#ffffff" />
            <circle cx="144.5" cy="106.5" r="1.3" fill="#ffffff" />
            <path d="M87 106 Q97 101 107 106" stroke="#1c1411" strokeWidth="2.2" fill="none" strokeLinecap="round" />
            <path d="M133 106 Q143 101 153 106" stroke="#1c1411" strokeWidth="2.2" fill="none" strokeLinecap="round" />

            {/* Nose */}
            <path d="M120 105 L117 127 Q120 130 124 127" stroke="#a66c4c" strokeWidth="2" fill="none" strokeLinecap="round" />

            {/* Subtle composed mouth */}
            <path d="M107 144 Q120 148 133 144" stroke="#8f533c" strokeWidth="2.4" fill="none" strokeLinecap="round" />
          </svg>
        )}

        {/* Specular highlight */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 rounded-full ring-1 ring-inset ring-white/15"
        />
      </motion.div>
    </div>
  )
}
