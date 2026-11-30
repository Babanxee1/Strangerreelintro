import fs from 'fs'
import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'
import { nodePolyfills } from 'vite-plugin-node-polyfills'

/**
 * Dev-only helper: lets the app save a rendered reel into public/exports so it
 * shows up in the project's file tree even when the browser blocks downloads.
 */
function saveExport(): Plugin {
  const MAX_BYTES = 200 * 1024 * 1024
  return {
    name: 'save-export',
    configureServer(server) {
      server.middlewares.use('/__save-export', (req, res) => {
        res.setHeader('Content-Type', 'application/json')
        if (req.method !== 'POST') {
          res.statusCode = 405
          res.end(JSON.stringify({ error: 'POST only' }))
          return
        }
        const name = new URL(req.url ?? '', 'http://local').searchParams.get('name') ?? ''
        if (!/^intro-reel\.(mp4|webm)$/.test(name)) {
          res.statusCode = 400
          res.end(JSON.stringify({ error: 'Unsupported file name' }))
          return
        }
        const chunks: Buffer[] = []
        let size = 0
        req.on('data', (chunk: Buffer) => {
          size += chunk.length
          if (size > MAX_BYTES) {
            res.statusCode = 413
            res.end(JSON.stringify({ error: 'File too large' }))
            req.destroy()
            return
          }
          chunks.push(chunk)
        })
        req.on('end', () => {
          if (res.writableEnded) return
          const dir = path.resolve(__dirname, 'public/exports')
          fs.mkdirSync(dir, { recursive: true })
          fs.writeFileSync(path.join(dir, name), Buffer.concat(chunks))
          res.end(JSON.stringify({ path: `public/exports/${name}`, bytes: size }))
        })
      })
    },
  }
}

export default defineConfig({
  plugins: [react(), nodePolyfills(), saveExport()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
    dedupe: ['react', 'react-dom'],
  },
  optimizeDeps: {
    include: [
      'react',
      'react-dom',
      'react-dom/client',
      'react/jsx-runtime',
      '@tanstack/react-query',
      'wagmi',
      'wagmi/chains',
      'wagmi/connectors',
      'viem',
      'viem/chains',
      'connectkit',
      'framer-motion',
      'lucide-react',
      'sonner',
      'clsx',
      'tailwind-merge',
      'vite-plugin-node-polyfills/shims/buffer',
      'vite-plugin-node-polyfills/shims/global',
      'vite-plugin-node-polyfills/shims/process',
    ],
  },
  server: {
    allowedHosts: true,
    cors: true,
  },
})
