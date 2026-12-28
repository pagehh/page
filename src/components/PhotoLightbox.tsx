import { useEffect } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import type { TravelPhoto } from '../data/siteData'
import { resolveAssetUrl } from '../hooks/useSiteContent'

interface PhotoLightboxProps {
  photos: TravelPhoto[]
  index: number
  title?: string
  onClose: () => void
  onChangeIndex: (nextIndex: number) => void
}

export function PhotoLightbox({
  photos,
  index,
  title,
  onClose,
  onChangeIndex,
}: PhotoLightboxProps) {
  const open = photos.length > 0 && index >= 0 && index < photos.length
  const current = open ? photos[index] : null

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      else if (e.key === 'ArrowLeft' && photos.length > 1) {
        onChangeIndex((index - 1 + photos.length) % photos.length)
      } else if (e.key === 'ArrowRight' && photos.length > 1) {
        onChangeIndex((index + 1) % photos.length)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, index, photos.length, onClose, onChangeIndex])

  return (
    <AnimatePresence>
      {open && current && (
        <motion.div
          className="fixed inset-0 z-[95] flex items-center justify-center bg-black/85 p-4 backdrop-blur-md sm:p-8"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 320, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
            className="relative flex max-h-[90vh] w-full max-w-4xl flex-col items-center"
          >
            {/* Top bar */}
            <div className="mb-3 flex w-full items-center justify-between text-xs text-white/80">
              <div className="flex items-center gap-3">
                {title && <span className="font-serif text-sm text-white">{title}</span>}
                <span className="rounded-full border border-white/15 bg-white/10 px-2.5 py-0.5 font-mono text-[11px]">
                  {index + 1} / {photos.length}
                </span>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="rounded-full border border-white/20 bg-white/10 p-2 text-white transition hover:bg-white/20"
                aria-label="关闭大图"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Main image */}
            <div className="relative flex w-full items-center justify-center overflow-hidden rounded-2xl border border-white/10 bg-black/40">
              <img
                src={resolveAssetUrl(current.url)}
                alt={current.caption || title || '照片'}
                className="max-h-[74vh] w-auto max-w-full object-contain"
              />

              {photos.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() => onChangeIndex((index - 1 + photos.length) % photos.length)}
                    className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full border border-white/20 bg-black/55 p-2.5 text-white backdrop-blur transition hover:bg-black/80"
                    aria-label="上一张"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onChangeIndex((index + 1) % photos.length)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full border border-white/20 bg-black/55 p-2.5 text-white backdrop-blur transition hover:bg-black/80"
                    aria-label="下一张"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </>
              )}
            </div>

            {current.caption && (
              <p className="mt-3 max-w-2xl text-center text-xs leading-relaxed text-white/80">
                {current.caption}
              </p>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
