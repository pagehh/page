import { useCallback, useEffect, useRef, useState } from 'react'
import { DEFAULT_SITE_CONTENT, type SiteContent } from '../data/siteData'

const BROWSER_OVERRIDE_KEY = 'site-cms-browser-override-v2'
export const ADMIN_PASSCODE_SESSION_KEY = 'site-admin-active-passcode'

export type SyncMode = 'checking' | 'local-file' | 'browser-only'

export function resolveAssetUrl(p?: string): string {
  if (!p) return ''
  if (/^https?:\/\/|^data:|^mailto:|^#/i.test(p)) return p
  const base = import.meta.env.BASE_URL || '/'
  if (base !== '/' && p.startsWith(base)) return p
  const clean = p.replace(/^\/+/, '')
  return `${base.endsWith('/') ? base : `${base}/`}${clean}`
}

function normalizeContent(raw: Partial<SiteContent> | null | undefined): SiteContent {
  if (!raw || typeof raw !== 'object') return DEFAULT_SITE_CONTENT
  return {
    profile: {
      ...DEFAULT_SITE_CONTENT.profile,
      ...(raw.profile ?? {}),
    },
    timeline: Array.isArray(raw.timeline) ? raw.timeline : DEFAULT_SITE_CONTENT.timeline,
    projects: Array.isArray(raw.projects) ? raw.projects : DEFAULT_SITE_CONTENT.projects,
    publications: Array.isArray(raw.publications)
      ? raw.publications
      : DEFAULT_SITE_CONTENT.publications,
    posts: Array.isArray(raw.posts) ? raw.posts : DEFAULT_SITE_CONTENT.posts,
    travels: Array.isArray(raw.travels) ? raw.travels : DEFAULT_SITE_CONTENT.travels,
    moments: Array.isArray(raw.moments) ? raw.moments : DEFAULT_SITE_CONTENT.moments,
  }
}

function getAuthHeaders(): Record<string, string> {
  const code = window.sessionStorage.getItem(ADMIN_PASSCODE_SESSION_KEY) ?? ''
  return {
    'Content-Type': 'application/json',
    'X-Admin-Passcode': code,
  }
}

export function useSiteContent() {
  const [content, setContent] = useState<SiteContent>(DEFAULT_SITE_CONTENT)
  const contentRef = useRef<SiteContent>(content)
  contentRef.current = content

  const [syncMode, setSyncMode] = useState<SyncMode>('checking')
  const [saving, setSaving] = useState(false)
  const [lastSavedAt, setLastSavedAt] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    const load = async () => {
      // 1. Try local dev / production Node server CMS API first
      try {
        const res = await fetch(`/api/content?_t=${Date.now()}`, {
          cache: 'no-store',
        })
        if (res.ok && res.headers.get('content-type')?.includes('application/json')) {
          const data = normalizeContent(await res.json())
          if (active) {
            contentRef.current = data
            setContent(data)
            setSyncMode('local-file')
          }
          return
        }
      } catch {
        // running on pure static host (e.g. GitHub Pages)
      }

      // 2. Pure static host: prefer explicit browser override if present, otherwise always fetch fresh /data/site-content.json
      if (active) setSyncMode('browser-only')
      try {
        const override = window.localStorage.getItem(BROWSER_OVERRIDE_KEY)
        if (override) {
          const parsed = normalizeContent(JSON.parse(override))
          if (active) {
            contentRef.current = parsed
            setContent(parsed)
          }
          return
        }
      } catch {
        // ignore invalid override
      }

      try {
        const res = await fetch(`${resolveAssetUrl('data/site-content.json')}?_t=${Date.now()}`, {
          cache: 'no-store',
        })
        if (res.ok) {
          const data = normalizeContent(await res.json())
          if (active) {
            contentRef.current = data
            setContent(data)
          }
        }
      } catch {
        // keep fallback
      }
    }

    load()
    return () => {
      active = false
    }
  }, [])

  const saveContent = useCallback(
    async (
      nextOrUpdater: SiteContent | ((prev: SiteContent) => SiteContent),
    ): Promise<{ ok: boolean; mode: SyncMode }> => {
      const nextData =
        typeof nextOrUpdater === 'function'
          ? normalizeContent(nextOrUpdater(contentRef.current))
          : normalizeContent(nextOrUpdater)

      contentRef.current = nextData
      setContent(nextData)
      setSaving(true)

      const serialized = JSON.stringify(nextData)

      try {
        const res = await fetch('/api/content', {
          method: 'PUT',
          headers: getAuthHeaders(),
          body: serialized,
        })
        if (res.ok) {
          window.localStorage.removeItem(BROWSER_OVERRIDE_KEY)
          setSyncMode('local-file')
          setLastSavedAt(new Date().toLocaleTimeString('zh-CN', { hour12: false }))
          setSaving(false)
          return { ok: true, mode: 'local-file' }
        }
        if (res.status === 401) {
          setSaving(false)
          return { ok: false, mode: 'local-file' }
        }
      } catch {
        // static mode fallback
      }

      try {
        window.localStorage.setItem(BROWSER_OVERRIDE_KEY, serialized)
      } catch {
        // quota exceeded
      }
      setSyncMode('browser-only')
      setLastSavedAt(new Date().toLocaleTimeString('zh-CN', { hour12: false }))
      setSaving(false)
      return { ok: true, mode: 'browser-only' }
    },
    [],
  )

  const uploadFile = useCallback(async (file: File): Promise<string> => {
    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => resolve(String(reader.result))
      reader.onerror = () => reject(new Error('读取文件失败'))
      reader.readAsDataURL(file)
    })

    try {
      const res = await fetch('/api/upload-file', {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ dataUrl, fileName: file.name }),
      })
      if (res.ok) {
        const json = (await res.json()) as { url?: string }
        if (json.url) return json.url
      }
    } catch {
      // static mode fallback
    }

    return dataUrl
  }, [])

  const resetContent = useCallback(async () => {
    window.localStorage.removeItem(BROWSER_OVERRIDE_KEY)
    return saveContent(DEFAULT_SITE_CONTENT)
  }, [saveContent])

  return {
    content,
    syncMode,
    saving,
    lastSavedAt,
    saveContent,
    uploadAvatar: uploadFile,
    uploadFile,
    resetContent,
  }
}
