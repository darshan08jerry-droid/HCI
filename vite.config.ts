import { defineConfig, Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import fs from 'node:fs'
import path from 'node:path'

const ROOT_HAS_HASH = process.cwd().includes('#')

/**
 * Workaround for Windows usernames containing "#" (e.g. C:\Users\#DELL).
 * Vite's internal cleanUrl strips everything after "#" when resolving paths.
 * When the path is clean (e.g. on another PC or grader's machine), this plugin is a no-op.
 */
function hashSafeResolver(): Plugin {
  const extensions = ['.tsx', '.ts', '.jsx', '.js', '.mjs', '.css', '.json']
  const tryResolveFile = (base: string): string | null => {
    if (fs.existsSync(base) && fs.statSync(base).isFile()) return base
    for (const ext of extensions) {
      const candidate = base + ext
      if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) return candidate
    }
    for (const ext of extensions) {
      const candidate = path.join(base, 'index' + ext)
      if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) return candidate
    }
    return null
  }

  return {
    name: 'hash-safe-resolver',
    enforce: 'pre',
    resolveId(source, importer) {
      if (!ROOT_HAS_HASH) return null
      if (source.startsWith('\0') || source.startsWith('http')) return null
      if (source.startsWith('/src/') || source === '/index.html') {
        const target = path.join(process.cwd(), source.slice(1))
        return tryResolveFile(target)
      }
      if (source.startsWith('.') && importer) {
        const cleanImporter = importer.split('?')[0]
        const base = path.resolve(path.dirname(cleanImporter), source)
        return tryResolveFile(base)
      }
      return null
    },
  }
}

export default defineConfig({
  base: process.env.GITHUB_ACTIONS ? '/HCI/' : '/',
  plugins: [hashSafeResolver(), react(), tailwindcss()],
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          three: ['three', '@react-three/fiber', '@react-three/drei'],
          motion: ['framer-motion', 'lucide-react'],
        },
      },
    },
  },
  server: {
    host: true,
    port: 5173,
  },
})
