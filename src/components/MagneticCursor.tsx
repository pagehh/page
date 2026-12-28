import { useEffect, useState } from 'react'
import { motion, useMotionValue, useSpring } from 'framer-motion'

export function MagneticCursor() {
  const [enabled, setEnabled] = useState(false)
  const [hovering, setHovering] = useState(false)
  const [pressed, setPressed] = useState(false)
  const [label, setLabel] = useState('')

  const rawX = useMotionValue(-100)
  const rawY = useMotionValue(-100)
  const smoothX = useSpring(rawX, { stiffness: 460, damping: 38, mass: 0.4 })
  const smoothY = useSpring(rawY, { stiffness: 460, damping: 38, mass: 0.4 })

  useEffect(() => {
    const finePointer = window.matchMedia('(pointer: fine)').matches
    if (!finePointer) return

    setEnabled(true)
    document.body.classList.add('custom-cursor-active')

    const handleMove = (e: MouseEvent) => {
      rawX.set(e.clientX)
      rawY.set(e.clientY)
      const target = e.target as HTMLElement | null
      const interactive = target?.closest('a, button, [role="button"], input, textarea, [data-cursor]') as HTMLElement | null
      setHovering(Boolean(interactive))
      setLabel(interactive?.getAttribute('data-cursor') || '')
    }

    const handleDown = () => setPressed(true)
    const handleUp = () => setPressed(false)
    const handleLeave = () => {
      rawX.set(-100)
      rawY.set(-100)
    }

    window.addEventListener('mousemove', handleMove)
    window.addEventListener('mousedown', handleDown)
    window.addEventListener('mouseup', handleUp)
    document.addEventListener('mouseleave', handleLeave)

    return () => {
      document.body.classList.remove('custom-cursor-active')
      window.removeEventListener('mousemove', handleMove)
      window.removeEventListener('mousedown', handleDown)
      window.removeEventListener('mouseup', handleUp)
      document.removeEventListener('mouseleave', handleLeave)
    }
  }, [rawX, rawY])

  if (!enabled) return null

  return (
    <>
      <motion.div
        aria-hidden
        className="pointer-events-none fixed top-0 left-0 z-[100] rounded-full bg-accent mix-blend-difference"
        style={{
          x: rawX,
          y: rawY,
          translateX: '-50%',
          translateY: '-50%',
        }}
        animate={{
          width: hovering ? 8 : 6,
          height: hovering ? 8 : 6,
          scale: pressed ? 0.7 : 1,
        }}
        transition={{ duration: 0.15 }}
      />
      <motion.div
        aria-hidden
        className="pointer-events-none fixed top-0 left-0 z-[99] flex items-center justify-center rounded-full border border-accent/60 bg-accent/5 text-[10px] font-mono font-medium uppercase tracking-wider text-accent backdrop-blur-[1px]"
        style={{
          x: smoothX,
          y: smoothY,
          translateX: '-50%',
          translateY: '-50%',
        }}
        animate={{
          width: label ? 64 : hovering ? 42 : 28,
          height: label ? 64 : hovering ? 42 : 28,
          scale: pressed ? 0.85 : 1,
          opacity: hovering ? 1 : 0.65,
        }}
        transition={{ type: 'spring', stiffness: 360, damping: 28 }}
      >
        {label && <span>{label}</span>}
      </motion.div>
    </>
  )
}
