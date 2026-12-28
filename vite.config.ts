import fs from 'node:fs'
import path from 'node:path'
import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'

function localCmsPlugin(): Plugin {
  const rootDir = process.cwd()
  const dataFile = path.resolve(rootDir, 'public/data/site-content.json')
  const uploadDir = path.resolve(rootDir, 'public/uploads')

  return {
    name: 'local-cms-api',
    configureServer(server) {
      server.middlewares.use('/api/content', (req, res, next) => {
        if (req.method === 'GET') {
          try {
            if (!fs.existsSync(dataFile)) {
              res.statusCode = 404
              res.end(JSON.stringify({ error: 'Content file not found' }))
              return
            }
            const raw = fs.readFileSync(dataFile, 'utf-8')
            res.setHeader('Content-Type', 'application/json; charset=utf-8')
            res.setHeader('Cache-Control', 'no-store')
            res.end(raw)
          } catch (err) {
            res.statusCode = 500
            res.end(JSON.stringify({ error: String(err) }))
          }
          return
        }

        if (req.method === 'PUT') {
          let body = ''
          req.on('data', (chunk) => {
            body += chunk
          })
          req.on('end', () => {
            try {
              const parsed = JSON.parse(body)
              fs.mkdirSync(path.dirname(dataFile), { recursive: true })
              fs.writeFileSync(dataFile, JSON.stringify(parsed, null, 2), 'utf-8')
              res.setHeader('Content-Type', 'application/json; charset=utf-8')
              res.end(JSON.stringify({ ok: true, savedAt: new Date().toISOString() }))
            } catch (err) {
              res.statusCode = 400
              res.end(JSON.stringify({ error: String(err) }))
            }
          })
          return
        }

        next()
      })

      const handleUpload = (
        req: import('node:http').IncomingMessage,
        res: import('node:http').ServerResponse,
        next: () => void,
      ) => {
        if (req.method !== 'POST') {
          next()
          return
        }
        let body = ''
        req.on('data', (chunk) => {
          body += chunk
        })
        req.on('end', () => {
          try {
            const { dataUrl, fileName } = JSON.parse(body) as {
              dataUrl?: string
              fileName?: string
            }
            if (!dataUrl || !dataUrl.startsWith('data:')) {
              res.statusCode = 400
              res.end(JSON.stringify({ error: 'Invalid file data URL' }))
              return
            }
            const match = dataUrl.match(/^data:([^;]+);base64,(.+)$/)
            if (!match) {
              res.statusCode = 400
              res.end(JSON.stringify({ error: 'Malformed base64 file' }))
              return
            }
            const mime = match[1].toLowerCase()
            const extMap: Record<string, string> = {
              'image/png': 'png',
              'image/jpeg': 'jpg',
              'image/webp': 'webp',
              'image/gif': 'gif',
              'image/svg+xml': 'svg',
              'application/pdf': 'pdf',
              'text/plain': 'txt',
              'text/markdown': 'md',
            }
            let ext = extMap[mime]
            if (!ext && fileName) {
              const rawExt = path.extname(fileName).slice(1).toLowerCase().replace(/[^a-z0-9]/g, '')
              ext = rawExt === 'jpeg' ? 'jpg' : rawExt
            }
            ext = ext || 'bin'
            const safeBase = fileName
              ? path
                  .basename(fileName, path.extname(fileName))
                  .replace(/[^a-zA-Z0-9\u4e00-\u9fa5_-]/g, '')
                  .slice(0, 32)
              : 'upload'
            const buffer = Buffer.from(match[2], 'base64')
            fs.mkdirSync(uploadDir, { recursive: true })
            const savedName = `${safeBase || 'upload'}-${Date.now()}.${ext}`
            fs.writeFileSync(path.join(uploadDir, savedName), buffer)
            res.setHeader('Content-Type', 'application/json; charset=utf-8')
            res.end(JSON.stringify({ ok: true, url: `/uploads/${savedName}` }))
          } catch (err) {
            res.statusCode = 500
            res.end(JSON.stringify({ error: String(err) }))
          }
        })
      }

      server.middlewares.use('/api/upload-avatar', handleUpload)
      server.middlewares.use('/api/upload-file', handleUpload)
    },
  }
}

export default defineConfig({
  base: process.env.VITE_BASE_PATH || '/',
  plugins: [react(), localCmsPlugin()],
  server: {
    port: 5173,
    open: false,
  },
})
