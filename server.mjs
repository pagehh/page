import crypto from 'node:crypto'
import fs from 'node:fs'
import http from 'node:http'
import path from 'node:path'

const PORT = Number(process.env.PORT || 3000)
const HOST = process.env.HOST || '0.0.0.0'
const ROOT_DIR = process.cwd()
const DIST_DIR = path.resolve(ROOT_DIR, 'dist')
const PUBLIC_DIR = path.resolve(ROOT_DIR, 'public')
const STORAGE_DIR = path.resolve(ROOT_DIR, process.env.STORAGE_DIR || 'storage')
const DATA_FILE = path.join(STORAGE_DIR, 'site-content.json')
const SEED_DATA_FILE = path.join(PUBLIC_DIR, 'data/site-content.json')
const UPLOAD_DIR = path.join(STORAGE_DIR, 'uploads')
const PUBLIC_UPLOAD_DIR = path.join(PUBLIC_DIR, 'uploads')
const AUTH_FILE = path.join(STORAGE_DIR, 'admin-auth.json')
const MAX_BODY_BYTES = 25 * 1024 * 1024 // 25MB

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.ico': 'image/x-icon',
  '.pdf': 'application/pdf',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.txt': 'text/plain; charset=utf-8',
}

function ensureStorage() {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true })
  if (!fs.existsSync(DATA_FILE)) {
    if (fs.existsSync(SEED_DATA_FILE)) {
      fs.copyFileSync(SEED_DATA_FILE, DATA_FILE)
    } else {
      fs.writeFileSync(DATA_FILE, '{}', 'utf-8')
    }
  }
  if (!fs.existsSync(AUTH_FILE)) {
    const initialCode = process.env.ADMIN_PASSCODE ?? '123456'
    fs.writeFileSync(
      AUTH_FILE,
      JSON.stringify({ passcode: initialCode }, null, 2),
      'utf-8',
    )
  }
}

function getPasscode() {
  if (process.env.ADMIN_PASSCODE !== undefined) {
    return process.env.ADMIN_PASSCODE
  }
  try {
    const parsed = JSON.parse(fs.readFileSync(AUTH_FILE, 'utf-8'))
    return typeof parsed.passcode === 'string' ? parsed.passcode : '123456'
  } catch {
    return '123456'
  }
}

function setPasscode(nextCode) {
  fs.writeFileSync(
    AUTH_FILE,
    JSON.stringify({ passcode: nextCode }, null, 2),
    'utf-8',
  )
}

function isAuthorized(req) {
  const expected = getPasscode()
  if (!expected) return true
  const provided = String(req.headers['x-admin-passcode'] || '')
  const a = Buffer.from(provided)
  const b = Buffer.from(expected)
  if (a.length !== b.length) return false
  return crypto.timingSafeEqual(a, b)
}

function sendJson(res, status, payload) {
  res.statusCode = status
  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  res.setHeader('Cache-Control', 'no-store')
  res.end(JSON.stringify(payload))
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0
    const chunks = []
    req.on('data', (chunk) => {
      size += chunk.length
      if (size > MAX_BODY_BYTES) {
        reject(new Error('Payload too large (max 25MB)'))
        req.destroy()
        return
      }
      chunks.push(chunk)
    })
    req.on('end', () => {
      try {
        const raw = Buffer.concat(chunks).toString('utf-8')
        resolve(raw ? JSON.parse(raw) : {})
      } catch (err) {
        reject(err)
      }
    })
    req.on('error', reject)
  })
}

function safeResolve(baseDir, urlPath) {
  const clean = decodeURIComponent(urlPath.split('?')[0]).replace(/^\/+/, '')
  const full = path.resolve(baseDir, clean)
  if (!full.startsWith(baseDir)) return null
  return full
}

function serveFile(res, filePath, cacheControl = 'public, max-age=3600') {
  const ext = path.extname(filePath).toLowerCase()
  const mime = MIME_TYPES[ext] || 'application/octet-stream'
  res.statusCode = 200
  res.setHeader('Content-Type', mime)
  res.setHeader('Cache-Control', cacheControl)
  fs.createReadStream(filePath).pipe(res)
}

function saveDataUrl(dataUrl, originalName = '') {
  const match = String(dataUrl).match(/^data:([^;]+);base64,(.+)$/)
  if (!match) throw new Error('Invalid base64 file payload')
  const mime = match[1].toLowerCase()
  const buffer = Buffer.from(match[2], 'base64')

  const allowedExtByMime = {
    'image/png': 'png',
    'image/jpeg': 'jpg',
    'image/webp': 'webp',
    'image/gif': 'gif',
    'image/svg+xml': 'svg',
    'application/pdf': 'pdf',
    'text/plain': 'txt',
    'text/markdown': 'md',
  }

  let ext = allowedExtByMime[mime]
  if (!ext && originalName) {
    const rawExt = path.extname(originalName).slice(1).toLowerCase().replace(/[^a-z0-9]/g, '')
    if (['png', 'jpg', 'jpeg', 'webp', 'gif', 'pdf', 'txt', 'md', 'zip'].includes(rawExt)) {
      ext = rawExt === 'jpeg' ? 'jpg' : rawExt
    }
  }
  if (!ext) throw new Error(`Unsupported file type: ${mime}`)

  const safeBase = originalName
    ? path
        .basename(originalName, path.extname(originalName))
        .replace(/[^a-zA-Z0-9\u4e00-\u9fa5_-]/g, '')
        .slice(0, 32)
    : 'file'
  const fileName = `${safeBase || 'file'}-${Date.now()}.${ext}`
  fs.writeFileSync(path.join(UPLOAD_DIR, fileName), buffer)
  return `/uploads/${fileName}`
}

