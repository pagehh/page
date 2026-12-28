import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  Check,
  Clock,
  Copy,
  ExternalLink,
  FileCode2,
  Github,
  X,
} from 'lucide-react'
import type { BlogPost, ProjectItem, PublicationItem } from '../data/siteData'

export function ProjectModal({
  project,
  onClose,
}: {
  project: ProjectItem | null
  onClose: () => void
}) {
  return (
    <AnimatePresence>
      {project && (
        <motion.div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ type: 'spring', stiffness: 340, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-2xl overflow-hidden rounded-3xl border border-line bg-surface shadow-2xl"
          >
            <div className={`bg-gradient-to-br ${project.accent} p-7 pb-5 border-b border-line/70`}>
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="mb-2 flex items-center gap-2 font-mono text-[11px] text-accent">
                    <span>{project.category}</span>
                    <span>·</span>
                    <span>{project.year}</span>
                    <span>·</span>
                    <span className="text-accent-warm">{project.metrics}</span>
                  </div>
                  <h3 className="font-display text-2xl font-semibold text-ink sm:text-3xl">
                    {project.title}
                  </h3>
                  <p className="mt-1.5 text-sm text-ink-muted">{project.subtitle}</p>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-full border border-line/80 bg-surface/80 p-2 text-ink-muted transition hover:text-ink"
                  aria-label="关闭弹窗"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="space-y-5 p-7">
              <p className="text-sm leading-relaxed text-ink/90">{project.description}</p>

              <ul className="space-y-2.5 text-sm text-ink-muted">
                {project.details.map((line, i) => (
                  <li key={i} className="flex gap-2.5">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                    <span className="leading-relaxed">{line}</span>
                  </li>
                ))}
              </ul>

              <div className="flex flex-wrap gap-2 pt-1">
                {project.tech.map((t) => (
                  <span
                    key={t}
                    className="rounded-full border border-line bg-surface-elevated px-3 py-1 font-mono text-[11px] text-ink-muted"
                  >
                    {t}
                  </span>
                ))}
              </div>

              <div className="flex flex-wrap gap-3 border-t border-line pt-5">
                {project.links.demo && (
                  <a
                    href={project.links.demo}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-full bg-accent px-5 py-2 text-xs font-semibold text-obsidian transition hover:opacity-90"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    在线演示
                  </a>
                )}
                {project.links.github && (
                  <a
                    href={project.links.github}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-full border border-line px-5 py-2 text-xs font-medium text-ink transition hover:border-accent/60"
                  >
                    <Github className="h-3.5 w-3.5" />
                    查看源码
                  </a>
                )}
                {project.links.paper && (
                  <a
                    href={project.links.paper}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-full border border-line px-5 py-2 text-xs font-medium text-ink transition hover:border-accent/60"
                  >
                    <FileCode2 className="h-3.5 w-3.5" />
                    论文链接
                  </a>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export function PostReaderModal({
  post,
  onClose,
}: {
  post: BlogPost | null
  onClose: () => void
}) {
  return (
    <AnimatePresence>
      {post && (
        <motion.div
          className="fixed inset-0 z-[70] flex justify-end bg-black/55 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.article
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 34 }}
            onClick={(e) => e.stopPropagation()}
            className="h-full w-full max-w-2xl overflow-y-auto border-l border-line bg-surface px-6 py-8 shadow-2xl sm:px-10"
          >
            <div className="mb-8 flex items-center justify-between border-b border-line pb-4">
              <div className="flex items-center gap-3 font-mono text-[11px] text-ink-muted">
                <span className="rounded-full border border-accent/40 bg-accent/10 px-2.5 py-0.5 text-accent">
                  {post.category}
                </span>
                <span>{post.date}</span>
                <span className="flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  {post.readTime}
                </span>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="rounded-full border border-line p-2 text-ink-muted transition hover:text-ink"
                aria-label="关闭阅读器"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <h2 className="font-display text-2xl font-semibold leading-tight text-ink sm:text-3xl">
              {post.title}
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-ink-muted">{post.excerpt}</p>

            <div className="mt-8 space-y-6">
              {post.sections.map((section, idx) => (
                <section key={idx} className="space-y-4">
                  {section.heading && (
                    <h3 className="font-display text-lg font-semibold text-ink pt-2">
                      {section.heading}
                    </h3>
                  )}
                  {section.paragraphs.map((p, pIdx) => (
                    <p key={pIdx} className="text-[15px] leading-8 text-ink/90">
                      {p}
                    </p>
                  ))}
                  {section.quote && (
                    <blockquote className="border-l-2 border-accent pl-4 py-1 text-sm italic text-ink-muted">
                      {section.quote}
                    </blockquote>
                  )}
                  {section.code && (
                    <div className="overflow-x-auto rounded-xl border border-line bg-surface-elevated p-4">
                      <div className="mb-2 font-mono text-[10px] uppercase tracking-widest text-ink-muted">
                        {section.code.lang}
                      </div>
                      <pre className="font-mono text-xs leading-relaxed text-ink">
                        <code>{section.code.snippet}</code>
                      </pre>
                    </div>
                  )}
                </section>
              ))}
            </div>

            <div className="mt-10 flex flex-wrap gap-2 border-t border-line pt-6">
              {post.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full border border-line px-3 py-1 font-mono text-[11px] text-ink-muted"
                >
                  #{tag}
                </span>
              ))}
            </div>
          </motion.article>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export function BibtexModal({
  pub,
  onClose,
}: {
  pub: PublicationItem | null
  onClose: () => void
}) {
  const [copied, setCopied] = useState(false)

  const handleCopy = () => {
    if (!pub) return
    navigator.clipboard?.writeText(pub.bibtex)
    setCopied(true)
    setTimeout(() => setCopied(false), 1800)
  }

  return (
    <AnimatePresence>
      {pub && (
        <motion.div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl rounded-2xl border border-line bg-surface p-6 shadow-2xl"
          >
            <div className="mb-4 flex items-start justify-between gap-4">
              <div>
                <div className="font-mono text-[11px] uppercase tracking-widest text-accent">
                  BibTeX Citation
                </div>
                <h3 className="mt-1 text-sm font-semibold text-ink">{pub.title}</h3>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="rounded-full border border-line p-1.5 text-ink-muted hover:text-ink"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <pre className="overflow-x-auto rounded-xl border border-line bg-surface-elevated p-4 font-mono text-xs leading-relaxed text-ink">
              <code>{pub.bibtex}</code>
            </pre>

            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-2 rounded-full bg-accent px-4 py-2 text-xs font-semibold text-obsidian transition hover:opacity-90"
              >
                {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? '已复制 BibTeX' : '一键复制'}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