ensureStorage()

const server = http.createServer(async (req, res) => {
  const url = req.url || '/'
  const pathname = url.split('?')[0]

  try {
    // 1. CMS API endpoints
    if (pathname === '/api/health' && req.method === 'GET') {
      return sendJson(res, 200, { ok: true, mode: 'production-server' })
    }

    if (pathname === '/api/content' && req.method === 'GET') {
      const raw = fs.readFileSync(DATA_FILE, 'utf-8')
      res.statusCode = 200
      res.setHeader('Content-Type', 'application/json; charset=utf-8')
      res.setHeader('Cache-Control', 'no-store')
      res.end(raw)
      return
    }

    if (pathname === '/api/content' && req.method === 'PUT') {
      if (!isAuthorized(req)) {
        return sendJson(res, 401, { error: 'Unauthorized: invalid admin passcode' })
      }
      const parsed = await readJsonBody(req)
      if (!parsed || typeof parsed !== 'object' || !parsed.profile) {
        return sendJson(res, 400, { error: 'Invalid site content payload' })
      }
      fs.writeFileSync(DATA_FILE, JSON.stringify(parsed, null, 2), 'utf-8')
      return sendJson(res, 200, { ok: true, savedAt: new Date().toISOString() })
    }

    if (pathname === '/api/auth/verify' && req.method === 'POST') {
      const { passcode } = await readJsonBody(req)
      const expected = getPasscode()
      const ok = !expected || String(passcode || '') === expected
      return sendJson(res, ok ? 200 : 401, { ok, requiresPasscode: Boolean(expected) })
    }

    if (pathname === '/api/auth/passcode' && req.method === 'PUT') {
      if (!isAuthorized(req)) {
        return sendJson(res, 401, { error: 'Unauthorized' })
      }
      const { nextPasscode } = await readJsonBody(req)
      setPasscode(String(nextPasscode || '').trim())
      return sendJson(res, 200, { ok: true })
    }

    if (
      (pathname === '/api/upload-avatar' || pathname === '/api/upload-file') &&
      req.method === 'POST'
    ) {
      if (!isAuthorized(req)) {
        return sendJson(res, 401, { error: 'Unauthorized: invalid admin passcode' })
      }
      const { dataUrl, fileName } = await readJsonBody(req)
      const fileUrl = saveDataUrl(dataUrl, fileName)
      return sendJson(res, 200, { ok: true, url: fileUrl })
    }

    if (pathname === '/api/uploads' && req.method === 'GET') {
      if (!isAuthorized(req)) {
        return sendJson(res, 401, { error: 'Unauthorized' })
      }
      const listDir = (dir) =>
        fs.existsSync(dir)
          ? fs.readdirSync(dir).map((name) => {
              const stat = fs.statSync(path.join(dir, name))
              return { name, url: `/uploads/${name}`, size: stat.size, mtime: stat.mtimeMs }
            })
          : []
      const map = new Map()
      for (const f of [...listDir(PUBLIC_UPLOAD_DIR), ...listDir(UPLOAD_DIR)]) {
        map.set(f.name, f)
      }
      const files = Array.from(map.values()).sort((a, b) => b.mtime - a.mtime)
      return sendJson(res, 200, { files })
    }

    // 2. Serve uploaded files (storage/uploads first, fallback to public/uploads)
    if (pathname.startsWith('/uploads/')) {
      const rel = pathname.slice('/uploads/'.length)
      const storageFile = safeResolve(UPLOAD_DIR, rel)
      if (storageFile && fs.existsSync(storageFile) && fs.statSync(storageFile).isFile()) {
        return serveFile(res, storageFile, 'public, max-age=86400')
      }
      const fallbackFile = safeResolve(PUBLIC_UPLOAD_DIR, rel)
      if (fallbackFile && fs.existsSync(fallbackFile) && fs.statSync(fallbackFile).isFile()) {
        return serveFile(res, fallbackFile, 'public, max-age=86400')
      }
      res.statusCode = 404
      res.end('File not found')
      return
    }

    // 3. Serve built static site from dist/
    const distFile = safeResolve(DIST_DIR, pathname === '/' ? 'index.html' : pathname)
    if (distFile && fs.existsSync(distFile) && fs.statSync(distFile).isFile()) {
      const cache = pathname.startsWith('/assets/')
        ? 'public, max-age=31536000, immutable'
        : 'no-cache'
      return serveFile(res, distFile, cache)
    }

    // SPA fallback
    const indexHtml = path.join(DIST_DIR, 'index.html')
    if (fs.existsSync(indexHtml)) {
      return serveFile(res, indexHtml, 'no-cache')
    }

    res.statusCode = 404
    res.end('Not found. Run `npm run build` first.')
  } catch (err) {
    console.error('[server error]', err)
    sendJson(res, 500, { error: err instanceof Error ? err.message : String(err) })
  }
})

server.listen(PORT, HOST, () => {
  console.log(`Personal Site Server running at http://${HOST}:${PORT}`)
  console.log(`Persistent storage: ${STORAGE_DIR}`)
})
